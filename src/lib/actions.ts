'use server';

import { analyzeAndRemind, type AnalyzeAndRemindInput } from '@/ai/flows/sms-assistant-reminder';
import type { Guest } from '@/lib/types';
import { z } from 'zod';

const ActionResponseSchema = z.object({
  success: z.boolean(),
  remindersSent: z.number().optional(),
  messages: z.array(z.string()).optional(),
  error: z.string().optional(),
});

export async function sendRsvpReminders(
  guests: Guest[], 
  eventName: string
): Promise<z.infer<typeof ActionResponseSchema>> {
  try {
    const guestsToRemind = guests.filter(g => g.status === 'pending');

    if (guestsToRemind.length === 0) {
      return { success: true, remindersSent: 0, messages: ["No guests need reminders."] };
    }

    const input: AnalyzeAndRemindInput = {
      eventName,
      guestResponses: guestsToRemind.map(g => ({
        guestName: g.name,
        response: g.response,
        phoneNumber: g.phoneNumber,
      })),
    };
    
    const result = await analyzeAndRemind(input);
    return { success: true, ...result };
  } catch (error) {
    console.error("Error in sendRsvpReminders action:", error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: errorMessage };
  }
}
