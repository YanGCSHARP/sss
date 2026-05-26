"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/header";
import { StarRating } from "@/components/star-rating";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, Users, Calendar, AlertCircle } from "lucide-react";
import { api } from "@/lib/api";
import type { Hotel, HotelSearchParams } from "@/lib/types";

export default function HotelsPage() {
  const [searchParams, setSearchParams] = useState<HotelSearchParams>({
    city: "",
    checkIn: "",
    checkOut: "",
    guests: 1,
  });
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load hotels on mount
  useEffect(() => {
    loadHotels();
  }, []);

  const loadHotels = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.searchHotels({});
      setHotels(data);
    } catch (err) {
      console.log("[v0] Error loading hotels:", err);
      setError(err instanceof Error ? err.message : "Failed to load hotels");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const data = await api.searchHotels(searchParams);
      setHotels(data);
    } catch (err) {
      console.log("[v0] Error searching hotels:", err);
      setError(err instanceof Error ? err.message : "Failed to search hotels");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        {/* Search Section */}
        <section className="border-b bg-muted/30 px-4 py-8">
          <div className="container mx-auto">
            <h1 className="mb-6 text-2xl font-bold">Search Hotels</h1>
            <form onSubmit={handleSearch}>
              <div className="grid gap-4 md:grid-cols-5">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="city"
                      placeholder="Where are you going?"
                      className="pl-9"
                      value={searchParams.city}
                      onChange={(e) =>
                        setSearchParams({ ...searchParams, city: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="checkIn">Check-in</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="checkIn"
                      type="date"
                      className="pl-9"
                      value={searchParams.checkIn}
                      onChange={(e) =>
                        setSearchParams({ ...searchParams, checkIn: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="checkOut">Check-out</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="checkOut"
                      type="date"
                      className="pl-9"
                      value={searchParams.checkOut}
                      onChange={(e) =>
                        setSearchParams({ ...searchParams, checkOut: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="guests">Guests</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="guests"
                      type="number"
                      min="1"
                      className="pl-9"
                      value={searchParams.guests}
                      onChange={(e) =>
                        setSearchParams({
                          ...searchParams,
                          guests: parseInt(e.target.value) || 1,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="flex items-end">
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    <Search className="mr-2 h-4 w-4" />
                    Search
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </section>

        {/* Results Section */}
        <section className="px-4 py-8">
          <div className="container mx-auto">
            {error ? (
              <Card className="border-destructive">
                <CardContent className="flex items-center gap-4 py-8">
                  <AlertCircle className="h-8 w-8 text-destructive" />
                  <div>
                    <h3 className="font-semibold">Connection Error</h3>
                    <p className="text-sm text-muted-foreground">{error}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Make sure your backend is running at{" "}
                      <code className="rounded bg-muted px-1">
                        {process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"}
                      </code>
                    </p>
                  </div>
                  <Button variant="outline" onClick={loadHotels} className="ml-auto">
                    Retry
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="mb-6 flex items-center justify-between">
                  <p className="text-muted-foreground">
                    {hotels.length} hotel{hotels.length !== 1 ? "s" : ""} found
                  </p>
                </div>

                {isLoading ? (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <Card key={i} className="overflow-hidden">
                        <Skeleton className="h-48 w-full" />
                        <CardContent className="p-4">
                          <Skeleton className="mb-2 h-6 w-3/4" />
                          <Skeleton className="mb-4 h-4 w-1/2" />
                          <Skeleton className="h-4 w-full" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : hotels.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-lg text-muted-foreground">
                      No hotels found matching your criteria
                    </p>
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSearchParams({ city: "", checkIn: "", checkOut: "", guests: 1 });
                        loadHotels();
                      }}
                    >
                      Clear filters
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {hotels.map((hotel) => (
                      <Card key={hotel.id} className="overflow-hidden transition-shadow hover:shadow-lg">
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={hotel.imageUrl || "/placeholder.svg"}
                            alt={hotel.name}
                            className="h-full w-full object-cover transition-transform hover:scale-105"
                          />
                        </div>
                        <CardContent className="p-4">
                          <div className="mb-2 flex items-start justify-between">
                            <h3 className="font-semibold">{hotel.name}</h3>
                            <div className="flex items-center gap-1">
                              <StarRating rating={Math.round(hotel.rating)} size="sm" />
                              <span className="text-sm text-muted-foreground">
                                {hotel.rating.toFixed(1)}
                              </span>
                            </div>
                          </div>
                          <p className="mb-2 flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {hotel.city}, {hotel.country}
                          </p>
                          <p className="line-clamp-2 text-sm text-muted-foreground">
                            {hotel.description}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-1">
                            {hotel.amenities?.slice(0, 3).map((amenity) => (
                              <span
                                key={amenity}
                                className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                              >
                                {amenity}
                              </span>
                            ))}
                            {hotel.amenities && hotel.amenities.length > 3 && (
                              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                                +{hotel.amenities.length - 3}
                              </span>
                            )}
                          </div>
                        </CardContent>
                        <CardFooter className="border-t p-4">
                          <Button asChild className="w-full">
                            <Link href={`/hotels/${hotel.id}`}>View Details</Link>
                          </Button>
                        </CardFooter>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
