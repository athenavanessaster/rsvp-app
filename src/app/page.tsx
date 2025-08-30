import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, MessageSquare, LayoutDashboard } from "lucide-react";
import Link from "next/link";

export default function Home() {
  const eventId = "summer-gala-2024";

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-500">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center mb-4">
            <div className="p-4 bg-primary/10 rounded-full">
              <MessageSquare className="w-12 h-12 text-primary" />
            </div>
          </div>
          <CardTitle className="text-3xl font-headline">RSVP Chatbot</CardTitle>
          <CardDescription>
            An AI-powered assistant to streamline your event&apos;s RSVP process.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Link href={`/events/${eventId}`} passHref>
            <Button className="w-full" size="lg">
              Go to Event Chat
              <ArrowRight className="ml-2" />
            </Button>
          </Link>
          <Link href={`/dashboard/${eventId}`} passHref>
            <Button className="w-full" variant="outline" size="lg">
              View Organizer Dashboard
              <LayoutDashboard className="ml-2" />
            </Button>
          </Link>
        </CardContent>
      </Card>
      <footer className="mt-8 text-sm text-muted-foreground">
        <p>Demo Event ID: <span className="font-mono p-1 bg-muted rounded">{eventId}</span></p>
      </footer>
    </main>
  );
}
