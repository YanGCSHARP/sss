"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { adminBookings, adminHotels } from "@/lib/api";
import { BookingStatus } from "@/lib/types";
import { Building2, CalendarDays, Users, TrendingUp, Settings, DollarSign, Bed, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const CARDS = [
  { href: "/admin/hotels", icon: Building2, title: "Управление отелями", pattern: "CRUD", color: "text-blue-400", bg: "bg-blue-400/10" },
  { href: "/admin/rooms", icon: Bed, title: "Номерной фонд", pattern: "Abstract Factory + Composite", color: "text-purple-400", bg: "bg-purple-400/10" },
  { href: "/admin/bookings", icon: CalendarDays, title: "Бронирования", pattern: "State + Command", color: "text-emerald-400", bg: "bg-emerald-400/10" },
  { href: "/admin/config", icon: Settings, title: "Глобальная конфигурация", pattern: "Singleton", color: "text-orange-400", bg: "bg-orange-400/10" },
  { href: "/admin/pricing", icon: DollarSign, title: "Модели ценообразования", pattern: "Decorator + Proxy", color: "text-pink-400", bg: "bg-pink-400/10" },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    bookings: 0,
    hotels: 0,
    activeGuests: 0,
    revenueEst: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminBookings.getAll(), adminHotels.getAll()])
      .then(([bks, hotels]) => {
        const active = bks.filter(
          (b) =>
            b.status === BookingStatus.CheckedIn ||
            b.status === BookingStatus.Confirmed
        ).length;
        
        // Mock revenue for UI demonstration
        const revenue = bks.reduce((acc, curr) => acc + curr.totalPrice, 0);

        setStats({
          bookings: bks.length,
          hotels: hotels.length,
          activeGuests: active,
          revenueEst: revenue,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="mb-10">
        <h1 className="font-display text-4xl text-white font-light tracking-tight mb-2">Обзор платформы</h1>
        <p className="text-admin-muted text-sm">
          Главная панель администратора: мониторинг и управление архитектурой MyHotel.
        </p>
      </header>

      {/* KPI Blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPIBlock loading={loading} label="Всего отелей" value={stats.hotels} icon={Building2} />
        <KPIBlock loading={loading} label="Бронирований" value={stats.bookings} icon={CalendarDays} />
        <KPIBlock loading={loading} label="Активных гостей" value={stats.activeGuests} icon={Users} trend="+12% за неделю" />
        <KPIBlock loading={loading} label="Ожидаемая выручка" value={`$${stats.revenueEst.toLocaleString()}`} icon={TrendingUp} trend="+5% за месяц" />
      </div>

      <div className="h-px w-full bg-white/5 my-8" />

      {/* Modules section */}
      <div>
        <h2 className="font-display text-2xl text-white font-light mb-6">Основные модули</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group relative bg-admin-surface border border-white/5 p-6 rounded-2xl transition-all duration-300 hover:bg-white/[0.02] hover:border-white/10"
              >
                <div className="flex items-start justify-between mb-8">
                  <div className={cn("p-3 rounded-xl", card.bg)}>
                    <Icon size={24} className={card.color} />
                  </div>
                  <ChevronRight size={20} className="text-admin-muted opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0" />
                </div>
                
                <div>
                  <h3 className="text-white font-medium mb-1">{card.title}</h3>
                  <div className="inline-flex items-center px-2 py-1 rounded-md bg-white/5 border border-white/5 text-[10px] text-admin-muted font-mono tracking-wider">
                    {card.pattern}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function KPIBlock({ label, value, icon: Icon, trend, loading }: { label: string; value: string | number; icon: any; trend?: string, loading?: boolean }) {
  if (loading) {
    return (
      <div className="bg-admin-surface border border-white/5 rounded-2xl p-6 h-[140px] flex flex-col justify-between animate-pulse">
        <div className="h-6 w-6 bg-white/5 rounded-md" />
        <div>
          <div className="h-8 w-24 bg-white/5 rounded mb-2" />
          <div className="h-4 w-16 bg-white/5 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-admin-surface border border-white/5 rounded-2xl p-6 flex flex-col justify-between group hover:border-white/10 transition-colors">
      <div className="flex items-center justify-between mb-4">
         <Icon size={22} className="text-admin-teal opacity-80" />
         {trend && <span className="text-[10px] font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded uppercase tracking-wider">{trend}</span>}
      </div>
      <div>
        <p className="text-3xl font-display font-light text-white mb-1 tabular-nums">{value}</p>
        <p className="text-xs text-admin-muted uppercase tracking-widest">{label}</p>
      </div>
    </div>
  );
}