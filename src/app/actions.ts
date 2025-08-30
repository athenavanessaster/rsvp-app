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

    // First, get the raw text of the response
    const responseText = await response.text();
    if (!responseText) {
        console.error('Make.com webhook returned an empty response.');
        return { 
            message: "My apologies, I received a rather... peculiar and empty message that I cannot decipher.",
            conversationId: conversationId
        };
    }
    
    // Try to parse it as JSON
    try {
        const responseData = JSON.parse(responseText);

        if (responseData && typeof responseData.message === 'string') {
            return {
              message: responseData.message,
              conversationId: responseData.conversationId || conversationId
            };
        }
        
        // Fallback for older structure
        if (typeof responseData.reply === 'string') {
            return {
              message: responseData.reply,
              conversationId: responseData.conversationId || conversationId
            };
        }

        // Add more specific checks if needed
        if (responseData.text) {
             return { message: responseData.text, conversationId: responseData.conversationId || conversationId };
        }

    } catch (e) {
        // If parsing fails, it's likely a plain text response
        return { message: responseText, conversationId: conversationId };
    }


    console.error('Unexpected JSON structure from Make.com:', responseText);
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
