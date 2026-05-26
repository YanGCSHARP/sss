"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/Toast";
import { bookings, ApiError } from "@/lib/api";
import { PaymentMethod } from "@/lib/types";
import { ShoppingBag, Trash2, Calendar, Users, CreditCard, ChevronRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

type PaymentOption = "Cash" | "Card" | "Online";

const PAYMENT_MAP: Record<PaymentOption, PaymentMethod> = {
  Cash: PaymentMethod.Cash,
  Card: PaymentMethod.CreditCard,
  Online: PaymentMethod.BankTransfer,
};

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const { items, totalPrice, removeItem, clear, toBookingRequest } = useCart();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [paymentType, setPaymentType] = useState<PaymentOption>("Card");

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center pt-24 px-4 bg-hotel-bg">
        <div className="w-full max-w-md bg-hotel-surface border border-white/10 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-hotel-gold/5 blur-[80px] rounded-full pointer-events-none" />
          <h2 className="mb-2 text-2xl font-display font-light text-hotel-cream relative z-10">Вход для бронирования</h2>
          <p className="mb-8 text-hotel-muted text-sm relative z-10">
            Войдите в аккаунт, чтобы просмотреть корзину и завершить оформление.
          </p>
          <Link href="/auth" className="block w-full py-4 text-center rounded-xl bg-hotel-gold text-black font-semibold hover:bg-hotel-gold-light active:scale-[0.98] transition-all relative z-10">
            Войти
          </Link>
        </div>
      </div>
    );
  }

  async function handleCheckout() {
    if (!user) return;
    if (items.length === 0) return;

    setLoading(true);

    try {
      const pm = PAYMENT_MAP[paymentType];
      const reqs = toBookingRequest(user.id, pm);

      // В реальном проекте отправляем все запросы
      await Promise.all(reqs.map((r) => bookings.create(r)));
      
      toast("Бронирование успешно подтверждено!", "success");
      clear();
      router.push("/bookings");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка при оформлении", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6 lg:px-8 bg-hotel-bg selection:bg-hotel-gold/30">
      <div className="max-w-6xl mx-auto">
        <h1 className="mb-8 font-display text-4xl sm:text-5xl text-hotel-cream font-light tracking-tight">Ваша корзина</h1>

        {items.length === 0 ? (
          <div className="bg-hotel-surface border border-white/5 rounded-3xl text-center py-24 px-4 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-hotel-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
            <ShoppingBag className="mx-auto mb-6 h-16 w-16 text-hotel-gold/30" />
            <h2 className="mb-3 text-2xl font-display font-light text-hotel-cream relative z-10">Корзина пуста</h2>
            <p className="mb-8 text-hotel-muted relative z-10 max-w-sm mx-auto">
              Начните с просмотра наших эксклюзивных отелей и добавьте понравившиеся номера.
            </p>
            <Link href="/hotels" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-hotel-gold text-black font-semibold hover:bg-hotel-gold-light active:scale-[0.98] transition-all relative z-10">
              Выбрать отель <ChevronRight size={18} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3 items-start">
            {/* Cart Items */}
            <div className="space-y-4 lg:col-span-2">
              <div className="flex justify-between items-center mb-6 pl-2">
                 <span className="text-hotel-muted text-sm">{items.length} {items.length === 1 ? 'номер' : 'номеров'}</span>
                 <button onClick={clear} className="text-sm text-red-400 hover:text-red-300 transition-colors">Очистить всё</button>
              </div>

              {items.map((item) => (
                <div key={item.id} className="bg-hotel-surface border border-white/10 rounded-2xl p-5 sm:p-6 transition-all hover:border-hotel-gold/30 relative group">
                  <div className="flex flex-col sm:flex-row gap-6">
                    <div className="w-full sm:w-32 h-32 bg-hotel-surface-2 rounded-xl flex items-center justify-center shrink-0 border border-white/5 text-4xl overflow-hidden relative">
                      <div className="absolute inset-0 bg-gradient-to-tr from-black/40 to-transparent" />
                      🏨
                    </div>
                    
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <p className="text-hotel-gold text-[10px] uppercase tracking-widest mb-1.5">{item.category}</p>
                          <h3 className="font-display text-2xl text-hotel-cream font-light mb-1 leading-none">{item.hotelName}</h3>
                          <p className="text-sm text-hotel-muted hidden sm:block">Номер {item.roomNumber}</p>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="p-2 text-hotel-muted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors shrink-0"
                          title="Удалить"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm text-hotel-cream/80">
                        <span className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-hotel-gold/70" />
                          <span className="font-medium">{new Date(item.checkIn).toLocaleDateString("ru-RU")}</span> — <span className="font-medium">{new Date(item.checkOut).toLocaleDateString("ru-RU")}</span>
                        </span>
                        <span className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-hotel-gold/70" />
                          {item.numberOfGuests} {item.numberOfGuests !== 1 ? "гостей" : "гость"}
                        </span>
                      </div>
                    </div>
                    
                    <div className="sm:text-right shrink-0 flex flex-col justify-end pt-4 sm:pt-0 border-t sm:border-t-0 border-white/10">
                      <p className="text-2xl font-display text-hotel-gold tabular-nums -tracking-wide">{item.estimatedTotal} {item.currency}</p>
                      <p className="text-xs text-hotel-muted mt-1">
                        {item.pricePerNight} {item.currency} / ночь
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:sticky lg:top-32">
              <div className="bg-hotel-surface-2/80 backdrop-blur-xl border border-hotel-gold/20 rounded-3xl p-6 sm:p-8">
                <h2 className="font-display text-2xl text-hotel-cream font-light mb-6 border-b border-white/10 pb-4">Детали заказа</h2>
                
                <div className="space-y-4 mb-6">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm items-start gap-4">
                      <span className="text-hotel-muted line-clamp-2">
                        {item.hotelName} <span className="opacity-50">({item.nights} н.)</span>
                      </span>
                      <span className="text-hotel-cream shrink-0 tabular-nums">{item.estimatedTotal} {item.currency}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-white/10 py-6 mb-6">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-hotel-muted text-sm uppercase tracking-widest">К оплате (Estimated)</span>
                    <span className="font-display text-4xl text-hotel-gold font-light tabular-nums leading-none">${totalPrice}</span>
                  </div>
                  <p className="text-xs text-hotel-muted text-right">Включая налоги и сборы</p>
                </div>

                <div className="mb-8">
                  <label className="block text-xs uppercase tracking-widest text-hotel-muted mb-3">Способ оплаты</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["Card", "Online", "Cash"] as const).map((method) => (
                      <button
                        key={method}
                        onClick={() => setPaymentType(method)}
                        className={cn(
                          "py-3 px-2 rounded-xl text-xs font-medium transition-all border flex flex-col items-center gap-2",
                          paymentType === method
                            ? "bg-hotel-gold/10 border-hotel-gold text-hotel-gold"
                            : "bg-hotel-surface border-white/5 text-hotel-muted hover:border-white/20 hover:text-white"
                        )}
                      >
                         <CreditCard size={18} className={paymentType === method ? "text-hotel-gold" : "opacity-50"} />
                         {method === "Card" ? "Карта" : method === "Online" ? "Перевод" : "Наличные"}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-hotel-gold text-black font-semibold text-sm hover:bg-hotel-gold-light active:scale-[0.98] transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(201,162,109,0.2)]"
                >
                  {loading ? (
                     "Обработка..."
                  ) : (
                     <><CheckCircle2 size={18} /> Подтвердить бронирование</>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}