"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import {
  MoreHorizontal,
  LogIn,
  LogOut,
  XCircle,
  Undo,
  Copy,
  ArrowRight,
} from "lucide-react";
import type { Booking, BookingStatus } from "@/lib/types";

const MOCK_BOOKINGS: Booking[] = [
  {
    id: 1,
    hotelId: 1,
    hotelName: "Grand Palace Hotel",
    roomId: 1,
    roomName: "Deluxe Room",
    customerId: 1,
    checkInDate: "2024-02-15",
    checkOutDate: "2024-02-18",
    guests: 2,
    totalPrice: 750,
    status: "Confirmed",
    paymentType: "CreditCard",
    createdAt: "2024-01-20T10:30:00Z",
  },
  {
    id: 2,
    hotelId: 2,
    hotelName: "Seaside Resort",
    roomId: 3,
    roomName: "Ocean View Suite",
    customerId: 2,
    checkInDate: "2024-03-10",
    checkOutDate: "2024-03-15",
    guests: 3,
    totalPrice: 1500,
    status: "PendingPayment",
    paymentType: "BankTransfer",
    createdAt: "2024-01-25T14:20:00Z",
  },
  {
    id: 3,
    hotelId: 3,
    hotelName: "Mountain Lodge",
    roomId: 2,
    roomName: "Standard Room",
    customerId: 3,
    checkInDate: "2024-01-05",
    checkOutDate: "2024-01-08",
    guests: 2,
    totalPrice: 450,
    status: "CheckedIn",
    paymentType: "CreditCard",
    createdAt: "2023-12-20T09:15:00Z",
  },
  {
    id: 4,
    hotelId: 1,
    hotelName: "Grand Palace Hotel",
    roomId: 4,
    roomName: "Executive Suite",
    customerId: 4,
    checkInDate: "2024-04-01",
    checkOutDate: "2024-04-03",
    guests: 2,
    totalPrice: 900,
    status: "New",
    paymentType: "CreditCard",
    createdAt: "2024-02-01T11:00:00Z",
  },
];

const statusConfig: Record<
  BookingStatus,
  { color: string; nextStates: BookingStatus[] }
> = {
  New: { color: "bg-blue-500/20 text-blue-500", nextStates: ["PendingPayment", "Cancelled"] },
  PendingPayment: { color: "bg-yellow-500/20 text-yellow-500", nextStates: ["Confirmed", "Cancelled"] },
  Confirmed: { color: "bg-green-500/20 text-green-500", nextStates: ["CheckedIn", "Cancelled"] },
  CheckedIn: { color: "bg-purple-500/20 text-purple-500", nextStates: ["CheckedOut"] },
  CheckedOut: { color: "bg-gray-500/20 text-gray-400", nextStates: [] },
  Cancelled: { color: "bg-red-500/20 text-red-500", nextStates: [] },
};

const stateTransitions: Record<string, { from: BookingStatus; to: BookingStatus; label: string }> = {
  checkIn: { from: "Confirmed", to: "CheckedIn", label: "Check In" },
  checkOut: { from: "CheckedIn", to: "CheckedOut", label: "Check Out" },
  confirm: { from: "PendingPayment", to: "Confirmed", label: "Confirm" },
  cancel: { from: "Confirmed", to: "Cancelled", label: "Cancel" },
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>(MOCK_BOOKINGS);
  const [actionHistory, setActionHistory] = useState<
    { bookingId: number; previousStatus: BookingStatus }[]
  >([]);

  const updateBookingStatus = (id: number, newStatus: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          setActionHistory((history) => [
            ...history,
            { bookingId: id, previousStatus: b.status },
          ]);
          return { ...b, status: newStatus };
        }
        return b;
      })
    );
    toast.success(`Booking status changed to ${newStatus} (State Pattern + Command Pattern)`);
  };

  const handleCheckIn = (id: number) => {
    updateBookingStatus(id, "CheckedIn");
  };

  const handleCheckOut = (id: number) => {
    updateBookingStatus(id, "CheckedOut");
  };

  const handleForceCancel = (id: number) => {
    updateBookingStatus(id, "Cancelled");
  };

  const handleUndo = () => {
    if (actionHistory.length === 0) {
      toast.error("No actions to undo");
      return;
    }

    const lastAction = actionHistory[actionHistory.length - 1];
    setBookings((prev) =>
      prev.map((b) =>
        b.id === lastAction.bookingId
          ? { ...b, status: lastAction.previousStatus }
          : b
      )
    );
    setActionHistory((prev) => prev.slice(0, -1));
    toast.success("Last action undone (Command Pattern: Undo)");
  };

  const handleCloneBooking = (booking: Booking) => {
    const clonedBooking: Booking = {
      ...booking,
      id: Date.now(),
      status: "New",
      checkInDate: "",
      checkOutDate: "",
      createdAt: new Date().toISOString(),
    };
    setBookings((prev) => [clonedBooking, ...prev]);
    toast.success("Booking cloned (Prototype Pattern)");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Bookings</h1>
          <p className="text-muted-foreground">
            Manage bookings using State, Command, and Prototype patterns
          </p>
        </div>
        <Button variant="outline" onClick={handleUndo} disabled={actionHistory.length === 0}>
          <Undo className="mr-2 h-4 w-4" />
          Undo Last Action ({actionHistory.length})
        </Button>
      </div>

      {/* State Machine Diagram */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Booking State Machine</CardTitle>
          <CardDescription>
            State Pattern: Valid transitions between booking states
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {Object.entries(statusConfig).map(([status, config], index) => (
              <div key={status} className="flex items-center">
                <Badge className={config.color}>{status}</Badge>
                {index < Object.keys(statusConfig).length - 1 && config.nextStates.length > 0 && (
                  <ArrowRight className="mx-2 h-4 w-4 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bookings Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Hotel / Room</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-mono">#{booking.id}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{booking.hotelName}</p>
                      <p className="text-sm text-muted-foreground">
                        {booking.roomName}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <p>{booking.checkInDate || "TBD"}</p>
                      <p className="text-muted-foreground">
                        to {booking.checkOutDate || "TBD"}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={statusConfig[booking.status].color}>
                      {booking.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold">
                    ${booking.totalPrice}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {booking.status === "Confirmed" && (
                          <DropdownMenuItem
                            onClick={() => handleCheckIn(booking.id)}
                          >
                            <LogIn className="mr-2 h-4 w-4" />
                            Check In
                          </DropdownMenuItem>
                        )}
                        {booking.status === "CheckedIn" && (
                          <DropdownMenuItem
                            onClick={() => handleCheckOut(booking.id)}
                          >
                            <LogOut className="mr-2 h-4 w-4" />
                            Check Out
                          </DropdownMenuItem>
                        )}
                        {booking.status === "CheckedOut" && (
                          <DropdownMenuItem
                            onClick={() => handleCloneBooking(booking)}
                          >
                            <Copy className="mr-2 h-4 w-4" />
                            Clone (Prototype)
                          </DropdownMenuItem>
                        )}
                        {!["CheckedOut", "Cancelled"].includes(booking.status) && (
                          <DropdownMenuItem
                            onClick={() => handleForceCancel(booking.id)}
                            className="text-destructive"
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Force Cancel
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pattern Info */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">State Pattern</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              BookingStateMachine controls valid transitions between states: New →
              PendingPayment → Confirmed → CheckedIn → CheckedOut
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Command Pattern</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              CheckInCommand, CheckOutCommand, CancelCommand encapsulate actions
              with support for Undo operations
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Prototype Pattern</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              BookingPrototypeRegistry stores confirmed bookings that can be
              cloned for repeat reservations
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
