"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { hotels as hotelsApi, ApiError } from "@/lib/api";
import type { HotelSearchResult, HotelSearchRequest } from "@/lib/types";
import { useToast } from "@/components/Toast";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";

export default function HotelsPage() {
  const { toast } = useToast();

  const [filters, setFilters] = useState<HotelSearchRequest>({
    city: "",
    country: "",
    checkIn: "",
    checkOut: "",
    guests: undefined,
  });
  const [results, setResults] = useState<HotelSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  function setField(field: keyof HotelSearchRequest, value: string) {
    setFilters((prev) => ({
      ...prev,
      [field]:
        field === "guests"
          ? value === ""
            ? undefined
            : Number(value)
          : value === ""
            ? undefined
            : value,
    }));
  }

  async function handleSearch(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    try {
      const { country, ...apiFilters } = filters;
      const data = await hotelsApi.search(apiFilters);
      const filtered = country
        ? data.filter((h) =>
            h.country.toLowerCase().includes(country.toLowerCase())
          )
        : data;
      setResults(filtered);
      if (filtered.length === 0) {
        toast("Отели не найдены. Измените параметры поиска.", "info");
      }
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Ошибка поиска", "error");
    } finally {
      setLoading(false);
    }
  }

  const query = new URLSearchParams();
  if (filters.checkIn) query.set("checkIn", filters.checkIn);
  if (filters.checkOut) query.set("checkOut", filters.checkOut);
  if (filters.guests) query.set("guests", String(filters.guests));
  const queryStr = query.toString() ? `?${query.toString()}` : "";

  return (
    <div className="min-h-screen pb-20">
      {/* Hero секция поиска */}
      <section className="relative min-h-[60vh] flex items-center justify-center -mt-8 pt-20 pb-16 px-4">
        {/* Фоновый градиент */}
        <div className="absolute inset-0 bg-gradient-to-br from-hotel-bg via-hotel-surface to-hotel-bg -z-10" />
        
        {/* Декоративная линия */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-hotel-gold/40 to-transparent" />

        <div className="relative z-10 text-center w-full max-w-5xl">
          <p className="text-hotel-gold text-xs sm:text-sm tracking-[0.3em] uppercase mb-4">
            Открой своё следующее путешествие
          </p>
          <h1 className="font-display text-5xl sm:text-6xl md:text-8xl text-hotel-cream font-light leading-[1.05] mb-12">
            Найди свой<br />
            <em className="italic text-hotel-gold">идеальный</em> отель
          </h1>

          <form onSubmit={handleSearch} className="w-full relative z-20 mx-auto">
            {/* Desktop Search Bar */}
            <div className="hidden md:inline-flex flex-row items-center gap-0 rounded-2xl overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl">
              <input
                placeholder="Город"
                value={filters.city || ""}
                onChange={(e) => setField("city", e.target.value)}
                className="bg-transparent px-5 py-5 text-hotel-cream placeholder:text-hotel-muted text-sm outline-none border-r border-white/10 w-44 focus:bg-white/5 transition-colors"
              />
              <input
                type="date"
                value={filters.checkIn || ""}
                onChange={(e) => setField("checkIn", e.target.value)}
                className="bg-transparent px-5 py-5 text-hotel-cream text-sm outline-none border-r border-white/10 w-40 focus:bg-white/5 transition-colors [&::-webkit-calendar-picker-indicator]:invert-[0.6]"
              />
              <input
                type="date"
                value={filters.checkOut || ""}
                onChange={(e) => setField("checkOut", e.target.value)}
                className="bg-transparent px-5 py-5 text-hotel-cream text-sm outline-none border-r border-white/10 w-40 focus:bg-white/5 transition-colors [&::-webkit-calendar-picker-indicator]:invert-[0.6]"
              />
              <input
                type="number"
                placeholder="Гостей"
                min={1}
                value={filters.guests ?? ""}
                onChange={(e) => setField("guests", e.target.value)}
                className="bg-transparent px-5 py-5 text-hotel-cream text-sm outline-none border-r border-white/10 w-28 focus:bg-white/5 transition-colors"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-5 h-full bg-hotel-gold text-black font-semibold text-sm hover:bg-hotel-gold-light active:scale-[0.97] transition-all duration-200 disabled:opacity-70 disabled:active:scale-100 flex items-center gap-2"
              >
                {loading ? "Поиск..." : (
                  <>
                    <Search size={18} strokeWidth={2.5} />
                    Найти
                  </>
                )}
              </button>
            </div>

            {/* Mobile Search Form (Drawer-like inline) */}
            <div className="md:hidden flex flex-col gap-3 p-4 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 mx-auto max-w-sm text-left">
              <input
                placeholder="Город"
                value={filters.city || ""}
                onChange={(e) => setField("city", e.target.value)}
                className="bg-hotel-surface-2/50 px-4 py-3 rounded-xl text-hotel-cream placeholder:text-hotel-muted text-sm outline-none border border-white/5 focus:border-hotel-gold/50"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={filters.checkIn || ""}
                  onChange={(e) => setField("checkIn", e.target.value)}
                  className="bg-hotel-surface-2/50 px-4 py-3 rounded-xl text-hotel-cream text-sm outline-none border border-white/5 focus:border-hotel-gold/50 [&::-webkit-calendar-picker-indicator]:invert-[0.6]"
                />
                <input
                  type="date"
                  value={filters.checkOut || ""}
                  onChange={(e) => setField("checkOut", e.target.value)}
                  className="bg-hotel-surface-2/50 px-4 py-3 rounded-xl text-hotel-cream text-sm outline-none border border-white/5 focus:border-hotel-gold/50 [&::-webkit-calendar-picker-indicator]:invert-[0.6]"
                />
              </div>
              <input
                type="number"
                placeholder="Гостей"
                min={1}
                value={filters.guests ?? ""}
                onChange={(e) => setField("guests", e.target.value)}
                className="bg-hotel-surface-2/50 px-4 py-3 rounded-xl text-hotel-cream placeholder:text-hotel-muted text-sm outline-none border border-white/5 focus:border-hotel-gold/50"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 mt-1 rounded-xl bg-hotel-gold text-black font-semibold text-sm hover:bg-hotel-gold-light active:scale-[0.97] transition-all duration-200 flex justify-center items-center gap-2"
              >
                {loading ? "Поиск..." : "Найти отели"}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Results Section */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mt-8">
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
               <div key={i} className="animate-pulse space-y-3">
                 <div className="h-64 bg-hotel-surface border border-white/5 rounded-2xl" />
                 <div className="h-4 bg-hotel-surface rounded w-3/4 mx-4 mt-4" />
                 <div className="h-4 bg-hotel-surface rounded w-1/2 mx-4 mb-4" />
               </div>
            ))}
          </div>
        )}

        {!loading && searched && results.length === 0 && (
          <div className="text-center py-24">
            <p className="text-hotel-muted text-lg mb-2">Ничего не найдено</p>
            <p className="text-sm text-hotel-muted/70">
              Попробуйте другой город или расширьте даты поиска
            </p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div>
            <div className="mb-8 flex items-end justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-3xl font-light text-hotel-cream">
                Найдено отелей: <span className="text-hotel-gold">{results.length}</span>
              </h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
              {results.map((hotel) => (
                <Link key={hotel.hotelId} href={`/hotels/${hotel.hotelId}${queryStr}`}>
                  <div className="group relative overflow-hidden rounded-2xl bg-hotel-surface border border-white/5 hover:border-hotel-gold/30 transition-all duration-500 ease-out hover:shadow-[0_0_40px_rgba(201,169,110,0.08)] cursor-pointer h-full flex flex-col">
                    
                    {/* Изображение с overlay */}
                    <div className="relative aspect-[4/3] overflow-hidden bg-hotel-surface-2 flex-shrink-0">
                      {/* Image placeholder (we don't have imageUrl in the HotelSearchResult currently, fallback to gradient if needed) */}
                      <div className="absolute inset-0 bg-gradient-to-br from-hotel-surface-2 to-hotel-bg group-hover:scale-105 transition-transform duration-700 flex items-center justify-center text-4xl">
                        🏨
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80" />
                      
                      {/* Рейтинг поверх фото */}
                      {hotel.reviewCount > 0 && (
                        <div className="absolute top-4 right-4 backdrop-blur-md bg-black/40 border border-white/10 rounded-full px-3 py-1.5 flex items-center gap-1.5">
                          <span className="text-hotel-gold text-xs">★</span>
                          <span className="text-white text-xs font-semibold tabular-nums">
                            {hotel.averageReviewRating.toFixed(1)}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Контент */}
                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="font-display text-2xl text-hotel-cream font-light mb-1 line-clamp-1">
                        {hotel.name}
                      </h3>
                      <p className="text-hotel-muted text-sm mb-5">
                        {hotel.city}, {hotel.country}
                      </p>
                      
                      <div className="mt-auto flex items-end justify-between">
                        <div>
                          <p className="text-xs text-hotel-muted mb-0.5">От</p>
                          <span className="text-hotel-gold font-semibold text-xl tabular-nums">{hotel.minPricePerNight}</span>
                          <span className="text-hotel-gold text-sm ml-1">{hotel.currency}</span>
                          <span className="text-hotel-muted text-xs"> / ночь</span>
                        </div>
                        <button className="px-4 py-2 rounded-xl text-sm font-medium bg-hotel-gold/10 text-hotel-gold border border-hotel-gold/20 hover:bg-hotel-gold hover:text-black transition-all duration-200 active:scale-[0.97]">
                          Подробнее →
                        </button>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
