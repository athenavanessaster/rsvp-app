'use server';

import type { Message } from '@/components/chat-interface';

export async function getPeppermintButlerResponse(
  message: string,
  history: Message[]
): Promise<string> {
  const webhookUrl = process.env.MAKE_WEBHOOK_URL;
  const webhookToken = process.env.MAKE_WEBHOOK_TOKEN;

  if (!webhookUrl || webhookUrl === 'your-make-com-webhook-url-goes-here') {
    console.error('Make.com webhook URL is not configured.');
    return "It seems my connection to the Candy Kingdom is on the fritz. Please try again later.";
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-make-apikey': webhookToken
      },
      body: JSON.stringify({
        newMessage: message,
        history: history,
      }),
    });

    if (!response.ok) {
      console.error('Make.com webhook failed with status:', response.status, await response.text());
      return "I seem to be having... technical difficulties. Apologies.";
    }

    const responseData = await response.json();
    
    if (responseData && typeof responseData.message === 'string') {
        return responseData.message;
    }
    
    // Fallback for previous structure, just in case
    if (typeof responseData.reply === 'string') {
        return responseData.reply;
    }
    
    // Fallback for plain text response
    if (typeof responseData === 'string') {
        return responseData;
    }
    
    // Fallback for other JSON structures if make.com sends text directly
    const textResponse = await response.text();
    if (textResponse) {
        try {
            const json = JSON.parse(textResponse);
            if (json.text) return json.text;
        } catch (e) {
            // It's not JSON, so it might be plain text
            return textResponse;
        }
    }

    console.error('Unexpected response format from Make.com:', responseData);
    return "My apologies, I received a rather... peculiar message that I cannot decipher.";

  } catch (error) {
    console.error('Error calling Make.com webhook:', error);
    return "There was an error in the dark arts of communication. Please try again.";
  }
}
