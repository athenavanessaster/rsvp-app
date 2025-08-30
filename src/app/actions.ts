'use server';

import type { Message } from '@/components/chat-interface';

export async function getPeppermintButlerResponse(
  message: string,
  history: Message[],
  conversationId: string | null
): Promise<{ message: string; conversationId: string | null; }> {
  const webhookUrl = process.env.MAKE_WEBHOOK_URL;
  const webhookToken = process.env.MAKE_WEBHOOK_TOKEN;

  if (!webhookUrl || webhookUrl === 'your-make-com-webhook-url-goes-here') {
    console.error('Make.com webhook URL is not configured.');
    return { 
      message: "It seems my connection to the Candy Kingdom is on the fritz. Please try again later.",
      conversationId: conversationId
    };
  }

  try {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (webhookToken) {
        headers['x-make-apikey'] = webhookToken;
    }
      
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        newMessage: message,
        history: history,
        conversationId: conversationId,
      }),
    });

    if (!response.ok) {
      console.error('Make.com webhook failed with status:', response.status, await response.text());
      return { 
        message: "I seem to be having... technical difficulties. Apologies.",
        conversationId: conversationId 
      };
    }

    const responseData = await response.json();
    
    if (responseData && typeof responseData.message === 'string') {
        return {
          message: responseData.message,
          conversationId: responseData.conversationId || conversationId
        };
    }
    
    // Fallback for previous structure, just in case
    if (typeof responseData.reply === 'string') {
        return {
          message: responseData.reply,
          conversationId: responseData.conversationId || conversationId
        };
    }
    
    // Fallback for plain text response
    if (typeof responseData === 'string') {
        return { message: responseData, conversationId: conversationId };
    }
    
    // Fallback for other JSON structures if make.com sends text directly
    const textResponse = await response.text();
    if (textResponse) {
        try {
            const json = JSON.parse(textResponse);
            if (json.text) return { message: json.text, conversationId: json.conversationId || conversationId };
            if (json.message) return { message: json.message, conversationId: json.conversationId || conversationId };
        } catch (e) {
            // It's not JSON, so it might be plain text
            return { message: textResponse, conversationId: conversationId };
        }
    }

    console.error('Unexpected response format from Make.com:', responseData);
    return { 
      message: "My apologies, I received a rather... peculiar message that I cannot decipher.",
      conversationId: conversationId
    };

  } catch (error) {
    console.error('Error calling Make.com webhook:', error);
    return {
      message: "There was an error in the dark arts of communication. Please try again.",
      conversationId: conversationId
    };
  }
}
