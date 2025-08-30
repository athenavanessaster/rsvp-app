import { redirect } from 'next/navigation';

export default function Home() {
  const eventId = "katelin's-adventure-time-party";
  redirect(`/events/${eventId}`);
}
