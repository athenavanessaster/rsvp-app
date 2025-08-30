export type GuestStatus = 'attending' | 'not-attending' | 'pending';

export interface Guest {
  name: string;
  response: string;
  phoneNumber: string;
  status: GuestStatus;
}
