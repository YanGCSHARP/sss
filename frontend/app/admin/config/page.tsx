"use client";

import { useState, useEffect } from "react";
import { adminConfig } from "@/lib/api";
import { useToast } from "@/components/Toast";
import type { HotelConfigDto, UpdateConfigRequest } from "@/lib/types";
import { Settings, Save, Network, RefreshCw, Hash, DollarSign, Clock, Percent, Users, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

const CURRENCIES = ["USD", "EUR", "MDL", "GBP"];

export default function AdminConfigPage() {
  const { toast } = useToast();
  const [config, setConfig] = useState<HotelConfigDto | null>(null);
  const [form, setForm] = useState<UpdateConfigRequest>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminConfig
      .get()
      .then((c) => {
        setConfig(c);
        setForm({
          hotelChainName: c.hotelChainName,
          defaultCurrency: c.defaultCurrency,
          taxRate: c.taxRate,
          timeZoneId: c.timeZoneId,
          maxBookingDays: c.maxBookingDays,
          maxGuestsPerRoom: c.maxGuestsPerRoom,
        });
      })
      .catch(() => toast("Ошибка загрузки конфигурации", "error"))
      .finally(() => setLoading(false));
  }, [toast]);

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await adminConfig.update(form);
      setConfig(updated);
      toast("Конфигурация (Singleton) успешно обновлена", "success");
    } catch {
      toast("Ошибка сохранения конфигурации", "error");
    } finally {
      setSaving(false);
    }
  }

  function set<K extends keyof UpdateConfigRequest>(k: K, v: UpdateConfigRequest[K]) {
    setForm((prev) => ({ ...prev, [k]: v }));
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-1/4 bg-white/5 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="h-96 bg-white/5 rounded-2xl" />
           <div className="h-64 bg-white/5 rounded-2xl" />
        </div>
      </div>
    );
  }

  const taxPercent = form.taxRate != null ? (form.taxRate * 100).toFixed(0) : "";

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24">
       <div>
          <h1 className="font-display text-4xl text-white font-light tracking-tight mb-2">
            Глобальная конфигурация
          </h1>
          <div className="flex items-center gap-2 text-xs mb-2">
            <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded-md font-mono">Singleton Pattern</span>
          </div>
          <p className="text-admin-muted text-sm max-w-2xl">
            Один объект <code className="bg-white/10 px-1 py-0.5 rounded font-mono text-[10px] text-white">HotelConfigurationManager</code> хранит taxRate, валюту и системные лимиты для всей сети отелей.
          </p>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Main Edit Form */}
          <div className="md:col-span-7 space-y-6">
             <div className="bg-admin-surface border border-white/5 p-6 sm:p-8 rounded-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-32 bg-orange-500/5 blur-[100px] rounded-full pointer-events-none group-hover:bg-orange-500/10 transition-colors duration-1000" />
               
               <h2 className="font-display text-2xl text-white font-light mb-6 flex items-center gap-3 relative z-10">
                  <Settings size={22} className="text-orange-400" /> Системные параметры
               </h2>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 relative z-10">
                  <div className="sm:col-span-2">
                     <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5 flex items-center gap-1.5">
                        <Network size={14} className="text-white/40" /> Название сети отелей
                     </label>
                     <input
                       className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500/50"
                       value={form.hotelChainName ?? ""}
                       onChange={(e) => set("hotelChainName", e.target.value)}
                     />
                  </div>

                  <div>
                     <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5 flex items-center gap-1.5">
                        <DollarSign size={14} className="text-white/40" /> Валюта системы (Currency)
                     </label>
                     <select
                       className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500/50 [&>option]:bg-gray-800"
                       value={form.defaultCurrency ?? "USD"}
                       onChange={(e) => set("defaultCurrency", e.target.value)}
                     >
                       {CURRENCIES.map((c) => (
                         <option key={c} value={c}>{c}</option>
                       ))}
                     </select>
                  </div>

                  <div>
                     <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5 flex items-center gap-1.5">
                        <Percent size={14} className="text-white/40" /> Налог, Tax Rate (%)
                     </label>
                     <input
                       className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500/50"
                       type="number" min={0} max={100}
                       value={taxPercent}
                       onChange={(e) => set("taxRate", parseFloat(e.target.value) / 100)}
                       placeholder="18"
                     />
                  </div>

                  <div>
                     <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5 flex items-center gap-1.5">
                        <Clock size={14} className="text-white/40" /> Часовой пояс (TimeZone ID)
                     </label>
                     <input
                       className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500/50"
                       value={form.timeZoneId ?? ""}
                       onChange={(e) => set("timeZoneId", e.target.value)}
                       placeholder="Europe/Chisinau"
                     />
                  </div>

                  <div>
                     <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5 flex items-center gap-1.5">
                        <Calendar size={14} className="text-white/40" /> Макс. дней бронирования
                     </label>
                     <input
                       className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500/50"
                       type="number"
                       value={form.maxBookingDays ?? ""}
                       onChange={(e) => set("maxBookingDays", parseInt(e.target.value, 10))}
                     />
                  </div>

                  <div className="sm:col-span-2">
                     <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5 flex items-center gap-1.5">
                        <Users size={14} className="text-white/40" /> Глобальный лимит (макс. гостей в номере)
                     </label>
                     <input
                       className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-orange-500/50"
                       type="number"
                       value={form.maxGuestsPerRoom ?? ""}
                       onChange={(e) => set("maxGuestsPerRoom", parseInt(e.target.value, 10))}
                     />
                  </div>
               </div>

               <div className="mt-8 pt-6 border-t border-white/5 relative z-10">
                  <button 
                    onClick={handleSave} 
                    disabled={saving}
                    className="w-full sm:w-auto bg-orange-500 text-white font-medium px-6 py-3 rounded-xl hover:bg-orange-400 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
                  >
                    <Save size={18} /> {saving ? "Сохранение..." : "Сохранить конфигурацию"}
                  </button>
               </div>
             </div>
          </div>

          {/* Current Singleton State visualization */}
          <div className="md:col-span-5">
             <div className="bg-admin-surface border border-white/5 p-6 rounded-2xl sticky top-8">
               <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
                  <h3 className="font-display text-xl text-white font-light flex items-center gap-2">
                     <Hash size={18} className="text-orange-400" /> Текущее состояние
                  </h3>
                  <div className="animate-spin-slow repeat-infinite duration-[10000ms]">
                     <RefreshCw size={14} className="text-white/20" />
                  </div>
               </div>
               
               {config ? (
                 <div className="space-y-4 text-sm font-mono">
                   {Object.entries(config).map(([k, v]) => (
                     <div key={k} className="flex flex-col gap-1 bg-white/[0.02] p-3 rounded-lg border border-white/5">
                        <span className="text-[10px] text-orange-400/80 uppercase tracking-widest font-sans">{k}</span>
                        <span className="text-white break-words">{String(v)}</span>
                     </div>
                   ))}
                   <div className="pt-4 flex items-center gap-2 text-xs text-admin-muted">
                      <div className="w-2 h-2 rounded-full bg-orange-500/80 animate-pulse" />
                      Синхронизировано (Instance)
                   </div>
                 </div>
               ) : (
                 <div className="flex items-center justify-center py-12 text-sm text-admin-muted">
                   Загрузка состояния...
                 </div>
               )}
             </div>
          </div>
       </div>
    </div>
  );
}