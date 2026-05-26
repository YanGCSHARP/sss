"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { RefreshCw, Calculator, Layers, Database } from "lucide-react";
import type { PricingPreview, Booking } from "@/lib/types";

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
    status: "Confirmed",
    paymentType: "BankTransfer",
    createdAt: "2024-01-25T14:20:00Z",
  },
];

export default function AdminPricingPage() {
  const [selectedBookingId, setSelectedBookingId] = useState<string>("");
  const [pricingPreview, setPricingPreview] = useState<PricingPreview | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [cacheStats, setCacheStats] = useState({ hits: 12, misses: 3, entries: 8 });

  const handleCalculatePrice = async () => {
    if (!selectedBookingId) {
      toast.error("Please select a booking");
      return;
    }

    setIsLoading(true);

    // Simulate API call with Decorator chain
    await new Promise((resolve) => setTimeout(resolve, 500));

    const booking = MOCK_BOOKINGS.find((b) => b.id === parseInt(selectedBookingId));
    if (!booking) return;

    // Simulate decorator chain calculation
    const basePrice = booking.totalPrice;
    const taxAmount = basePrice * 0.125; // 12.5% tax
    const seasonalAdjustment = basePrice * 0.2; // 20% peak season
    const loyaltyDiscount = -basePrice * 0.1; // 10% loyalty discount

    const preview: PricingPreview = {
      basePrice,
      taxAmount,
      seasonalAdjustment,
      loyaltyDiscount,
      finalPrice: basePrice + taxAmount + seasonalAdjustment + loyaltyDiscount,
      breakdown: [
        "1. BasePricingDecorator: $" + basePrice.toFixed(2),
        "2. TaxDecorator (+12.5%): +$" + taxAmount.toFixed(2),
        "3. SeasonalDecorator (+20%): +$" + seasonalAdjustment.toFixed(2),
        "4. LoyaltyDiscountDecorator (-10%): $" + loyaltyDiscount.toFixed(2),
      ],
    };

    setPricingPreview(preview);
    setCacheStats((prev) => ({ ...prev, hits: prev.hits + 1 }));
    setIsLoading(false);
    toast.success("Price calculated using Decorator chain (Proxy cached)");
  };

  const handleClearCache = async () => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    setCacheStats({ hits: 0, misses: 0, entries: 0 });
    setPricingPreview(null);
    setIsLoading(false);
    toast.success("Cache cleared (Proxy Pattern)");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Pricing</h1>
          <p className="text-muted-foreground">
            Decorator Pattern for price calculation, Proxy Pattern for caching
          </p>
        </div>
        <Button variant="outline" onClick={handleClearCache} disabled={isLoading}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Clear Cache
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Price Calculator */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              <CardTitle>Price Calculator</CardTitle>
            </div>
            <CardDescription>
              Select a booking to see the decorator chain in action
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Booking</label>
              <Select value={selectedBookingId} onValueChange={setSelectedBookingId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a booking..." />
                </SelectTrigger>
                <SelectContent>
                  {MOCK_BOOKINGS.map((booking) => (
                    <SelectItem key={booking.id} value={booking.id.toString()}>
                      #{booking.id} - {booking.hotelName} ({booking.roomName})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              className="w-full"
              onClick={handleCalculatePrice}
              disabled={isLoading || !selectedBookingId}
            >
              {isLoading ? "Calculating..." : "Calculate Price"}
            </Button>

            {pricingPreview && (
              <div className="mt-4 space-y-3 rounded-lg border p-4">
                <h4 className="font-semibold">Price Breakdown</h4>
                <div className="space-y-2 text-sm">
                  {pricingPreview.breakdown.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between border-b pb-2 last:border-0"
                    >
                      <span className="text-muted-foreground">{item}</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between border-t pt-3 text-lg font-bold">
                  <span>Final Price</span>
                  <span>${pricingPreview.finalPrice.toFixed(2)}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Cache Stats (Proxy) */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              <CardTitle>Cache Statistics</CardTitle>
            </div>
            <CardDescription>
              Proxy Pattern: CachedAvailabilityProxy reduces database calls
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-lg bg-green-500/10 p-4 text-center">
                <p className="text-2xl font-bold text-green-500">{cacheStats.hits}</p>
                <p className="text-sm text-muted-foreground">Cache Hits</p>
              </div>
              <div className="rounded-lg bg-yellow-500/10 p-4 text-center">
                <p className="text-2xl font-bold text-yellow-500">{cacheStats.misses}</p>
                <p className="text-sm text-muted-foreground">Cache Misses</p>
              </div>
              <div className="rounded-lg bg-blue-500/10 p-4 text-center">
                <p className="text-2xl font-bold text-blue-500">{cacheStats.entries}</p>
                <p className="text-sm text-muted-foreground">Cached Entries</p>
              </div>
            </div>
            <div className="mt-4 rounded-lg bg-muted p-4">
              <p className="text-sm text-muted-foreground">
                Hit Rate:{" "}
                <span className="font-semibold text-foreground">
                  {cacheStats.hits + cacheStats.misses > 0
                    ? Math.round(
                        (cacheStats.hits / (cacheStats.hits + cacheStats.misses)) * 100
                      )
                    : 0}
                  %
                </span>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Decorator Pattern Explanation */}
        <Card className="md:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-primary" />
              <CardTitle>Decorator Chain</CardTitle>
            </div>
            <CardDescription>
              Each decorator wraps the previous one, adding new pricing behavior
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-2 md:flex-row md:justify-center md:gap-4">
              <div className="rounded-lg border border-primary bg-primary/10 px-4 py-2 text-center">
                <p className="font-semibold">BasePricing</p>
                <p className="text-xs text-muted-foreground">Room price × nights</p>
              </div>
              <span className="text-muted-foreground">→</span>
              <div className="rounded-lg border px-4 py-2 text-center">
                <p className="font-semibold">TaxDecorator</p>
                <p className="text-xs text-muted-foreground">+12.5% tax</p>
              </div>
              <span className="text-muted-foreground">→</span>
              <div className="rounded-lg border px-4 py-2 text-center">
                <p className="font-semibold">SeasonalDecorator</p>
                <p className="text-xs text-muted-foreground">±% seasonal</p>
              </div>
              <span className="text-muted-foreground">→</span>
              <div className="rounded-lg border border-green-500 bg-green-500/10 px-4 py-2 text-center">
                <p className="font-semibold">LoyaltyDiscount</p>
                <p className="text-xs text-muted-foreground">-10% discount</p>
              </div>
            </div>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              The Decorator pattern allows adding responsibilities dynamically
              without modifying the base pricing class.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
