import { redirect } from 'next/navigation';

export default function Home() {
  const eventId = "adventure-time-party";
  redirect(`/events/${eventId}`);
}
