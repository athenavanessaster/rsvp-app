import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, MessageSquare, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function Home() {
  const eventId = "adventure-time-party";

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-transparent p-4">
      <Card className="w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-500 bg-card/80 backdrop-blur-sm">
        <CardHeader className="text-center">
          <div className="flex justify-center items-center mb-4">
            <Image src="https://i.imgur.com/5G2zY9R.png" alt="BMO" width={80} height={80} data-ai-hint="BMO icon" />
          </div>
          <CardTitle className="text-3xl font-headline text-primary-foreground">BMO's RSVP Service</CardTitle>
          <CardDescription>
            Let BMO handle your RSVPs for the Land of Ooo!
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
      <footer className="mt-8 text-sm text-background p-2 bg-foreground/50 rounded-md">
        <p>Demo Event ID: <span className="font-mono p-1 bg-muted rounded">{eventId}</span></p>
      </footer>
    </main>
  );
}
