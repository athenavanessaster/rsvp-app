import DashboardClient from "@/components/dashboard-client";
import { Guest } from "@/lib/types";
import { Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function DashboardPage({ params }: { params: { eventId: string } }) {
  const eventName = params.eventId
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  // In a real application, this data would be fetched from a database.
  const guests: Guest[] = [
    { name: 'Alice', response: 'Yes, I\'ll be there!', phoneNumber: '+15551234567', status: 'attending' },
    { name: 'Bob', response: 'So sorry, but I have a prior commitment.', phoneNumber: '+15551234568', status: 'not-attending' },
    { name: 'Charlie', response: 'Sounds fun, but when is it exactly?', phoneNumber: '+15551234569', status: 'pending' },
    { name: 'Diana', response: 'I might be able to make it!', phoneNumber: '+15551234570', status: 'pending' },
    { name: 'Edward', response: '', phoneNumber: '+15551234571', status: 'pending' },
    { name: 'Fiona', response: 'Absolutely! Wouldn\'t miss it for the world.', phoneNumber: '+15551234572', status: 'attending' },
    { name: 'George', response: 'I am so excited! Count me in!', phoneNumber: '+15551234573', status: 'attending' },
    { name: 'Hannah', response: 'Can I bring a +1?', phoneNumber: '+15551234574', status: 'pending' },
    { name: 'Ian', response: 'no', phoneNumber: '+15551234575', status: 'not-attending' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
          <h1 className="text-xl font-bold font-headline">{eventName} - Dashboard</h1>
          <Button variant="ghost" size="icon" asChild>
            <Link href="/">
              <Home className="h-5 w-5"/>
              <span className="sr-only">Home</span>
            </Link>
          </Button>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <DashboardClient initialGuests={guests} eventName={eventName} />
      </main>
    </div>
  );
}
