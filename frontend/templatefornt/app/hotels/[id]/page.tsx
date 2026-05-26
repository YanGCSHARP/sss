"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/header";
import { StarRating } from "@/components/star-rating";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  MapPin,
  Users,
  Calendar,
  Wifi,
  Car,
  Utensils,
  Dumbbell,
  Waves,
  Coffee,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { api } from "@/lib/api";
import type { Hotel, Room, Review, PaymentType } from "@/lib/types";

const amenityIcons: Record<string, React.ReactNode> = {
  WiFi: <Wifi className="h-4 w-4" />,
  Parking: <Car className="h-4 w-4" />,
  Restaurant: <Utensils className="h-4 w-4" />,
  Gym: <Dumbbell className="h-4 w-4" />,
  Pool: <Waves className="h-4 w-4" />,
  "Room Service": <Coffee className="h-4 w-4" />,
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function HotelDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [guests, setGuests] = useState(1);
  const [paymentType, setPaymentType] = useState<PaymentType>("CreditCard");
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    loadHotelData();
  }, [id]);

  const loadHotelData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [hotelData, reviewsData] = await Promise.all([
        api.getHotel(parseInt(id)),
        api.getHotelReviews(parseInt(id)),
      ]);
      setHotel(hotelData);
      setReviews(reviewsData);
    } catch (err) {
      console.log("[v0] Error loading hotel:", err);
      setError(err instanceof Error ? err.message : "Failed to load hotel");
    } finally {
      setIsLoading(false);
    }
  };

  const calculateNights = () => {
    if (!checkInDate || !checkOutDate) return 0;
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.error("Please login to add items to cart");
      router.push("/auth/login");
      return;
    }

    if (!hotel || !selectedRoom) {
      toast.error("Please select a room");
      return;
    }

    if (!checkInDate || !checkOutDate) {
      toast.error("Please select check-in and check-out dates");
      return;
    }

    addItem(hotel, selectedRoom, checkInDate, checkOutDate, guests, paymentType);
    toast.success("Added to cart!");
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Please login to submit a review");
      router.push("/auth/login");
      return;
    }

    setIsSubmittingReview(true);
    try {
      const review = await api.createReview(parseInt(id), {
        rating: newReview.rating,
        comment: newReview.comment,
      });
      setReviews((prev) => [review, ...prev]);
      setNewReview({ rating: 5, comment: "" });
      toast.success("Review submitted!");
    } catch (err) {
      console.log("[v0] Error submitting review:", err);
      toast.error("Failed to submit review");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const nights = calculateNights();
  const totalPrice = selectedRoom ? selectedRoom.pricePerNight * nights : 0;

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">
          <Skeleton className="h-64 w-full md:h-96" />
          <div className="container mx-auto px-4 py-8">
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
              <Skeleton className="h-96 w-full" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !hotel) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 items-center justify-center px-4">
          <Card className="w-full max-w-md border-destructive">
            <CardContent className="pt-6 text-center">
              <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
              <h2 className="mt-4 text-xl font-semibold">Error Loading Hotel</h2>
              <p className="mt-2 text-muted-foreground">{error || "Hotel not found"}</p>
              <div className="mt-6 flex justify-center gap-4">
                <Button variant="outline" onClick={() => router.back()}>
                  Go Back
                </Button>
                <Button onClick={loadHotelData}>Retry</Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Images */}
        <section className="relative h-64 overflow-hidden md:h-96">
          <img
            src={hotel.imageUrl || "/placeholder.svg"}
            alt={hotel.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
          <div className="absolute bottom-0 left-0 p-6">
            <h1 className="text-3xl font-bold text-foreground md:text-4xl">
              {hotel.name}
            </h1>
            <p className="mt-2 flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {hotel.address}, {hotel.city}, {hotel.country}
            </p>
          </div>
        </section>

        <div className="container mx-auto px-4 py-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <Tabs defaultValue="overview">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="rooms">Rooms</TabsTrigger>
                  <TabsTrigger value="reviews">Reviews</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-6">
                  <div className="space-y-6">
                    <div>
                      <div className="mb-4 flex items-center gap-4">
                        <StarRating rating={Math.round(hotel.rating)} size="lg" />
                        <span className="text-lg font-semibold">
                          {hotel.rating.toFixed(1)}
                        </span>
                        <span className="text-muted-foreground">
                          ({reviews.length} reviews)
                        </span>
                      </div>
                      <p className="text-muted-foreground">{hotel.description}</p>
                    </div>

                    <div>
                      <h3 className="mb-4 text-lg font-semibold">Amenities</h3>
                      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        {hotel.amenities?.map((amenity) => (
                          <div
                            key={amenity}
                            className="flex items-center gap-2 rounded-lg border p-3"
                          >
                            {amenityIcons[amenity] || (
                              <Coffee className="h-4 w-4" />
                            )}
                            <span className="text-sm">{amenity}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {hotel.images && hotel.images.length > 0 && (
                      <div>
                        <h3 className="mb-4 text-lg font-semibold">Gallery</h3>
                        <div className="grid grid-cols-3 gap-2">
                          {hotel.images.map((image, index) => (
                            <img
                              key={index}
                              src={image}
                              alt={`${hotel.name} ${index + 1}`}
                              className="h-32 w-full rounded-lg object-cover"
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="rooms" className="mt-6">
                  <div className="space-y-4">
                    {hotel.rooms?.length === 0 ? (
                      <Card>
                        <CardContent className="py-8 text-center">
                          <p className="text-muted-foreground">No rooms available</p>
                        </CardContent>
                      </Card>
                    ) : (
                      hotel.rooms?.map((room) => (
                        <Card
                          key={room.id}
                          className={`cursor-pointer transition-all ${
                            selectedRoom?.id === room.id
                              ? "ring-2 ring-primary"
                              : ""
                          } ${!room.isAvailable ? "opacity-60" : ""}`}
                          onClick={() =>
                            room.isAvailable && setSelectedRoom(room)
                          }
                        >
                          <div className="flex flex-col md:flex-row">
                            <img
                              src={room.imageUrl || "/placeholder.svg"}
                              alt={room.name}
                              className="h-48 w-full object-cover md:h-auto md:w-48"
                            />
                            <CardContent className="flex-1 p-4">
                              <div className="flex items-start justify-between">
                                <div>
                                  <h4 className="font-semibold">{room.name}</h4>
                                  <Badge variant="secondary" className="mt-1">
                                    {room.type}
                                  </Badge>
                                </div>
                                <div className="text-right">
                                  <p className="text-2xl font-bold">
                                    ${room.pricePerNight}
                                  </p>
                                  <p className="text-sm text-muted-foreground">
                                    per night
                                  </p>
                                </div>
                              </div>
                              <p className="mt-2 text-sm text-muted-foreground">
                                {room.description}
                              </p>
                              <div className="mt-3 flex items-center gap-4">
                                <span className="flex items-center gap-1 text-sm">
                                  <Users className="h-4 w-4" />
                                  Up to {room.capacity} guests
                                </span>
                                {!room.isAvailable && (
                                  <Badge variant="destructive">Not Available</Badge>
                                )}
                              </div>
                              <div className="mt-3 flex flex-wrap gap-1">
                                {room.amenities?.slice(0, 4).map((amenity) => (
                                  <span
                                    key={amenity}
                                    className="rounded-full bg-secondary px-2 py-0.5 text-xs"
                                  >
                                    {amenity}
                                  </span>
                                ))}
                              </div>
                            </CardContent>
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="reviews" className="mt-6">
                  <div className="space-y-6">
                    {/* Submit Review Form */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Leave a Review</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handleSubmitReview} className="space-y-4">
                          <div>
                            <Label>Rating</Label>
                            <div className="mt-2">
                              <StarRating
                                rating={newReview.rating}
                                size="lg"
                                interactive
                                onRatingChange={(rating) =>
                                  setNewReview({ ...newReview, rating })
                                }
                              />
                            </div>
                          </div>
                          <div>
                            <Label htmlFor="comment">Comment</Label>
                            <Textarea
                              id="comment"
                              placeholder="Share your experience..."
                              value={newReview.comment}
                              onChange={(e) =>
                                setNewReview({
                                  ...newReview,
                                  comment: e.target.value,
                                })
                              }
                              className="mt-1"
                            />
                          </div>
                          <Button type="submit" disabled={isSubmittingReview}>
                            {isSubmittingReview ? "Submitting..." : "Submit Review"}
                          </Button>
                        </form>
                      </CardContent>
                    </Card>

                    {/* Reviews List */}
                    {reviews.length === 0 ? (
                      <Card>
                        <CardContent className="py-8 text-center">
                          <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
                        </CardContent>
                      </Card>
                    ) : (
                      reviews.map((review) => (
                        <Card key={review.id}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-semibold">{review.customerName}</p>
                                <StarRating rating={review.rating} size="sm" />
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {new Date(review.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="mt-3 text-muted-foreground">
                              {review.comment}
                            </p>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Booking Sidebar */}
            <div>
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Book Your Stay</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="bookCheckIn">Check-in</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="bookCheckIn"
                        type="date"
                        className="pl-9"
                        value={checkInDate}
                        onChange={(e) => setCheckInDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bookCheckOut">Check-out</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="bookCheckOut"
                        type="date"
                        className="pl-9"
                        value={checkOutDate}
                        onChange={(e) => setCheckOutDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bookGuests">Guests</Label>
                    <Select
                      value={guests.toString()}
                      onValueChange={(value) => setGuests(parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4].map((num) => (
                          <SelectItem key={num} value={num.toString()}>
                            {num} guest{num !== 1 ? "s" : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Payment Method</Label>
                    <Select
                      value={paymentType}
                      onValueChange={(value) =>
                        setPaymentType(value as PaymentType)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CreditCard">Credit Card</SelectItem>
                        <SelectItem value="BankTransfer">Bank Transfer</SelectItem>
                        <SelectItem value="Cash">Cash on Arrival</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedRoom && nights > 0 && (
                    <div className="rounded-lg bg-muted p-4">
                      <div className="mb-2 flex justify-between">
                        <span className="text-muted-foreground">
                          {selectedRoom.name}
                        </span>
                        <span>${selectedRoom.pricePerNight}/night</span>
                      </div>
                      <div className="mb-2 flex justify-between">
                        <span className="text-muted-foreground">
                          {nights} night{nights !== 1 ? "s" : ""}
                        </span>
                        <span>x ${selectedRoom.pricePerNight}</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between font-semibold">
                        <span>Total</span>
                        <span>${totalPrice}</span>
                      </div>
                    </div>
                  )}

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleAddToCart}
                    disabled={!selectedRoom || nights === 0}
                  >
                    Add to Cart
                  </Button>

                  {!selectedRoom && (
                    <p className="text-center text-sm text-muted-foreground">
                      Select a room from the Rooms tab
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
