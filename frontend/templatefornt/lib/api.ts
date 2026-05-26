import type {
  AuthResponse,
  Booking,
  BookingPrototype,
  CreateBookingRequest,
  CreateReviewRequest,
  CreateRoomRequest,
  Hotel,
  HotelConfig,
  HotelSearchParams,
  LoginRequest,
  ModifyDatesRequest,
  PricingPreview,
  RegisterRequest,
  Review,
  Room,
  RoomPackage,
  User,
} from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (this.token) {
      (headers as Record<string, string>)["Authorization"] =
        `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || `HTTP error! status: ${response.status}`);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  // Auth endpoints
  async login(data: LoginRequest): Promise<AuthResponse> {
    return this.request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    return this.request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Hotels endpoints
  async searchHotels(params: HotelSearchParams): Promise<Hotel[]> {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        searchParams.append(key, String(value));
      }
    });
    return this.request<Hotel[]>(`/api/hotels/search?${searchParams}`);
  }

  async getHotel(id: number): Promise<Hotel> {
    return this.request<Hotel>(`/api/hotels/${id}`);
  }

  async getHotelReviews(hotelId: number): Promise<Review[]> {
    return this.request<Review[]>(`/api/hotels/${hotelId}/reviews`);
  }

  async createReview(
    hotelId: number,
    data: CreateReviewRequest
  ): Promise<Review> {
    return this.request<Review>(`/api/hotels/${hotelId}/reviews`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Bookings endpoints
  async getMyBookings(): Promise<Booking[]> {
    return this.request<Booking[]>("/api/bookings/my");
  }

  async createBooking(data: CreateBookingRequest): Promise<Booking> {
    return this.request<Booking>("/api/bookings", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async cancelBooking(id: number): Promise<void> {
    return this.request<void>(`/api/bookings/${id}/cancel`, {
      method: "POST",
    });
  }

  async modifyBookingDates(
    id: number,
    data: ModifyDatesRequest
  ): Promise<Booking> {
    return this.request<Booking>(`/api/bookings/${id}/modify-dates`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async repeatBooking(
    id: number,
    newCheckIn: string,
    newCheckOut: string
  ): Promise<Booking> {
    return this.request<Booking>(`/api/bookings/${id}/repeat`, {
      method: "POST",
      body: JSON.stringify({ newCheckInDate: newCheckIn, newCheckOutDate: newCheckOut }),
    });
  }

  async undoLastAction(): Promise<void> {
    return this.request<void>("/api/bookings/undo", {
      method: "POST",
    });
  }

  // User endpoints
  async getMe(): Promise<User> {
    return this.request<User>("/api/users/me");
  }

  async updatePassword(
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    return this.request<void>("/api/users/password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  // Admin Hotels
  async adminGetHotels(): Promise<Hotel[]> {
    return this.request<Hotel[]>("/api/admin/hotels");
  }

  async adminCreateHotel(
    data: Omit<Hotel, "id" | "rooms" | "rating">
  ): Promise<Hotel> {
    return this.request<Hotel>("/api/admin/hotels", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async adminUpdateHotel(
    id: number,
    data: Partial<Hotel>
  ): Promise<Hotel> {
    return this.request<Hotel>(`/api/admin/hotels/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async adminDeleteHotel(id: number): Promise<void> {
    return this.request<void>(`/api/admin/hotels/${id}`, {
      method: "DELETE",
    });
  }

  // Admin Rooms
  async adminCreateRoom(data: CreateRoomRequest): Promise<Room> {
    return this.request<Room>("/api/admin/rooms/create", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async adminCreateRoomPackage(
    name: string,
    roomIds: number[],
    serviceIds: number[]
  ): Promise<RoomPackage> {
    return this.request<RoomPackage>("/api/admin/rooms/package", {
      method: "POST",
      body: JSON.stringify({ name, roomIds, serviceIds }),
    });
  }

  // Admin Config (Singleton)
  async adminGetConfig(): Promise<HotelConfig> {
    return this.request<HotelConfig>("/api/admin/config");
  }

  async adminUpdateConfig(data: Partial<HotelConfig>): Promise<HotelConfig> {
    return this.request<HotelConfig>("/api/admin/config", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  // Admin Pricing (Decorator + Proxy)
  async adminGetPricingPreview(bookingId: number): Promise<PricingPreview> {
    return this.request<PricingPreview>(
      `/api/admin/pricing/preview/${bookingId}`
    );
  }

  async adminClearPricingCache(): Promise<void> {
    return this.request<void>("/api/admin/pricing/clear-cache", {
      method: "POST",
    });
  }

  // Admin Bookings (State + Command)
  async adminGetAllBookings(): Promise<Booking[]> {
    return this.request<Booking[]>("/api/admin/bookings");
  }

  async adminCheckIn(bookingId: number): Promise<Booking> {
    return this.request<Booking>(`/api/admin/bookings/${bookingId}/check-in`, {
      method: "POST",
    });
  }

  async adminCheckOut(bookingId: number): Promise<Booking> {
    return this.request<Booking>(`/api/admin/bookings/${bookingId}/check-out`, {
      method: "POST",
    });
  }

  async adminForceCancel(bookingId: number): Promise<Booking> {
    return this.request<Booking>(
      `/api/admin/bookings/${bookingId}/force-cancel`,
      {
        method: "POST",
      }
    );
  }

  async adminUndoBookingAction(): Promise<void> {
    return this.request<void>("/api/admin/bookings/undo", {
      method: "POST",
    });
  }

  // Admin Prototypes
  async adminGetPrototypes(): Promise<BookingPrototype[]> {
    return this.request<BookingPrototype[]>("/api/admin/bookings/prototypes");
  }
}

export const api = new ApiClient();
