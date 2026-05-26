import { Suspense } from "react";
import HotelDetailsClient from "./HotelDetailsClient";
import { Skeleton } from "@/components/Skeleton";

export default function HotelDetailsPage({ params }: { params: { id: string } }) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-8 w-2/3" />
        </div>
      }
    >
      <HotelDetailsClient id={params.id} />
    </Suspense>
  );
}
