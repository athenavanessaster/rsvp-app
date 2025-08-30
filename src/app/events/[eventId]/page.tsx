import ChatInterface from "@/components/chat-interface";
import { Card } from "@/components/ui/card";

export default function EventPage({ params }: { params: { eventId: string } }) {
  const eventName = params.eventId
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-background">
      <ChatInterface eventName={eventName} />
    </main>
  );
}
