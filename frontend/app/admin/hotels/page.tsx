"use client";

import { useEffect, useState, FormEvent } from "react";
import { useToast } from "@/components/Toast";
import { adminHotels, ApiError } from "@/lib/api";
import type { AdminHotel, CreateAdminHotelRequest } from "@/lib/api";
import { Skeleton } from "@/components/Skeleton";
import { Building2, Plus, Star, MapPin, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

const STAR_OPTIONS = [1, 2, 3, 4, 5];

export default function AdminHotelsPage() {
  const { toast } = useToast();
  const [hotelList, setHotelList] = useState<AdminHotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<CreateAdminHotelRequest>({
    name: "", city: "", country: "", address: "", description: "", starRating: 3,
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      setHotelList(await adminHotels.getAll());
    } catch {
      toast("Ошибка загрузки отелей", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.city.trim() || !form.country.trim()) {
      toast("Заполните обязательные поля: Название, Город, Страна", "error");
      return;
    }
    setSaving(true);
    try {
      const created = await adminHotels.create({
        ...form,
        address: form.address || form.city,
      });
      setHotelList((prev) => [created, ...prev]);
      setForm({ name: "", city: "", country: "", address: "", description: "", starRating: 3 });
      setShowModal(false);
      toast("Отель успешно создан", "success");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка при создании отеля", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Вы уверены, что хотите удалить этот отель?")) return;
    setDeleting(id);
    try {
      await adminHotels.delete(id);
      setHotelList((prev) => prev.filter((h) => h.hotelId !== id));
      toast("Отель удален", "success");
    } catch {
      toast("Не удалось удалить отель", "error");
    } finally {
      setDeleting(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-1/4 bg-white/5 rounded-xl" />
        <div className="h-64 bg-white/5 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-white font-light tracking-tight mb-2">
            Отели
          </h1>
          <div className="flex items-center gap-2 text-xs">
            <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-md font-mono">CRUD</span>
          </div>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 bg-admin-teal text-black font-medium px-4 py-2.5 rounded-xl hover:bg-teal-400 transition-colors active:scale-95 text-sm"
        >
          <Plus size={18} /> Создать отель
        </button>
      </div>

      <div className="bg-admin-surface border border-white/5 rounded-2xl overflow-hidden hidden sm:block">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-admin-muted bg-white/[0.02]">
              <th className="font-medium p-4 pl-6">Название / Описание</th>
              <th className="font-medium p-4">Расположение</th>
              <th className="font-medium p-4">Рейтинг</th>
              <th className="font-medium p-4 text-right pr-6">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-sm">
            {hotelList.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-12 text-center text-admin-muted">
                  <div className="flex flex-col items-center">
                    <Building2 size={32} className="opacity-20 mb-3" />
                    Список отелей пуст. Создайте первый.
                  </div>
                </td>
              </tr>
            ) : (
              hotelList.map((h) => (
                <tr key={h.hotelId} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="p-4 pl-6 align-top">
                    <div className="font-medium text-white mb-1 flex items-center gap-2">
                      <Building2 size={16} className="text-admin-teal/70" />
                      {h.name}
                    </div>
                    {h.description && <div className="text-admin-muted text-xs line-clamp-1 max-w-sm">{h.description}</div>}
                    <div className="text-[10px] text-white/20 font-mono mt-2">ID: {h.hotelId}</div>
                  </td>
                  <td className="p-4 align-top">
                    <div className="flex items-start gap-1.5 text-gray-300 mb-1">
                      <MapPin size={14} className="text-admin-muted shrink-0 mt-0.5" />
                      <span className="leading-tight">{h.city}, {h.country}<br/><span className="text-admin-muted text-xs">{h.address}</span></span>
                    </div>
                  </td>
                  <td className="p-4 align-top">
                    <div className="flex items-center gap-1 bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-2 py-1 rounded w-fit text-xs font-medium">
                      {h.starRating} <Star size={12} className="fill-yellow-400" />
                    </div>
                  </td>
                  <td className="p-4 pr-6 align-top text-right">
                     <button
                        onClick={() => handleDelete(h.hotelId)}
                        disabled={deleting === h.hotelId}
                        className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-colors border border-transparent hover:border-red-500 disabled:opacity-50 inline-block"
                        title="Удалить отель"
                     >
                        <Trash2 size={16} />
                     </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile view for hotels list */}
      <div className="sm:hidden space-y-4">
         {hotelList.map((h) => (
            <div key={h.hotelId} className="bg-admin-surface border border-white/5 rounded-xl p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                   <div>
                      <h3 className="font-medium text-white mb-1">{h.name}</h3>
                      <div className="flex items-center gap-1 bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 px-2 py-0.5 rounded w-fit text-xs font-medium">
                         {h.starRating} <Star size={12} className="fill-yellow-400" />
                      </div>
                   </div>
                   <button
                       onClick={() => handleDelete(h.hotelId)}
                       disabled={deleting === h.hotelId}
                       className="p-2 bg-red-500/10 text-red-400 rounded-lg disabled:opacity-50"
                   >
                       <Trash2 size={16} />
                   </button>
                </div>
                <div className="flex items-start gap-1.5 text-gray-300 text-sm">
                   <MapPin size={14} className="text-admin-muted shrink-0 mt-0.5" />
                   <span className="leading-tight">{h.city}, {h.country}</span>
                </div>
            </div>
         ))}
      </div>

      {/* Modal with glassmorphism */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-admin-surface border border-white/10 rounded-2xl shadow-2xl max-w-xl w-full p-6 sm:p-8 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
               <h2 className="font-display text-2xl text-white font-light">Новый отель</h2>
               <button onClick={() => setShowModal(false)} className="text-admin-muted hover:text-white p-2 -mr-2 transition-colors">
                  <X size={20} />
               </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Название *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-admin-teal/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Город *</label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-admin-teal/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Страна *</label>
                  <input
                    required
                    value={form.country}
                    onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-admin-teal/50"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Адрес (необязательно)</label>
                  <input
                    value={form.address ?? ""}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-admin-teal/50"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Звёзды</label>
                  <select
                    value={form.starRating}
                    onChange={(e) => setForm((p) => ({ ...p, starRating: Number(e.target.value) }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-admin-teal/50 [&>option]:bg-gray-800"
                  >
                    {STAR_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s} ★</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Описание</label>
                  <textarea
                    rows={3}
                    value={form.description ?? ""}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-admin-teal/50 resize-none"
                  />
                </div>
              </div>
              
              <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-white/5">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                  Отмена
                </button>
                <button type="submit" disabled={saving} className="bg-admin-teal text-black font-medium px-6 py-2.5 rounded-xl hover:bg-teal-400 transition-colors active:scale-95 text-sm disabled:opacity-50">
                  {saving ? "Сохранение..." : "Сохранить отель"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}