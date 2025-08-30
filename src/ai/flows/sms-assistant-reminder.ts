'use server';

/**
 * @fileOverview A flow that analyzes guest responses and sends SMS reminders to those who haven't RSVP'd.
 *
 * - analyzeAndRemind - A function that handles the analysis of guest responses and sends SMS reminders.
 * - AnalyzeAndRemindInput - The input type for the analyzeAndRemind function.
 * - AnalyzeAndRemindOutput - The return type for the analyzeAndRemind function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {sendSms} from '@/src/services/sms';

const GuestResponseSchema = z.object({
  guestName: z.string().describe('The name of the guest.'),
  response: z.string().describe('The guest\'s response to the RSVP invitation.'),
  phoneNumber: z.string().optional().describe('The guest\'s phone number. Required to send a reminder SMS.'),
});

const AnalyzeAndRemindInputSchema = z.object({
  eventName: z.string().describe('The name of the event.'),
  guestResponses: z.array(GuestResponseSchema).describe('An array of guest responses.'),
});

export type AnalyzeAndRemindInput = z.infer<typeof AnalyzeAndRemindInputSchema>;

const AnalyzeAndRemindOutputSchema = z.object({
  remindersSent: z.number().describe('The number of reminder SMS messages sent.'),
  messages: z.array(z.string()).describe('Log of messages sent or attempted.')
});

export type AnalyzeAndRemindOutput = z.infer<typeof AnalyzeAndRemindOutputSchema>;


export async function analyzeAndRemind(input: AnalyzeAndRemindInput): Promise<AnalyzeAndRemindOutput> {
  return analyzeAndRemindFlow(input);
}

const analyzeResponsesPrompt = ai.definePrompt({
  name: 'analyzeResponsesPrompt',
  input: {schema: AnalyzeAndRemindInputSchema},
  prompt: `You are an event planning assistant. You are helping to manage RSVPs for the event "{{{eventName}}}".

  You will be provided with a list of guest responses. Your task is to identify guests who have not clearly RSVP\'d (either yes or no).
  For each guest who has not RSVP\'d, if a phone number is provided, send a reminder SMS using the provided tool.

  Here are the guest responses:
  {{#each guestResponses}}
  - Guest Name: {{guestName}}, Response: {{response}}, Phone Number: {{phoneNumber}}
  {{/each}}
  `,
  tools: [sendReminderSms],
});


const sendReminderSms = ai.defineTool(
  {
    name: 'sendReminderSms',
    description: 'Sends an SMS reminder to a guest to RSVP to the event.',
    inputSchema: z.object({
      phoneNumber: z.string().describe('The phone number to send the reminder to.'),
      eventName: z.string().describe('The name of the event.'),
      guestName: z.string().describe('The name of the guest.'),
    }),
    outputSchema: z.boolean().describe('Whether the SMS was sent successfully.'),
  },
  async (input) => {
    try {
      await sendSms(`Hi ${input.guestName}, this is a reminder to RSVP to ${input.eventName}.`, input.phoneNumber);
      return true;
    } catch (e) {
      console.error("SMS send error", e);
      return false;
    }
  }
);

const analyzeAndRemindFlow = ai.defineFlow(
  {
    name: 'analyzeAndRemindFlow',
    inputSchema: AnalyzeAndRemindInputSchema,
    outputSchema: AnalyzeAndRemindOutputSchema,
  },
  async input => {
    const {guestResponses, eventName} = input;
    let remindersSent = 0;
    const messages: string[] = [];

    for (const guestResponse of guestResponses) {
      const {guestName, response, phoneNumber} = guestResponse;

      // Simple check for RSVP - improve this logic as needed
      if (!response.toLowerCase().includes('yes') && !response.toLowerCase().includes('no')) {
        if (phoneNumber) {
          try {
            const sent = await sendReminderSms({phoneNumber, eventName, guestName});
            if (sent) {
              remindersSent++;
              messages.push(`Reminder SMS sent to ${guestName} at ${phoneNumber}`);
            } else {
              messages.push(`Failed to send reminder SMS to ${guestName} at ${phoneNumber}`);
            }
          } catch (e: any) {
            messages.push(`Error sending SMS to ${guestName} at ${phoneNumber}: ${e.message}`);
          }
        } else {
          messages.push(`No phone number provided for ${guestName}, cannot send reminder.`);
        }
      }
    }

    // Call the prompt to generate further analysis/actions if needed in the future
    // await analyzeResponsesPrompt(input);

    return {
      remindersSent,
      messages,
    };
  }
);
