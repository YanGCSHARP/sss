"use client";

import { useEffect, useState, FormEvent, Fragment } from "react";
import Link from "next/link";
import { Dialog, Transition } from "@headlessui/react";
import { bookings as bookingsApi, ApiError } from "@/lib/api";
import type { BookingConfirmation, ModifyDatesRequest } from "@/lib/types";
import { BookingStatus } from "@/lib/types";
import { useToast } from "@/components/Toast";
import BookingStatusBadge from "@/components/BookingStatusBadge";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Calendar, MapPin, Search, Edit2, RotateCcw, XCircle, ChevronRight, Hash, Clock, Users } from "lucide-react";
import { cn } from "@/lib/utils";

function BookingsContent() {
  const { toast } = useToast();
  const [myBookings, setMyBookings] = useState<BookingConfirmation[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [modifyBooking, setModifyBooking] = useState<BookingConfirmation | null>(null);
  const [modifyDates, setModifyDates] = useState<ModifyDatesRequest>({ newCheckIn: "", newCheckOut: "" });
  const [modifyLoading, setModifyLoading] = useState(false);

  const [repeatBooking, setRepeatBooking] = useState<BookingConfirmation | null>(null);
  const [repeatDates, setRepeatDates] = useState({ newCheckIn: "", newCheckOut: "" });
  const [repeatLoading, setRepeatLoading] = useState(false);

  useEffect(() => {
    loadBookings();
  }, []);

  async function loadBookings() {
    setLoading(true);
    try {
      setMyBookings(await bookingsApi.getMy());
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка загрузки", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(id: string) {
    if (!confirm("Вы уверены, что хотите отменить это бронирование?")) return;
    try {
      await bookingsApi.cancel(id);
      toast("Бронирование успешно отменено", "success");
      loadBookings();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка при отмене", "error");
    }
  }

  async function handleModifySubmit(e: FormEvent) {
    e.preventDefault();
    if (!modifyBooking) return;
    setModifyLoading(true);
    try {
      await bookingsApi.modifyDates(modifyBooking.id, modifyDates);
      toast("Даты успешно изменены", "success");
      setModifyBooking(null);
      loadBookings();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка при изменении дат", "error");
    } finally {
      setModifyLoading(false);
    }
  }

  async function handleRepeatSubmit(e: FormEvent) {
    e.preventDefault();
    if (!repeatBooking) return;
    setRepeatLoading(true);
    try {
      await bookingsApi.create({
        hotelId: repeatBooking.hotelId,
        roomId: repeatBooking.roomId,
        checkInDate: repeatDates.newCheckIn,
        checkOutDate: repeatDates.newCheckOut,
        numberOfGuests: repeatBooking.numberOfGuests,
        paymentMethod: repeatBooking.paymentMethod,
        extras: repeatBooking.extras || [],
        discountCode: repeatBooking.discountCode,
      });
      toast("Бронирование успешно повторено", "success");
      setRepeatBooking(null);
      loadBookings();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка при повторе бронирования", "error");
    } finally {
      setRepeatLoading(false);
    }
  }

  const activeBookings = myBookings.filter((b) => 
    b.status === BookingStatus.Pending || 
    b.status === BookingStatus.Confirmed || 
    b.status === BookingStatus.CheckedIn
  );
  
  const pastBookings = myBookings.filter((b) => 
    b.status === BookingStatus.CheckedOut || 
    b.status === BookingStatus.Cancelled ||
    b.status === BookingStatus.NoShow
  );

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6 lg:px-8 bg-hotel-bg">
      <div className="max-w-6xl mx-auto">
        <h1 className="mb-10 font-display text-4xl sm:text-5xl text-hotel-cream font-light tracking-tight">Мои бронирования</h1>

        {loading ? (
          <div className="space-y-6">
            {[1, 2].map((i) => (
              <div key={i} className="animate-pulse bg-hotel-surface h-48 rounded-3xl border border-white/5" />
            ))}
          </div>
        ) : myBookings.length === 0 ? (
          <div className="bg-hotel-surface border border-white/5 rounded-3xl text-center py-24 px-4 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-hotel-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            <Search className="mx-auto mb-6 h-16 w-16 text-hotel-gold/30" />
            <h2 className="mb-3 text-2xl font-display font-light text-hotel-cream relative z-10">Нет бронирований</h2>
            <p className="mb-8 text-hotel-muted relative z-10 max-w-sm mx-auto">
              У вас пока нет активных бронирований. Самое время это исправить!
            </p>
            <Link href="/hotels" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-hotel-gold text-black font-semibold hover:bg-hotel-gold-light active:scale-[0.98] transition-all relative z-10">
              Выбрать отель <ChevronRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="space-y-16">
            {activeBookings.length > 0 && (
              <section>
                <h2 className="text-xl font-display text-hotel-cream mb-6 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-hotel-surface flex items-center justify-center text-hotel-gold"><Clock size={16} /></span>
                  Активные
                </h2>
                <div className="space-y-6">
                  {activeBookings.map((b) => (
                    <BookingCard key={b.id} booking={b} onCancel={handleCancel} onModify={setModifyBooking} />
                  ))}
                </div>
              </section>
            )}

            {pastBookings.length > 0 && (
              <section>
                <h2 className="text-xl font-display text-hotel-cream mb-6 flex items-center gap-3 opacity-60">
                  <span className="w-8 h-8 rounded-full bg-hotel-surface flex items-center justify-center text-white"><RotateCcw size={16} /></span>
                  История
                </h2>
                <div className="space-y-6 opacity-80 mix-blend-luminosity hover:mix-blend-normal transition-all duration-500">
                  {pastBookings.map((b) => (
                    <BookingCard key={b.id} booking={b} onRepeat={setRepeatBooking} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Modal: Modify Dates */}
        {modifyBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
             <div className="bg-hotel-surface border border-white/10 rounded-2xl w-full max-w-md p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-32 bg-hotel-gold/5 blur-[80px] rounded-full pointer-events-none" />
                <h3 className="text-2xl font-display font-light text-hotel-cream mb-6 relative z-10">Изменить даты</h3>
                <form onSubmit={handleModifySubmit} className="space-y-4 relative z-10">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-hotel-muted mb-2">Новый заезд</label>
                    <input 
                      type="date" 
                      required 
                      className="w-full bg-hotel-surface-2 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-hotel-gold transition-colors"
                      value={modifyDates.newCheckIn || (modifyBooking.checkInDate ? modifyBooking.checkInDate.toString().split("T")[0] : "")}
                      onChange={(e) => setModifyDates({ ...modifyDates, newCheckIn: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-hotel-muted mb-2">Новый выезд</label>
                    <input 
                      type="date" 
                      required
                      className="w-full bg-hotel-surface-2 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-hotel-gold transition-colors"
                      value={modifyDates.newCheckOut || (modifyBooking.checkOutDate ? modifyBooking.checkOutDate.toString().split("T")[0] : "")}
                      onChange={(e) => setModifyDates({ ...modifyDates, newCheckOut: e.target.value })}
                    />
                  </div>
                  <div className="flex justify-end gap-3 pt-4">
                    <button type="button" onClick={() => setModifyBooking(null)} className="px-5 py-2.5 rounded-xl border border-white/10 text-hotel-muted hover:bg-white/5 transition-colors">
                      Отмена
                    </button>
                    <button type="submit" disabled={modifyLoading} className="px-5 py-2.5 rounded-xl bg-hotel-gold text-black font-semibold hover:bg-hotel-gold-light active:scale-[0.98] transition-all disabled:opacity-50">
                      Сохранить
                    </button>
                  </div>
                </form>
             </div>
          </div>
        )}

        {/* Modal: Repeat Booking */}
        {repeatBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
             <div className="bg-hotel-surface border border-white/10 rounded-2xl w-full max-w-md p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-32 bg-hotel-gold/5 blur-[80px] rounded-full pointer-events-none" />
                <h3 className="text-2xl font-display font-light text-hotel-cream mb-6 relative z-10">Повторить бронирование</h3>
                <form onSubmit={handleRepeatSubmit} className="space-y-4 relative z-10">
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-hotel-muted mb-2">Новый заезд</label>
                    <input 
                      type="date" 
                      required 
                      className="w-full bg-hotel-surface-2 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-hotel-gold transition-colors"
                      value={repeatDates.newCheckIn}
                      onChange={(e) => setRepeatDates({ ...repeatDates, newCheckIn: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-widest text-hotel-muted mb-2">Новый выезд</label>
                    <input 
                      type="date" 
                      required
                      className="w-full bg-hotel-surface-2 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-hotel-gold transition-colors"
                      value={repeatDates.newCheckOut}
                      onChange={(e) => setRepeatDates({ ...repeatDates, newCheckOut: e.target.value })}
                    />
                  </div>
                  <div className="flex justify-end gap-3 pt-4">
                    <button type="button" onClick={() => setRepeatBooking(null)} className="px-5 py-2.5 rounded-xl border border-white/10 text-hotel-muted hover:bg-white/5 transition-colors">
                      Отмена
                    </button>
                    <button type="submit" disabled={repeatLoading} className="px-5 py-2.5 rounded-xl bg-hotel-gold text-black font-semibold hover:bg-hotel-gold-light active:scale-[0.98] transition-all disabled:opacity-50">
                      Бронировать снова
                    </button>
                  </div>
                </form>
             </div>
          </div>
        )}

      </div>
    </div>
  );
}

// Subcomponent: BookingCard
function BookingCard({ 
  booking, 
  onCancel, 
  onModify, 
  onRepeat 
}: { 
  booking: BookingConfirmation; 
  onCancel?: (id: string) => void;
  onModify?: (b: BookingConfirmation) => void;
  onRepeat?: (b: BookingConfirmation) => void;
}) {
  const isPast = booking.status === BookingStatus.CheckedOut || booking.status === BookingStatus.Cancelled || booking.status === BookingStatus.NoShow;

  return (
    <div className="bg-hotel-surface border border-white/10 rounded-3xl p-6 sm:p-8 transition-all hover:border-hotel-gold/30">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex gap-6 items-start">
          <div className="hidden sm:flex w-24 h-24 bg-hotel-surface-2 rounded-2xl items-center justify-center border border-white/5 text-3xl shrink-0">
            {isPast ? "🕰️" : "🏨"}
          </div>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <BookingStatusBadge status={booking.status} />
              <span className="text-xs text-hotel-muted flex items-center gap-1 font-mono uppercase tracking-widest"><Hash size={12}/>{booking.id.split("-")[0]}</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl text-hotel-cream font-light mb-1">Отель {booking.hotelId.split("-")[0]}...</h3>
            <div className="flex flex-wrap items-center gap-4 text-sm text-hotel-muted mt-4">
              <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-hotel-gold/60"/> {new Date(booking.checkInDate).toLocaleDateString()} — {new Date(booking.checkOutDate).toLocaleDateString()}</span>
              <span className="flex items-center gap-2"><Users className="w-4 h-4 text-hotel-gold/60"/> {booking.numberOfGuests} чел.</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col sm:items-end justify-between border-t border-white/5 lg:border-none pt-6 lg:pt-0">
          <div className="text-left sm:text-right mb-4">
             <p className="text-xs uppercase tracking-widest text-hotel-muted mb-1">Итоговая стоимость</p>
             <p className="text-3xl font-display text-hotel-gold tabular-nums">${booking.totalPrice}</p>
          </div>

          <div className="flex flex-wrap gap-2">
             <Link href={`/hotels/${booking.hotelId}`} className="px-4 py-2 text-xs rounded-lg border border-white/10 bg-hotel-surface text-hotel-cream hover:border-hotel-gold hover:text-hotel-gold transition-colors">
               К отелю
             </Link>
             
             {onModify && booking.status !== BookingStatus.Cancelled && booking.status !== BookingStatus.CheckedOut && (
               <button onClick={() => onModify(booking)} className="flex items-center gap-1.5 px-4 py-2 text-xs rounded-lg border border-white/10 bg-hotel-surface text-hotel-cream hover:bg-white/5 transition-colors">
                 <Edit2 size={14}/> Изменить
               </button>
             )}

             {onCancel && (booking.status === BookingStatus.Pending || booking.status === BookingStatus.Confirmed) && (
               <button onClick={() => onCancel(booking.id)} className="flex items-center gap-1.5 px-4 py-2 text-xs rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-colors">
                 <XCircle size={14}/> Отменить
               </button>
             )}

             {onRepeat && isPast && (
               <button onClick={() => onRepeat(booking)} className="flex items-center gap-1.5 px-4 py-2 text-xs rounded-lg bg-hotel-gold text-black font-medium hover:bg-hotel-gold-light transition-colors">
                 <RotateCcw size={14}/> Повторить
               </button>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingsPage() {
  return (
    <ProtectedRoute>
      <BookingsContent />
    </ProtectedRoute>
  );
}