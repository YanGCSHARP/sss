"use client";

import { useEffect, useState, FormEvent, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { hotels as hotelsApi, reviews as reviewsApi, ApiError } from "@/lib/api";
import type { HotelDto, RoomDto, ReviewDto } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/components/Toast";
import StarRating from "@/components/StarRating";
import { MapPin, Users, Calendar, ChevronRight, Hash, Star, Navigation, Building, Check, Wifi, Car, Utensils, Dumbbell, Coffee, Bath, Tv } from "lucide-react";
import { cn } from "@/lib/utils";

// Helper function to calculate nights between 2 dates
function nightsBetween(d1: string, d2: string) {
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  const diffTime = Math.abs(date2.getTime() - date1.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === 0 ? 1 : diffDays;
}

export default function HotelDetailsClient({ id }: { id: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { addItem, items: cartItems } = useCart();
  const { toast } = useToast();

  const [hotel, setHotel] = useState<HotelDto | null>(null);
  const [hotelReviews, setHotelReviews] = useState<ReviewDto[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState<"rooms" | "about" | "reviews">("rooms");

  // Search params parsing
  const defaultCheckIn = searchParams.get("checkIn") || "";
  const defaultCheckOut = searchParams.get("checkOut") || "";
  const defaultGuests = Number(searchParams.get("guests")) || 1;

  // Cart modal state
  const [cartRoom, setCartRoom] = useState<RoomDto | null>(null);
  const [cartDates, setCartDates] = useState({
    checkIn: defaultCheckIn,
    checkOut: defaultCheckOut,
    guests: defaultGuests,
  });

  // Review form state
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [h, r] = await Promise.all([
          hotelsApi.getById(id),
          reviewsApi.getByHotel(id),
        ]);
        setHotel(h);
        setHotelReviews(r);
      } catch (err) {
        toast(err instanceof ApiError ? err.message : "Ошибка загрузки отеля", "error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, toast]);

  const nights = useMemo(() => {
    if (!cartDates.checkIn || !cartDates.checkOut) return 1;
    return nightsBetween(cartDates.checkIn, cartDates.checkOut);
  }, [cartDates.checkIn, cartDates.checkOut]);

  function openAddToCart(room: RoomDto) {
    if (!isAuthenticated) {
      toast("Войдите, чтобы добавить в корзину", "error");
      router.push("/auth");
      return;
    }
    const alreadyInCart = cartItems.some((item) => item.roomId === room.id);
    if (alreadyInCart) {
      toast("Этот номер уже в корзине", "info");
      return;
    }
    setCartRoom(room);
    setCartDates({
      checkIn: defaultCheckIn,
      checkOut: defaultCheckOut,
      guests: defaultGuests,
    });
  }

  function handleAddToCart(e: FormEvent) {
    e.preventDefault();
    if (!hotel || !cartRoom) return;
    if (!cartDates.checkIn || !cartDates.checkOut) {
      toast("Укажите даты заезда и выезда", "error");
      return;
    }

    const item = {
      id: crypto.randomUUID(),
      hotelId: hotel.id,
      hotelName: hotel.name,
      roomId: cartRoom.id,
      roomNumber: cartRoom.roomNumber,
      category: cartRoom.category,
      checkIn: cartDates.checkIn,
      checkOut: cartDates.checkOut,
      nights,
      numberOfGuests: cartDates.guests,
      pricePerNight: cartRoom.pricePerNight,
      estimatedTotal: cartRoom.pricePerNight * nights,
      currency: cartRoom.currency,
      extras: [],
    };

    addItem(item);
    toast("Добавлено в корзину", "success");
    setCartRoom(null);
  }

  async function handleReview(e: FormEvent) {
    e.preventDefault();
    if (!reviewForm.comment.trim()) {
      toast("Напишите комментарий", "error");
      return;
    }
    setReviewLoading(true);
    try {
      const newReview = await reviewsApi.create(id, reviewForm);
      setHotelReviews((prev) => [newReview, ...prev]);
      setReviewForm({ rating: 5, comment: "" });
      toast("Отзыв опубликован!", "success");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка публикации", "error");
    } finally {
      setReviewLoading(false);
    }
  }

  if (loading || !hotel) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-4 bg-hotel-bg flex justify-center">
        <div className="animate-pulse bg-hotel-surface h-[500px] w-full max-w-6xl rounded-3xl border border-white/5" />
      </div>
    );
  }

  const amenities = [
    { name: "Бесплатный Wi-Fi", icon: <Wifi size={18} /> },
    { name: "Парковка", icon: <Car size={18} /> },
    { name: "Ресторан", icon: <Utensils size={18} /> },
    { name: "Спортзал", icon: <Dumbbell size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-hotel-bg selection:bg-hotel-gold/30 pb-24">
      {/* Hero Header */}
      <section className="relative h-[60vh] min-h-[500px] flex items-end pb-16 px-4">
        <div className="absolute inset-0 bg-hotel-surface-2 -z-20" />
        <div className="absolute inset-0 bg-gradient-to-t from-hotel-bg via-hotel-bg/80 to-transparent -z-10" />
        
        <div className="max-w-6xl mx-auto w-full relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-4">
                 {Array.from({ length: hotel.stars }).map((_, i) => (
                   <Star key={i} className="text-hotel-gold fill-hotel-gold w-5 h-5" />
                 ))}
                 <span className="text-hotel-gold bg-hotel-gold/10 px-3 py-1 rounded-full text-xs tracking-widest uppercase font-medium ml-2 border border-hotel-gold/20">
                   Premium
                 </span>
              </div>
              <h1 className="font-display text-5xl md:text-7xl text-hotel-cream font-light leading-none mb-4">{hotel.name}</h1>
              <p className="text-hotel-muted text-lg flex items-center gap-2">
                <MapPin className="text-hotel-gold" size={20} /> {hotel.city}, {hotel.country}
              </p>
            </div>
            
            <div className="flex items-center gap-6">
               <div className="text-right">
                  <p className="text-hotel-gold text-sm tracking-widest uppercase mb-1">Рейтинг</p>
                  <p className="text-4xl font-display text-hotel-cream leading-none flex items-center gap-2">
                    4.9 <span className="text-hotel-muted text-sm">/ 5</span>
                  </p>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-6xl mx-auto px-4 -mt-8 relative z-20">
        <div className="flex border-b border-white/10 mb-8 overflow-x-auto hide-scrollbar">
          {[
            { id: "rooms", label: "Номера" },
            { id: "about", label: "Об отеле" },
            { id: "reviews", label: "Отзывы" },
          ].map((tab) => (
             <button
               key={tab.id}
               onClick={() => setActiveTab(tab.id as any)}
               className={cn(
                 "px-6 py-4 text-sm font-medium tracking-wide uppercase whitespace-nowrap border-b-2 transition-colors",
                 activeTab === tab.id
                   ? "border-hotel-gold text-hotel-gold"
                   : "border-transparent text-hotel-muted hover:text-hotel-cream hover:border-white/20"
               )}
             >
               {tab.label}
             </button>
          ))}
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
           {activeTab === "rooms" && (
             <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {hotel.rooms.map((room) => (
                  <div key={room.id} className="bg-hotel-surface border border-white/10 rounded-3xl p-6 transition-all hover:border-hotel-gold/30 hover:shadow-2xl hover:shadow-hotel-gold/5 flex flex-col h-full group relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-32 bg-hotel-gold/5 blur-[100px] rounded-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    <div className="flex justify-between items-start mb-4 relative z-10">
                      <div>
                        <p className="text-hotel-gold text-[10px] uppercase tracking-widest mb-2">{room.category}</p>
                        <h3 className="font-display text-2xl text-hotel-cream font-light mb-1">Номер {room.roomNumber}</h3>
                      </div>
                      {room.isAvailable && (
                        <span className="shrink-0 bg-green-500/10 text-green-400 text-xs px-2 py-1 rounded border border-green-500/20">Свободен</span>
                      )}
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-hotel-muted mb-6 relative z-10">
                       <span className="flex items-center gap-1.5"><Users size={14} className="text-hotel-gold/50" /> {room.maxAdults} взрослых, {room.maxChildren} детей</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-hotel-muted mb-6">
                       <span className="flex items-center gap-2"><Coffee size={14}/> Завтрак включен</span>
                       <span className="flex items-center gap-2"><Bath size={14}/> Ванная комната</span>
                       <span className="flex items-center gap-2"><Tv size={14}/> Телевизор</span>
                       <span className="flex items-center gap-2"><Wifi size={14}/> Wi-Fi</span>
                    </div>

                    <div className="mt-auto pt-6 border-t border-white/5 flex items-center justify-between relative z-10">
                      <div>
                        <p className="text-xs uppercase tracking-widest text-hotel-muted mb-1">За ночь</p>
                        <p className="text-2xl font-display text-hotel-gold">{room.pricePerNight} {room.currency}</p>
                      </div>
                      <button
                        onClick={() => openAddToCart(room)}
                        disabled={!room.isAvailable}
                        className="px-5 py-2.5 rounded-xl bg-hotel-gold text-black font-semibold hover:bg-hotel-gold-light active:scale-[0.98] transition-all disabled:opacity-50 text-sm"
                      >
                         Добавить
                      </button>
                    </div>
                  </div>
                ))}
             </div>
           )}

           {activeTab === "about" && (
             <div className="grid md:grid-cols-3 gap-12">
               <div className="md:col-span-2 space-y-8">
                 <div>
                   <h2 className="text-3xl font-display text-hotel-cream mb-4">Описание</h2>
                   <p className="text-hotel-muted leading-relaxed whitespace-pre-line">{hotel.description || "Роскошный отель для идеального отдыха. Ощутите высокий класс обслуживания и максимальный комфорт."}</p>
                 </div>
                 
                 <div>
                   <h2 className="text-2xl font-display text-hotel-cream mb-4">Удобства</h2>
                   <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                     {amenities.map((am, i) => (
                       <div key={i} className="bg-hotel-surface border border-white/5 p-4 rounded-2xl flex flex-col items-center justify-center gap-3 text-center transition-colors hover:bg-white/5">
                         <span className="text-hotel-gold p-3 bg-hotel-gold/10 rounded-full">{am.icon}</span>
                         <span className="text-sm text-hotel-cream">{am.name}</span>
                       </div>
                     ))}
                   </div>
                 </div>
               </div>

               <div className="space-y-6">
                 <div className="bg-hotel-surface border border-white/10 rounded-3xl p-6">
                   <h3 className="font-display text-xl text-hotel-cream mb-4">Контактная информация</h3>
                   <div className="space-y-4">
                     <p className="flex items-start gap-3 text-hotel-muted text-sm">
                       <MapPin className="text-hotel-gold shrink-0" size={18} />
                       В центре города, 5 мин от достопримечательностей
                     </p>
                     <p className="flex items-start gap-3 text-hotel-muted text-sm">
                       <Navigation className="text-hotel-gold shrink-0" size={18} />
                       Ближайший аэропорт: 15 км
                     </p>
                     <p className="flex items-start gap-3 text-hotel-muted text-sm">
                       <Building className="text-hotel-gold shrink-0" size={18} />
                       Построено: 2024 г.
                     </p>
                   </div>
                 </div>
               </div>
             </div>
           )}

           {activeTab === "reviews" && (
             <div className="grid md:grid-cols-3 gap-12">
               <div className="md:col-span-1 space-y-6">
                 <div className="bg-hotel-surface border border-white/10 rounded-3xl p-6 relative overflow-hidden text-center sticky top-24">
                   <div className="absolute inset-0 bg-gradient-to-b from-hotel-gold/5 pointer-events-none" />
                   <h3 className="font-display text-6xl text-hotel-cream mb-2">4.9</h3>
                   <div className="flex justify-center gap-1 mb-2">
                     {[1,2,3,4,5].map(k => <Star key={k} className="w-5 h-5 text-hotel-gold fill-hotel-gold" />)}
                   </div>
                   <p className="text-hotel-muted text-sm pb-6 border-b border-white/5">На основе {hotelReviews.length} отзывов</p>
                   
                   {isAuthenticated && (
                     <form onSubmit={handleReview} className="mt-8 text-left space-y-4">
                       <h4 className="font-display text-lg text-hotel-cream mb-2">Оставить отзыв</h4>
                       <div>
                          <label className="text-xs uppercase tracking-widest text-hotel-muted mb-2 block">Оценка (1-5)</label>
                          <input type="number" min={1} max={5} value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })} className="w-full bg-hotel-surface-2 border border-white/10 rounded-xl px-4 py-2 text-white focus:border-hotel-gold outline-none" />
                       </div>
                       <div>
                          <label className="text-xs uppercase tracking-widest text-hotel-muted mb-2 block">Ваш комментарий</label>
                          <textarea rows={3} value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} className="w-full bg-hotel-surface-2 border border-white/10 rounded-xl px-4 py-2 text-white outline-none focus:border-hotel-gold resize-none" placeholder="Поделитесь впечатлениями..."></textarea>
                       </div>
                       <button type="submit" disabled={reviewLoading} className="w-full py-3 rounded-xl bg-hotel-gold text-black font-semibold hover:bg-hotel-gold-light active:scale-[0.98] transition-all disabled:opacity-50">
                         {reviewLoading ? "Публикация..." : "Отправить"}
                       </button>
                     </form>
                   )}
                 </div>
               </div>
               <div className="md:col-span-2 space-y-4">
                 {hotelReviews.length === 0 ? (
                   <p className="text-hotel-muted italic">Пока нет отзывов. Будьте первыми!</p>
                 ) : (
                   hotelReviews.map((r, i) => (
                     <div key={i} className="bg-hotel-surface border border-white/5 rounded-2xl p-6">
                       <div className="flex items-center justify-between mb-4">
                         <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-hotel-surface-2 border border-white/10 flex items-center justify-center text-hotel-cream font-medium">
                             {r.userId.split("-")[0].substring(0, 2).toUpperCase()}
                           </div>
                           <div>
                             <p className="text-hotel-cream text-sm font-medium">Гость</p>
                             <p className="text-hotel-muted text-xs">{new Date(r.createdAt || Date.now()).toLocaleDateString()}</p>
                           </div>
                         </div>
                         <div className="flex gap-1 bg-hotel-surface-2 px-2 py-1 rounded-lg">
                           {Array.from({ length: 5 }).map((_, j) => (
                             <Star key={j} className={cn("w-3.5 h-3.5", j < r.rating ? "text-hotel-gold fill-hotel-gold" : "text-white/20 fill-white/20")} />
                           ))}
                         </div>
                       </div>
                       <p className="text-hotel-muted text-sm leading-relaxed">{r.comment}</p>
                     </div>
                   ))
                 )}
               </div>
             </div>
           )}
        </div>
      </section>

      {/* Cart Modal */}
      {cartRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
           <div className="bg-hotel-surface border border-white/10 rounded-3xl w-full max-w-lg p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-32 bg-hotel-gold/5 blur-[80px] rounded-full pointer-events-none" />
              
              <h3 className="text-3xl font-display font-light text-hotel-cream mb-2 relative z-10">Бронирование</h3>
              <p className="text-hotel-muted text-sm mb-6 relative z-10">Номер {cartRoom.roomNumber} &bull; {cartRoom.category}</p>
              
              <form onSubmit={handleAddToCart} className="space-y-4 relative z-10">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-hotel-muted mb-2">Заезд <span className="text-hotel-gold">*</span></label>
                    <input 
                      type="date" 
                      required 
                      className="w-full bg-hotel-surface-2 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-hotel-gold transition-colors"
                      value={cartDates.checkIn}
                      onChange={(e) => setCartDates({ ...cartDates, checkIn: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-hotel-muted mb-2">Выезд <span className="text-hotel-gold">*</span></label>
                    <input 
                      type="date" 
                      required
                      className="w-full bg-hotel-surface-2 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-hotel-gold transition-colors"
                      value={cartDates.checkOut}
                      onChange={(e) => setCartDates({ ...cartDates, checkOut: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                   <label className="block text-xs uppercase tracking-widest text-hotel-muted mb-2">Гости</label>
                   <input 
                     type="number" 
                     min={1} 
                     max={cartRoom.maxAdults}
                     value={cartDates.guests}
                     onChange={(e) => setCartDates({ ...cartDates, guests: Number(e.target.value) })}
                     className="w-full bg-hotel-surface-2 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-hotel-gold transition-colors"
                   />
                </div>

                <div className="bg-hotel-surface-2 border border-white/5 rounded-xl p-4 my-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-hotel-muted">Кол-во ночей</span>
                    <span className="text-hotel-cream">{nights}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-4">
                    <span className="text-hotel-muted">Цена за ночь</span>
                    <span className="text-hotel-cream">{cartRoom.pricePerNight} {cartRoom.currency}</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-white/5">
                    <span className="text-hotel-gold tracking-widest uppercase text-xs">Итог</span>
                    <span className="text-2xl font-display text-hotel-gold">{cartRoom.pricePerNight * nights} {cartRoom.currency}</span>
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button type="button" onClick={() => setCartRoom(null)} className="px-6 py-3 rounded-xl border border-white/10 text-hotel-muted hover:bg-white/5 transition-colors">
                    Отмена
                  </button>
                  <button type="submit" className="flex-1 px-6 py-3 rounded-xl bg-hotel-gold text-black font-semibold hover:bg-hotel-gold-light active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(201,162,109,0.2)]">
                    Добавить в корзину
                  </button>
                </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
}