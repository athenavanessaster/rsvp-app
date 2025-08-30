
export type RsvpStatus = 'attending' | 'not-attending' | 'pending';

export interface RsvpResponse {
  name: string;
  response: string;
  phoneNumber: string;
  status: RsvpStatus;
}
