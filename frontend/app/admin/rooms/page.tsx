"use client";

import { useState, useEffect, FormEvent } from "react";
import { adminHotels, adminRooms, ApiError } from "@/lib/api";
import { useToast } from "@/components/Toast";
import type { AdminHotel } from "@/lib/api";
import type { CreateRoomRequest, RoomCreatedDto, CreatePackageRequest, PackagePreviewDto, ServiceItemRequest } from "@/lib/types";
import { Bed, Box, Check, Plus, PackageOpen, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AdminRoomsPage() {
  const { toast } = useToast();
  
  const [hotels, setHotels] = useState<AdminHotel[]>([]);
  const [roomForm, setRoomForm] = useState<CreateRoomRequest>({
    hotelId: "",
    roomNumber: "",
    floor: 1,
    category: "budget",
  });
  const [createdRoom, setCreatedRoom] = useState<RoomCreatedDto | null>(null);
  const [creating, setCreating] = useState(false);

  const [services, setServices] = useState<ServiceItemRequest[]>([{ name: "", pricePerNight: 0 }]);
  const [pkgName, setPkgName] = useState("");
  const [preview, setPreview] = useState<PackagePreviewDto | null>(null);
  const [previewing, setPreviewing] = useState(false);

  useEffect(() => {
    adminHotels.getAll()
      .then(setHotels)
      .catch(() => toast("Failed to load hotels", "error"));
  }, [toast]);

  async function handleCreateRoom(e: FormEvent) {
    e.preventDefault();
    if (!roomForm.hotelId) {
      toast("Выберите отель", "error");
      return;
    }
    setCreating(true);
    try {
      const res = await adminRooms.create(roomForm);
      setCreatedRoom(res);
      toast("Номер создан!", "success");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка создания номера", "error");
    } finally {
      setCreating(false);
    }
  }

  function addService() {
    setServices((p) => [...p, { name: "", pricePerNight: 0 }]);
  }

  function updateService(index: number, val: Partial<ServiceItemRequest>) {
    const copy = [...services];
    copy[index] = { ...copy[index], ...val };
    setServices(copy);
  }

  function removeService(index: number) {
    setServices((p) => p.filter((_, i) => i !== index));
  }

  async function handlePreviewPackage(e: FormEvent) {
    e.preventDefault();
    if (!createdRoom) {
      toast("Сначала создайте номер", "error");
      return;
    }
    const filled = services.filter((s) => s.name.trim() !== "");
    if (filled.length === 0) {
      toast("Добавьте хотя бы одну услугу", "error");
      return;
    }
    const req: CreatePackageRequest = {
      roomId: createdRoom.roomId,
      packageName: pkgName || "Custom Package",
      services: filled,
    };
    setPreviewing(true);
    try {
      const res = await adminRooms.previewPackage(req);
      setPreview(res);
      toast("Просмотр пакета сгенерирован", "success");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка просмотра пакета", "error");
    } finally {
      setPreviewing(false);
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-5xl">
       <div>
          <h1 className="font-display text-4xl text-white font-light tracking-tight mb-2">
            Номерной фонд & Пакеты услуг
          </h1>
          <div className="flex items-center gap-2 text-xs mb-2">
            <span className="bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-md font-mono">Abstract Factory</span>
             <span className="text-white/20">+</span>
            <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-md font-mono">Composite</span>
          </div>
          <p className="text-admin-muted text-sm max-w-2xl">
             Создание номеров базируется на фабриках (Luxury / Budget). Создание комплексных пакетов (номер + услуги) использует паттерн Composite для иерархических структур ценообразования.
          </p>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Abstract Factory - Room Creation */}
          <div className="bg-admin-surface border border-white/5 p-6 rounded-2xl relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-32 bg-purple-500/5 blur-[100px] rounded-full pointer-events-none group-hover:bg-purple-500/10 transition-colors duration-1000" />
             
             <h2 className="font-display text-2xl text-white font-light mb-6 flex items-center gap-3 relative z-10">
                <Bed size={24} className="text-purple-400" /> Создание номера
             </h2>

             <form onSubmit={handleCreateRoom} className="space-y-4 relative z-10 text-sm">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Отель *</label>
                  <div className="relative">
                    <Building2 size={16} className="absolute left-3 top-3.5 text-admin-muted" />
                    <select
                      required
                      value={roomForm.hotelId}
                      onChange={(e) => setRoomForm((p) => ({ ...p, hotelId: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:outline-none focus:border-purple-500/50 [&>option]:bg-gray-800"
                    >
                      <option value="">-- Выбрать отель --</option>
                      {hotels.map((h) => (
                        <option key={h.hotelId} value={h.hotelId}>{h.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Номер *</label>
                     <input
                       required
                       value={roomForm.roomNumber}
                       onChange={(e) => setRoomForm((p) => ({ ...p, roomNumber: e.target.value }))}
                       className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                       placeholder="Напр. 101"
                     />
                   </div>
                   <div>
                     <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Этаж *</label>
                     <input
                       type="number"
                       required min={1}
                       value={roomForm.floor}
                       onChange={(e) => setRoomForm((p) => ({ ...p, floor: Number(e.target.value) }))}
                       className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/50"
                     />
                   </div>
                </div>

                <div>
                   <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-3">Категория фасада (Фабрика)</label>
                   <div className="flex bg-white/5 rounded-xl border border-white/10 p-1">
                      <button
                         type="button"
                         onClick={() => setRoomForm((p) => ({ ...p, category: "budget" }))}
                         className={cn(
                            "flex-1 py-2 text-center rounded-lg transition-colors border-2",
                            roomForm.category === "budget" ? "bg-white/10 text-white font-medium border-purple-500/30" : "text-admin-muted border-transparent hover:text-white"
                         )}
                      >
                         Бюджетный
                      </button>
                      <button
                         type="button"
                         onClick={() => setRoomForm((p) => ({ ...p, category: "luxury" }))}
                         className={cn(
                            "flex-1 py-2 text-center rounded-lg transition-colors border-2",
                            roomForm.category === "luxury" ? "bg-white/10 text-white font-medium border-yellow-500/30 text-yellow-50" : "text-admin-muted border-transparent hover:text-white"
                         )}
                      >
                         Люкс (Luxury)
                      </button>
                   </div>
                </div>

                <div className="pt-2">
                   <button 
                     type="submit" 
                     disabled={creating} 
                     className="w-full bg-purple-500 text-white font-medium py-3 rounded-xl hover:bg-purple-400 active:scale-[0.98] transition-all disabled:opacity-50"
                   >
                     {creating ? "Создание через фабрику..." : "Вызвать Фабрику (Создать)"}
                   </button>
                </div>
             </form>

             {createdRoom && (
                <div className="mt-6 p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-sm text-purple-100 relative z-10 animate-in slide-in-from-bottom-2 duration-300">
                   <div className="flex items-center gap-2 text-purple-400 font-medium mb-3">
                      <Check size={16} /> Результат работы Фабрики
                   </div>
                   <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                      <span className="text-purple-300/60 uppercase tracking-widest text-[10px]">Категория</span>
                      <span className="text-right font-medium">{createdRoom.category}</span>
                      <span className="text-purple-300/60 uppercase tracking-widest text-[10px]">Базовая цена</span>
                      <span className="text-right font-medium">{createdRoom.basePrice} {createdRoom.currency}</span>
                      <span className="text-purple-300/60 uppercase tracking-widest text-[10px]">Удобства</span>
                      <span className="text-right text-xs truncate col-span-2 text-purple-200/80">{createdRoom.amenities.join(" • ")}</span>
                   </div>
                </div>
             )}
          </div>

          {/* Composite - Package Builder */}
          <div className={cn(
             "bg-admin-surface border border-white/5 p-6 rounded-2xl relative overflow-hidden group transition-all duration-500",
             !createdRoom && "opacity-50 grayscale select-none pointer-events-none"
          )}>
             <div className="absolute top-0 right-0 p-32 bg-indigo-500/5 blur-[100px] rounded-full pointer-events-none group-hover:bg-indigo-500/10 transition-colors duration-1000" />
             
             <h2 className="font-display text-2xl text-white font-light mb-6 flex items-center gap-3 relative z-10">
                <Box size={24} className="text-indigo-400" /> Пакет услуг (Composite)
             </h2>

             <form onSubmit={handlePreviewPackage} className="space-y-4 relative z-10 text-sm">
                <div>
                   <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-1.5">Название Пакета</label>
                   <input
                       value={pkgName}
                       onChange={(e) => setPkgName(e.target.value)}
                       className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/50"
                       placeholder="Напр. Все включено"
                   />
                </div>

                <div>
                   <label className="block text-[10px] uppercase tracking-widest text-admin-muted mb-3 flex items-center justify-between">
                      Дополнительные услуги
                      <button type="button" onClick={addService} className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium bg-indigo-500/10 px-2 py-0.5 rounded">
                         <Plus size={12} /> Добавить
                      </button>
                   </label>
                   
                   <div className="space-y-2">
                      {services.map((srv, idx) => (
                         <div key={idx} className="flex gap-2 items-center">
                            <input
                              placeholder="Напр. Завтрак"
                              value={srv.name}
                              onChange={(e) => updateService(idx, { name: e.target.value })}
                              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500/50"
                            />
                            <input
                              type="number"
                              placeholder="Цена"
                              min={0}
                              value={srv.pricePerNight}
                              onChange={(e) => updateService(idx, { pricePerNight: Number(e.target.value) })}
                              className="w-24 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500/50"
                            />
                            <button type="button" onClick={() => removeService(idx)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg">
                               ✕
                            </button>
                         </div>
                      ))}
                   </div>
                </div>

                <div className="pt-4">
                   <button 
                     type="submit" 
                     disabled={previewing} 
                     className="w-full bg-indigo-500 text-white font-medium py-3 rounded-xl hover:bg-indigo-400 active:scale-[0.98] transition-all disabled:opacity-50"
                   >
                     {previewing ? "Сборка композита..." : "Сформировать Composite"}
                   </button>
                </div>
             </form>

             {preview && (
                 <div className="mt-6 p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-sm text-indigo-100 relative z-10 animate-in slide-in-from-bottom-2 duration-300">
                   <div className="flex items-center gap-2 text-indigo-400 font-medium mb-3">
                      <PackageOpen size={16} /> Composite Preview
                   </div>
                   
                   <p className="font-medium text-lg mb-1">{preview.packageName}</p>
                   <p className="text-indigo-200/80 text-xs mb-4">{preview.description}</p>
                   
                   <div className="flex justify-between items-center py-2 border-t border-indigo-500/20 mt-4">
                      <span className="text-indigo-300/60 uppercase tracking-widest text-[10px] flex items-center gap-2">
                         Компонентов в узле: <span className="bg-indigo-500/20 text-indigo-200 px-1.5 py-0.5 rounded">{preview.componentCount}</span>
                      </span>
                      <span className="font-display font-medium text-xl">{preview.totalPricePerNight} {preview.currency}</span>
                   </div>
                </div>
             )}
          </div>
       </div>
    </div>
  );
}