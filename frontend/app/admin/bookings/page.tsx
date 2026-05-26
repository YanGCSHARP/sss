"use client";

import { useState, useEffect, useMemo } from "react";
import { adminBookings, bookings as clientBookings, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import { BookingStatus } from "@/lib/types";
import type { BookingConfirmation } from "@/lib/types";
import BookingStatusBadge from "@/components/BookingStatusBadge";
import { bookingStatusLabel } from "@/lib/booking-status";
import { Copy, Undo2, LogIn, LogOut, XCircle, ArrowRight, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";

const STATE_FLOW = [
  BookingStatus.New,
  BookingStatus.PendingPayment,
  BookingStatus.Confirmed,
  BookingStatus.CheckedIn,
  BookingStatus.CheckedOut,
];

export default function AdminBookingsPage() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<BookingConfirmation[]>([]);
  const [loading, setLoading] = useState(true);
  const [prototypes, setPrototypes] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [cloneDates, setCloneDates] = useState({ newCheckIn: "", newCheckOut: "" });
  const [cloneId, setCloneId] = useState("");

  async function reload() {
    try {
      const [bks, protos] = await Promise.all([
        adminBookings.getAll(),
        adminBookings.getPrototypes(),
      ]);
      setBookings(bks);
      setPrototypes(protos);
    } catch {
      toast("Ошибка загрузки бронирований", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    reload();
  }, []);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return bookings;
    return bookings.filter((b) => String(b.status) === statusFilter);
  }, [bookings, statusFilter]);

  async function doAction(action: "checkIn" | "checkOut" | "cancel", id: string) {
    setBusy(id + action);
    try {
      if (action === "checkIn") await adminBookings.checkIn(id);
      else if (action === "checkOut") await adminBookings.checkOut(id);
      else await adminBookings.forceCancel(id);
      toast("Изменение статуса успешно (State Pattern)", "success");
      await reload();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Недопустимый переход состояния", "error");
    } finally {
      setBusy(null);
    }
  }

  async function handleUndo() {
    try {
      await adminBookings.undo();
      toast("Команда отменена (Command Undo)", "success");
      await reload();
    } catch {
      toast("Нечего отменять в истории", "error");
    }
  }

  async function handleClonePrototype() {
    if (!cloneId || !cloneDates.newCheckIn) {
      toast("Укажите ID прототипа и новые даты", "error");
      return;
    }
    setBusy("clone");
    try {
      await clientBookings.repeat(cloneId, cloneDates);
      toast("Успешно клонировано из реестра прототипов", "success");
      await reload();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка клонирования (Prototype)", "error");
    } finally {
      setBusy(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-1/4 bg-white/5 rounded-xl" />
        <div className="h-40 bg-white/5 rounded-2xl" />
        <div className="h-40 bg-white/5 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-white font-light tracking-tight mb-2">
            Бронирования
          </h1>
          <div className="flex items-center gap-2 text-xs">
            <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-md font-mono">State</span>
            <span className="bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-2 py-0.5 rounded-md font-mono">Command</span>
          </div>
        </div>
        <button 
          onClick={handleUndo} 
          className="flex items-center gap-2 bg-admin-surface border border-white/10 hover:bg-white/5 px-4 py-2 rounded-xl text-sm transition-colors active:scale-95 text-white"
        >
          <Undo2 size={16} /> Undo Command
        </button>
      </div>

      {/* State Machine Visualizer */}
      <div className="bg-admin-surface border border-white/5 p-6 rounded-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-32 bg-admin-teal/5 blur-[100px] rounded-full pointer-events-none group-hover:bg-admin-teal/10 transition-colors duration-1000" />
        <h2 className="font-display text-2xl text-white font-light mb-6 relative z-10">Машина состояний (State)</h2>
        
        <div className="flex flex-wrap items-center gap-2 text-sm relative z-10">
          {STATE_FLOW.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-gray-300 shadow-sm flex items-center gap-2">
                 <div className={cn("w-2 h-2 rounded-full", String(s) === statusFilter || statusFilter === "all" ? "bg-admin-teal" : "bg-white/20")} />
                 {bookingStatusLabel(s)}
              </div>
              {i < STATE_FLOW.length - 1 && <ArrowRight size={14} className="text-white/20 mx-1" />}
            </div>
          ))}
          <div className="flex items-center gap-2 ml-4">
             <div className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 shadow-sm flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-red-400" />
                 Cancelled
             </div>
          </div>
        </div>
      </div>

      {/* Prototype Registry block */}
      <div className="bg-admin-surface border border-white/5 p-6 rounded-2xl relative overflow-hidden group">
        <div className="absolute bottom-0 right-0 p-32 bg-purple-500/5 blur-[100px] rounded-full pointer-events-none group-hover:bg-purple-500/10 transition-colors duration-1000" />
        
        <div className="flex items-center gap-3 mb-6 relative z-10">
          <h2 className="font-display text-2xl text-white font-light">Реестр прототипов</h2>
          <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-md text-xs font-mono">Prototype</span>
        </div>

        <div className="relative z-10 flex flex-wrap gap-2 mb-6">
          {prototypes.length > 0 ? prototypes.map((p) => (
            <button
              key={p}
              onClick={() => setCloneId(p)}
              className={cn(
                "text-xs font-mono px-3 py-1.5 rounded-lg transition-colors border",
                cloneId === p 
                  ? "bg-purple-500/20 text-purple-200 border-purple-500/30" 
                  : "bg-white/5 text-gray-400 border-white/5 hover:border-white/20"
              )}
            >
              {p.slice(0, 14)}...
            </button>
          )) : (
            <p className="text-admin-muted text-sm italic">В реестре пока нет объектов для клонирования.</p>
          )}
        </div>

        <div className="flex items-end gap-3 flex-wrap relative z-10">
           <div>
             <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">ID прототипа</label>
             <input
               className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm w-64 text-white focus:outline-none focus:border-purple-500/50"
               placeholder="Выбрать из реестра ➔"
               value={cloneId}
               onChange={(e) => setCloneId(e.target.value)}
             />
           </div>
           <div>
             <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Новый Check-In</label>
             <input
               type="date"
               className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/50 [&::-webkit-calendar-picker-indicator]:invert-[0.6]"
               value={cloneDates.newCheckIn}
               onChange={(e) => setCloneDates((p) => ({ ...p, newCheckIn: e.target.value }))}
             />
           </div>
           <div>
             <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Новый Check-Out</label>
             <input
               type="date"
               className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/50 [&::-webkit-calendar-picker-indicator]:invert-[0.6]"
               value={cloneDates.newCheckOut}
               onChange={(e) => setCloneDates((p) => ({ ...p, newCheckOut: e.target.value }))}
             />
           </div>
           <button 
             disabled={busy === "clone"}
             onClick={handleClonePrototype}
             className="bg-purple-500 text-white font-medium px-6 py-2.5 rounded-xl hover:bg-purple-400 active:scale-95 transition-all text-sm flex items-center gap-2 disabled:opacity-50"
           >
             <Copy size={16} /> {busy === "clone" ? "Процесс..." : "Клонировать"}
           </button>
        </div>
      </div>

      {/* Main List */}
      <div>
        <div className="flex items-center justify-between mb-4 mt-8">
           <h3 className="font-display text-2xl text-white font-light">Список бронирований</h3>
           <select
             value={statusFilter}
             onChange={(e) => setStatusFilter(e.target.value)}
             className="bg-admin-surface border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-white/30"
           >
             <option value="all">Все состояния</option>
             {STATE_FLOW.map((s) => (
               <option key={s} value={String(s)}>{bookingStatusLabel(s)}</option>
             ))}
             <option value={String(BookingStatus.Cancelled)}>Cancelled</option>
           </select>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
             <div className="border border-dashed border-white/10 rounded-2xl p-12 text-center text-admin-muted flex flex-col items-center">
               <CalendarDays size={32} className="opacity-20 mb-3" />
               <p>Список бронирований пуст</p>
             </div>
          ) : (
            filtered.map((b) => (
              <div
                key={b.bookingId}
                className="bg-admin-surface border border-white/5 hover:border-white/10 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <BookingStatusBadge status={b.status} />
                    <span className="text-[10px] text-admin-muted font-mono truncate uppercase tracking-widest">
                      ID: {b.bookingId}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-white">
                    <span>{new Date(b.checkIn).toLocaleDateString("ru-RU")} — {new Date(b.checkOut).toLocaleDateString("ru-RU")}</span>
                    <span className="text-white/20">•</span>
                    <span className="font-medium text-admin-teal">{b.totalPrice} {b.currency}</span>
                  </div>
                </div>
                
                {/* State Machine triggers */}
                <div className="flex items-center gap-2 shrink-0">
                  {b.status === BookingStatus.Confirmed && (
                    <button
                      disabled={busy === b.bookingId + "checkIn"}
                      onClick={() => doAction("checkIn", b.bookingId)}
                      className="bg-teal-500/10 text-teal-400 hover:bg-teal-500 hover:text-white border border-teal-500/20 px-4 py-2 rounded-lg text-sm transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      <LogIn size={16} /> Check-In
                    </button>
                  )}
                  {b.status === BookingStatus.CheckedIn && (
                    <button
                      disabled={busy === b.bookingId + "checkOut"}
                      onClick={() => doAction("checkOut", b.bookingId)}
                      className="bg-amber-500/10 text-amber-400 hover:bg-amber-500 hover:text-white border border-amber-500/20 px-4 py-2 rounded-lg text-sm transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      <LogOut size={16} /> Check-Out
                    </button>
                  )}
                  {[BookingStatus.Confirmed, BookingStatus.PendingPayment, BookingStatus.New].includes(b.status) && (
                    <button
                      disabled={busy === b.bookingId + "cancel"}
                      onClick={() => doAction("cancel", b.bookingId)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10 px-3 py-2 rounded-lg text-sm transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      <XCircle size={16} /> Отмена
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}