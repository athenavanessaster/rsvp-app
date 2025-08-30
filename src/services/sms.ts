'use server';

/**
 * This is a mock SMS service. In a real application, you would integrate
 * with a third-party SMS provider like Twilio.
 */
export async function sendSms(message: string, phoneNumber: string): Promise<void> {
  console.log(`Sending SMS to ${phoneNumber}: "${message}"`);
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // In a real app, you would handle potential errors from the SMS provider.
  // For this mock, we'll assume it always succeeds.
  return;
}
