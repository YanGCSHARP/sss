import { BookingStatus } from "./types";

export const statusLabels: Record<number, string> = {
  [BookingStatus.New]: "New",
  [BookingStatus.PendingPayment]: "Pending Payment",
  [BookingStatus.Confirmed]: "Confirmed",
  [BookingStatus.CheckedIn]: "Checked In",
  [BookingStatus.CheckedOut]: "Checked Out",
  [BookingStatus.Cancelled]: "Cancelled",
};

/** Tailwind badge classes per spec */
export const statusBadgeClasses: Record<number, string> = {
  [BookingStatus.New]: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200",
  [BookingStatus.PendingPayment]: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
  [BookingStatus.Confirmed]: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  [BookingStatus.CheckedIn]: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  [BookingStatus.CheckedOut]: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  [BookingStatus.Cancelled]: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

export function bookingStatusLabel(status: BookingStatus | number): string {
  return statusLabels[status] ?? "Unknown";
}

export function bookingStatusBadge(status: BookingStatus | number): string {
  return statusBadgeClasses[status] ?? "bg-gray-100 text-gray-700";
}
