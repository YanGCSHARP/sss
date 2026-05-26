"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { useRouter } from "next/navigation";
import { UserRole } from "@/lib/types";
import { ShoppingBag, ChevronRight, Menu, LogOut, User as UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useTheme } from "@/lib/theme-context";

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();
  const router = useRouter();
  const isAdmin = user?.role === UserRole.Admin;
  const { theme } = useTheme();

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function handleLogout() {
    logout();
    router.push("/auth/login");
  }

  return (
    <header 
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-500 border-b border-white/5",
        scrolled ? "bg-hotel-bg/80 backdrop-blur-xl py-3" : "bg-transparent py-5"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <span className="text-3xl grayscale group-hover:grayscale-0 transition-all duration-500">🏨</span>
            <span className="text-xl font-display font-light text-hotel-cream tracking-widest uppercase">
              My<span className="text-hotel-gold font-medium">Hotel</span>
            </span>
          </Link>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/hotels" className="text-sm font-medium tracking-wide uppercase text-hotel-muted hover:text-hotel-gold transition-colors">
              Выбрать номер
            </Link>

            {isAuthenticated ? (
              <>
                <Link href="/bookings" className="text-sm font-medium tracking-wide uppercase text-hotel-muted hover:text-hotel-gold transition-colors">
                  Мои бронирования
                </Link>
                <Link href="/cart" className="relative group text-sm font-medium tracking-wide uppercase text-hotel-muted hover:text-hotel-gold transition-colors flex items-center gap-2">
                  <span>Корзина</span>
                  <ShoppingBag size={16} className={cn(totalItems > 0 && "text-hotel-gold")} />
                  {totalItems > 0 && (
                    <span className="absolute -top-2 -right-3 bg-hotel-gold text-black text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center animate-in zoom-in">
                      {totalItems}
                    </span>
                  )}
                </Link>
                
                {isAdmin && (
                  <Link href="/admin" className="text-sm font-medium tracking-wide uppercase text-white bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 hover:border-hotel-gold hover:bg-hotel-gold/10 transition-colors flex items-center gap-2">
                    Админ-панель
                  </Link>
                )}
              </>
            ) : null}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4 border-l border-white/10 pl-6 ml-2">
                <Link href="/profile" className="flex items-center gap-2 text-sm text-hotel-cream hover:text-hotel-gold transition-colors">
                  <div className="w-8 h-8 rounded-full bg-hotel-surface-2 border border-white/10 flex items-center justify-center">
                    <UserIcon size={14} className="text-hotel-gold" />
                  </div>
                  <span className="hidden lg:block font-medium truncate max-w-[100px]">{user?.email?.split('@')[0]}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-hotel-muted hover:text-red-400 hover:bg-white/5 rounded-lg transition-colors"
                  title="Выйти"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="flex items-center gap-2 px-6 py-2.5 bg-hotel-gold text-black text-sm font-semibold rounded-xl hover:bg-hotel-gold-light active:scale-[0.98] transition-all"
              >
                Войти <ChevronRight size={16} />
              </Link>
            )}
          </div>

          {/* Mobile Menu Button - Stub */}
          <button className="md:hidden p-2 text-hotel-cream hover:bg-white/5 rounded-lg border border-white/5">
            <Menu size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}