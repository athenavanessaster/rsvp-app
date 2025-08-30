"use client";

import { useState, useTransition, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Guest } from '@/lib/types';
import { sendRsvpReminders } from '@/lib/actions';
import { AlertCircle, CheckCircle, Loader2, MessageSquareWarning, Send, Users, UserCheck, UserX } from 'lucide-react';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { PieChart, Pie, Cell } from "recharts"

const CHART_CONFIG = {
  attending: { label: "Attending", color: "hsl(var(--chart-2))" },
  'not-attending': { label: "Not Attending", color: "hsl(var(--destructive))" },
  pending: { label: "Pending", color: "hsl(var(--chart-4))" },
}

export default function DashboardClient({ initialGuests, eventName }: { initialGuests: Guest[], eventName: string }) {
  const [guests, setGuests] = useState<Guest[]>(initialGuests);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const stats = useMemo(() => {
    return guests.reduce((acc, guest) => {
      acc[guest.status]++;
      return acc;
    }, { attending: 0, 'not-attending': 0, pending: 0 });
  }, [guests]);

  const chartData = Object.entries(stats).map(([status, value]) => ({
    status,
    value,
    fill: CHART_CONFIG[status as keyof typeof CHART_CONFIG].color,
  }));

  const handleSendReminders = () => {
    startTransition(async () => {
      const result = await sendRsvpReminders(guests, eventName);
      if (result.success) {
        toast({
          title: "Reminders Processed",
          description: `${result.remindersSent} reminder(s) sent successfully.`,
          variant: "default",
        });
      } else {
        toast({
          title: "Error",
          description: result.error || "An unknown error occurred.",
          variant: "destructive",
        });
      }
    });
  };

  const pendingGuestsCount = stats.pending;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Overview</h2>
          <p className="text-muted-foreground">Real-time RSVP responses and statistics.</p>
        </div>
        <Button onClick={handleSendReminders} disabled={isPending || pendingGuestsCount === 0}>
          {isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Send className="mr-2 h-4 w-4" />
          )}
          Send Reminders ({pendingGuestsCount})
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Guests</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{guests.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attending</CardTitle>
            <UserCheck className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.attending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Not Attending</CardTitle>
            <UserX className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats['not-attending']}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <MessageSquareWarning className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending}</div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Guest Responses</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Response</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {guests.map((guest) => (
                  <TableRow key={guest.name}>
                    <TableCell className="font-medium">{guest.name}</TableCell>
                    <TableCell className="text-muted-foreground max-w-xs truncate italic">
                      {guest.response || "No response yet"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{guest.phoneNumber}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={
                        guest.status === 'attending' ? 'default' :
                        guest.status === 'not-attending' ? 'destructive' :
                        'secondary'
                      }
                      className={cn(guest.status === 'attending' && 'bg-accent text-accent-foreground')}>
                        {guest.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
            <CardHeader>
                <CardTitle>RSVP Distribution</CardTitle>
            </CardHeader>
            <CardContent>
                <ChartContainer config={CHART_CONFIG} className="mx-auto aspect-square max-h-[300px]">
                    <PieChart>
                        <ChartTooltip content={<ChartTooltipContent nameKey="status" hideLabel />} />
                        <Pie data={chartData} dataKey="value" nameKey="status" innerRadius={60}>
                          {chartData.map((entry) => (
                            <Cell key={`cell-${entry.status}`} fill={entry.fill} />
                          ))}
                        </Pie>
                    </PieChart>
                </ChartContainer>
            </CardContent>
        </Card>
      </div>

    </div>
  );
}
