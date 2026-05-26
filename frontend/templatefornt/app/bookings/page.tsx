"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  Calendar,
  MapPin,
  Users,
  Copy,
  X,
  Clock,
  CheckCircle,
  XCircle,
  Undo,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api";
import type { Booking, BookingStatus } from "@/lib/types";

const statusConfig: Record<
  BookingStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: React.ReactNode }
> = {
  New: { label: "New", variant: "secondary", icon: <Clock className="h-3 w-3" /> },
  PendingPayment: {
    label: "Pending Payment",
    variant: "outline",
    icon: <Clock className="h-3 w-3" />,
  },
  Confirmed: {
    label: "Confirmed",
    variant: "default",
    icon: <CheckCircle className="h-3 w-3" />,
  },
  CheckedIn: {
    label: "Checked In",
    variant: "default",
    icon: <CheckCircle className="h-3 w-3" />,
  },
  CheckedOut: {
    label: "Checked Out",
    variant: "secondary",
    icon: <CheckCircle className="h-3 w-3" />,
  },
  Cancelled: {
    label: "Cancelled",
    variant: "destructive",
    icon: <XCircle className="h-3 w-3" />,
  },
};

export default function BookingsPage() {
  const { isAuthenticated } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      loadBookings();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const loadBookings = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.getMyBookings();
      setBookings(data);
    } catch (err) {
      console.log("[v0] Error loading bookings:", err);
      setError(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 items-center justify-center px-4">
          <Card className="w-full max-w-md text-center">
            <CardContent className="pt-6">
              <h2 className="mb-2 text-xl font-semibold">Sign in Required</h2>
              <p className="mb-6 text-muted-foreground">
                Please sign in to view your bookings
              </p>
              <Button asChild>
                <Link href="/auth/login">Sign In</Link>
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const handleCancel = async (id: number) => {
    try {
      await api.cancelBooking(id);
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: "Cancelled" as BookingStatus } : b))
      );
      toast.success("Booking cancelled");
    } catch (err) {
      console.log("[v0] Error cancelling booking:", err);
      toast.error("Failed to cancel booking");
    }
  };

  const handleRepeat = async (booking: Booking) => {
    try {
      // Open a date picker or use default dates
      const today = new Date();
      const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
      const checkIn = today.toISOString().split("T")[0];
      const checkOut = nextWeek.toISOString().split("T")[0];
      
      const newBooking = await api.repeatBooking(booking.id, checkIn, checkOut);
      setBookings((prev) => [newBooking, ...prev]);
      toast.success("Booking repeated! Please update the dates as needed.");
    } catch (err) {
      console.log("[v0] Error repeating booking:", err);
      toast.error("Failed to repeat booking");
    }
  };

  const handleUndo = async () => {
    try {
      await api.undoLastAction();
      await loadBookings();
      toast.success("Last action undone");
    } catch (err) {
      console.log("[v0] Error undoing action:", err);
      toast.error("Failed to undo action");
    }
  };

  const activeBookings = bookings.filter(
    (b) => !["CheckedOut", "Cancelled"].includes(b.status)
  );
  const pastBookings = bookings.filter((b) =>
    ["CheckedOut", "Cancelled"].includes(b.status)
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1 px-4 py-8">
        <div className="container mx-auto">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">My Bookings</h1>
              <p className="text-muted-foreground">
                Manage your hotel reservations
              </p>
            </div>
            <Button variant="outline" onClick={handleUndo}>
              <Undo className="mr-2 h-4 w-4" />
              Undo Last Action
            </Button>
          </div>

          {error ? (
            <Card className="border-destructive">
              <CardContent className="flex items-center gap-4 py-8">
                <AlertCircle className="h-8 w-8 text-destructive" />
                <div>
                  <h3 className="font-semibold">Connection Error</h3>
                  <p className="text-sm text-muted-foreground">{error}</p>
                </div>
                <Button variant="outline" onClick={loadBookings} className="ml-auto">
                  Retry
                </Button>
              </CardContent>
            </Card>
          ) : isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-24 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <>
              {/* Active Bookings */}
              <section className="mb-12">
                <h2 className="mb-4 text-lg font-semibold">Active Bookings</h2>
                {activeBookings.length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">No active bookings</p>
                      <Button asChild className="mt-4">
                        <Link href="/hotels">Browse Hotels</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {activeBookings.map((booking) => (
                      <BookingCard
                        key={booking.id}
                        booking={booking}
                        onCancel={handleCancel}
                        onRepeat={handleRepeat}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* Past Bookings */}
              <section>
                <h2 className="mb-4 text-lg font-semibold">Past Bookings</h2>
                {pastBookings.length === 0 ? (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-muted-foreground">No past bookings</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {pastBookings.map((booking) => (
                      <BookingCard
                        key={booking.id}
                        booking={booking}
                        onCancel={handleCancel}
                        onRepeat={handleRepeat}
                      />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function BookingCard({
  booking,
  onCancel,
  onRepeat,
}: {
  booking: Booking;
  onCancel: (id: number) => void;
  onRepeat: (booking: Booking) => void;
}) {
  const status = statusConfig[booking.status];
  const canCancel = ["New", "PendingPayment", "Confirmed"].includes(booking.status);
  const canRepeat = booking.status === "CheckedOut";

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex-1">
            <div className="mb-2 flex items-center gap-3">
              <h3 className="font-semibold">{booking.hotelName}</h3>
              <Badge variant={status.variant} className="flex items-center gap-1">
                {status.icon}
                {status.label}
              </Badge>
            </div>
            <p className="mb-3 text-sm text-muted-foreground">{booking.roomName}</p>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {booking.checkInDate || "TBD"} - {booking.checkOutDate || "TBD"}
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {booking.guests} guest{booking.guests !== 1 ? "s" : ""}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {booking.paymentType === "CreditCard"
                  ? "Credit Card"
                  : booking.paymentType === "BankTransfer"
                  ? "Bank Transfer"
                  : "Cash"}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">${booking.totalPrice}</p>
            <p className="text-sm text-muted-foreground">
              Booked on {new Date(booking.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="border-t px-6 py-3">
        <div className="flex w-full items-center justify-between">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/hotels/${booking.hotelId}`}>View Hotel</Link>
          </Button>
          <div className="flex gap-2">
            {canRepeat && (
              <Button variant="outline" size="sm" onClick={() => onRepeat(booking)}>
                <Copy className="mr-2 h-4 w-4" />
                Repeat Booking
              </Button>
            )}
            {canCancel && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <X className="mr-2 h-4 w-4" />
                    Cancel
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel Booking</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to cancel this booking? This action
                      cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep Booking</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onCancel(booking.id)}>
                      Cancel Booking
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
