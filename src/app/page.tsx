import { redirect } from 'next/navigation';

export default function Home() {
  const eventId = "katelins-adventure-time-party";
  redirect(`/events/${eventId}`);
}
