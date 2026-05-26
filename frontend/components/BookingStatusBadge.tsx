import { bookingStatusBadge, bookingStatusLabel } from "@/lib/booking-status";
import type { BookingStatus } from "@/lib/types";

export default function BookingStatusBadge({ status }: { status: BookingStatus | number }) {
  return (
    <span
      className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${bookingStatusBadge(status)}`}
    >
      {bookingStatusLabel(status)}
    </span>
  );
}
