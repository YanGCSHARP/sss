"use client";

import { useState, FormEvent, useEffect } from "react";
import { adminPricing, adminBookings, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import type { PricingPreviewDto, BookingConfirmation } from "@/lib/types";
import { Calculator, Layers, DatabaseZap, ListTree, ArrowRight, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminPricingPage() {
  const { toast } = useToast();
  const [bookingId, setBookingId] = useState("");
  const [result, setResult] = useState<PricingPreviewDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [bookings, setBookings] = useState<BookingConfirmation[]>([]);

  useEffect(() => {
    // Quick load of bookings to let user click and autofill an ID
    adminBookings.getAll().then((bks) => setBookings(bks.slice(0, 5))).catch(() => {});
  }, []);

  async function handlePreview(e: FormEvent) {
    e.preventDefault();
    if (!bookingId.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await adminPricing.preview(bookingId);
      setResult(res);
      toast("Калькуляция успешна", "success");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка калькуляции", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleClearCache() {
    setClearing(true);
    try {
      const info = await adminPricing.clearCache();
      toast(`Кэш очищен. Удалено записей: ${info.entriesCleared}`, "success");
    } catch {
      toast("Ошибка очистки кэша", "error");
    } finally {
      setClearing(false);
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-6xl">
       <div>
          <h1 className="font-display text-4xl text-white font-light tracking-tight mb-2">
            Ценообразование & Кэширование
          </h1>
          <div className="flex items-center gap-2 text-xs mb-2">
            <span className="bg-pink-500/10 text-pink-400 border border-pink-500/20 px-2 py-0.5 rounded-md font-mono">Decorator</span>
             <span className="text-white/20">+</span>
            <span className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-md font-mono">Proxy</span>
          </div>
          <p className="text-admin-muted text-sm max-w-3xl">
             Модуль расчета цены использует паттерн Decorator для наслоения скидок, налогов и сборов. 
             Паттерн Proxy оборачивает калькулятор, кэшируя результаты для снижения нагрузки на сервер.
          </p>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
         
         <div className="lg:col-span-5 space-y-6">
            <div className="bg-admin-surface border border-white/5 p-6 rounded-2xl relative overflow-hidden group">
               <div className="absolute top-0 left-0 p-32 bg-pink-500/5 blur-[100px] rounded-full pointer-events-none group-hover:bg-pink-500/10 transition-colors duration-1000" />
               <h2 className="font-display text-2xl text-white font-light mb-6 flex items-center gap-3 relative z-10">
                  <Calculator size={22} className="text-pink-400" /> Панель калькуляции
               </h2>
               
               <form onSubmit={handlePreview} className="space-y-4 relative z-10">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Booking ID</label>
                    <input
                      required
                      value={bookingId}
                      onChange={(e) => setBookingId(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-pink-500/50 transition-colors"
                      placeholder="Введите ID или выберите ниже"
                    />
                  </div>
                  
                  <div className="flex gap-2">
                     <button
                        type="submit"
                        disabled={loading || !bookingId}
                        className="flex-1 bg-pink-500 text-white font-medium py-3 rounded-xl hover:bg-pink-400 active:scale-[0.98] transition-all disabled:opacity-50 text-sm"
                     >
                        {loading ? "Декорирование..." : "Рассчитать (Decorator)"}
                     </button>
                  </div>
               </form>

               {/* Quick select bookings */}
               {bookings.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-white/5 relative z-10">
                     <p className="text-[10px] uppercase tracking-widest text-admin-muted mb-3 flex items-center gap-2">
                        <BookOpen size={12} /> Последние бронирования
                     </p>
                     <div className="flex flex-wrap gap-2">
                        {bookings.map((b) => (
                           <button
                             key={b.bookingId}
                             onClick={() => setBookingId(b.bookingId)}
                             className="text-xs font-mono px-3 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:border-pink-500/30 hover:bg-pink-500/10 text-white transition-colors"
                           >
                             {b.bookingId.slice(0,8)}...
                           </button>
                        ))}
                     </div>
                  </div>
               )}
            </div>

            <div className="bg-admin-surface border border-white/5 p-6 rounded-2xl relative overflow-hidden group">
               <div className="absolute bottom-0 right-0 p-32 bg-cyan-500/5 blur-[100px] rounded-full pointer-events-none group-hover:bg-cyan-500/10 transition-colors duration-1000" />
               <h2 className="font-display text-xl text-white font-light mb-4 flex items-center gap-3 relative z-10">
                  <DatabaseZap size={20} className="text-cyan-400" /> Управление кэшем (Proxy)
               </h2>
               <p className="text-admin-muted text-xs mb-6 relative z-10">
                  Очистка кэша Proxy для форсирования перерасчета Decorator Pipeline при следующем запросе.
               </p>
               <button
                  type="button"
                  disabled={clearing}
                  onClick={handleClearCache}
                  className="w-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-medium py-3 rounded-xl hover:bg-cyan-500 hover:text-white active:scale-[0.98] transition-all disabled:opacity-50 text-sm relative z-10"
               >
                  {clearing ? "Очистка..." : "Очистить кэш (Clear Proxy)"}
               </button>
            </div>
         </div>

         {/* Results */}
         <div className="lg:col-span-7">
            {result ? (
               <div className="bg-admin-surface border border-white/5 p-6 sm:p-8 rounded-2xl animate-in slide-in-from-right-8 duration-500 relative">
                  <h3 className="font-display text-2xl text-white font-light mb-2">Детализация расчета</h3>
                  <div className="text-[10px] text-pink-400/80 uppercase tracking-widest font-mono mb-8">Pipeline слоев декоратора</div>
                  
                  <div className="space-y-3 mb-8 relative before:absolute before:inset-0 before:ml-[15px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-pink-500/20 before:to-pink-500/0">
                     {result.steps.map((step, idx) => (
                        <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                           {/* Marker */}
                           <div className="flex items-center justify-center w-8 h-8 rounded-full border-4 border-admin-surface bg-pink-500 text-white shrink-0 md:order-1 md:group-odd:-ml-4 md:group-even:-mr-4 z-10">
                              <Layers size={12} />
                           </div>
                           
                           {/* Card */}
                           <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-pink-500/30 transition-colors">
                              <p className="text-xs text-admin-muted font-mono tracking-widest mb-1">{step.step}</p>
                              <p className="text-white font-medium">{step.amount} {result.currency}</p>
                           </div>
                        </div>
                     ))}
                  </div>

                  <div className="bg-white/5 border border-white/10 rounded-xl p-5 mb-4">
                     <div className="flex justify-between items-center text-sm font-medium">
                        <span className="text-admin-muted uppercase tracking-widest text-[10px]">Базовая цена (с налогами)</span>
                        <span className="text-white">{result.baseWithTaxTotal} {result.currency}</span>
                     </div>
                  </div>

                  <div className="bg-gradient-to-r from-pink-500/20 to-orange-500/20 border border-pink-500/20 rounded-xl p-6 flex justify-between items-center">
                     <div>
                        <p className="text-pink-200 uppercase tracking-widest text-[10px] font-bold mb-1">Итоговая стоимость</p>
                        <p className="text-pink-100 text-xs">После применения всех Decorators</p>
                     </div>
                     <span className="font-display text-4xl text-white font-light bg-clip-text text-transparent bg-gradient-to-r from-white to-pink-200">
                        {result.fullPipelineTotal} <span className="text-xl font-normal opacity-50">{result.currency}</span>
                     </span>
                  </div>
               </div>
            ) : (
               <div className="bg-admin-surface border border-dashed border-white/10 rounded-2xl h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                     <ListTree size={32} className="text-admin-muted opacity-50" />
                  </div>
                  <h3 className="font-display text-xl text-white font-light mb-2">Ожидание расчета</h3>
                  <p className="text-admin-muted text-sm max-w-sm">
                     Введите Booking ID слева, чтобы запустить Pipeline декораторов и вычислить финальную стоимость.
                  </p>
               </div>
            )}
         </div>

       </div>
    </div>
  );
}