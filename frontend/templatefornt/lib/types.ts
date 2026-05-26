// User & Auth types
export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: "User" | "Admin";
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Hotel types
export interface Hotel {
  id: number;
  name: string;
  description: string;
  address: string;
  city: string;
  country: string;
  rating: number;
  imageUrl: string;
  images: string[];
  amenities: string[];
  rooms: Room[];
}

export interface Room {
  id: number;
  hotelId: number;
  name: string;
  description: string;
  type: "Standard" | "Deluxe" | "Suite" | "Luxury";
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  imageUrl: string;
  isAvailable: boolean;
}

// Booking types
export type BookingStatus =
  | "New"
  | "PendingPayment"
  | "Confirmed"
  | "CheckedIn"
  | "CheckedOut"
  | "Cancelled";

export type PaymentType = "CreditCard" | "BankTransfer" | "Cash";

export interface Booking {
  id: number;
  hotelId: number;
  hotelName: string;
  roomId: number;
  roomName: string;
  customerId: number;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  totalPrice: number;
  status: BookingStatus;
  paymentType: PaymentType;
  createdAt: string;
  notes?: string;
}

export interface CreateBookingRequest {
  hotelId: number;
  roomId: number;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  paymentType: PaymentType;
  notes?: string;
}

export interface ModifyDatesRequest {
  newCheckInDate: string;
  newCheckOutDate: string;
}

// Review types
export interface Review {
  id: number;
  hotelId: number;
  customerId: number;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CreateReviewRequest {
  rating: number;
  comment: string;
}

// Search types
export interface HotelSearchParams {
  city?: string;
  country?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  minPrice?: number;
  maxPrice?: number;
}

// Cart types (frontend only)
export interface CartItem {
  id: string;
  hotel: Hotel;
  room: Room;
  checkInDate: string;
  checkOutDate: string;
  guests: number;
  paymentType: PaymentType;
  totalPrice: number;
}

// Admin types
export interface HotelConfig {
  id: number;
  taxRate: number;
  currency: string;
  timezone: string;
  seasonalMultiplier: number;
  loyaltyDiscountPercent: number;
}

export interface PricingPreview {
  basePrice: number;
  taxAmount: number;
  seasonalAdjustment: number;
  loyaltyDiscount: number;
  finalPrice: number;
  breakdown: string[];
}

export interface CreateRoomRequest {
  hotelId: number;
  factoryType: "Luxury" | "Budget";
  name: string;
  description: string;
  capacity: number;
}

export interface RoomPackage {
  id: number;
  name: string;
  description: string;
  components: RoomPackageComponent[];
  totalPrice: number;
}

export interface RoomPackageComponent {
  type: "Room" | "Service" | "Package";
  name: string;
  price: number;
  children?: RoomPackageComponent[];
}

export interface BookingPrototype {
  id: number;
  bookingId: number;
  hotelName: string;
  roomName: string;
  originalDates: string;
  status: string;
}
