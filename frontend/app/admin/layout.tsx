"use client";

import { ThemeProvider } from "@/lib/ui-factory/ThemeContext";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { LayoutDashboard, Settings, DollarSign, Bed, Building2, CalendarDays, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";

const NAV = [
  { href: "/admin", label: "Dashboard", exact: true, icon: LayoutDashboard },
  { href: "/admin/config", label: "Системный конфиг", exact: false, icon: Settings },
  { href: "/admin/pricing", label: "Управление ценами", exact: false, icon: DollarSign },
  { href: "/admin/rooms", label: "Номера (Фабрика)", exact: false, icon: Bed },
  { href: "/admin/hotels", label: "Отели", exact: false, icon: Building2 },
  { href: "/admin/bookings", label: "Бронирования", exact: false, icon: CalendarDays },
];

function AdminSidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <aside className="w-64 shrink-0 bg-admin-surface border-r border-white/5 min-h-screen flex flex-col pt-6 pb-6 shadow-2xl relative z-10">
      <div className="mb-8 px-6">
        <Link href="/" className="font-display text-2xl text-admin-teal font-light block">
          Менеджер<span className="text-white font-medium">Отеля</span>
        </Link>
        <p className="text-admin-muted text-xs uppercase tracking-widest mt-1 opacity-70">
          Панель управления
        </p>
      </div>
      
      <nav className="flex-1 px-4 space-y-1">
        {NAV.map(({ href, label, exact, icon: Icon }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200",
                active
                  ? "bg-admin-teal/10 text-admin-teal font-medium"
                  : "text-admin-muted hover:text-white hover:bg-white/5"
              )}
            >
              <Icon size={18} className={cn("transition-colors", active ? "text-admin-teal" : "opacity-60")} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 mt-auto pt-6 border-t border-white/5">
         <button 
           onClick={logout}
           className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-admin-muted hover:text-red-400 hover:bg-red-500/10 transition-colors"
         >
           <LogOut size={18} className="opacity-60" />
           Выйти
         </button>
      </div>
    </aside>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute adminOnly>
      <ThemeProvider mode="dark">
        <div className="flex h-screen bg-admin-bg text-admin-fg overflow-hidden selection:bg-admin-teal/30">
          <AdminSidebar />
          <main className="flex-1 overflow-y-auto bg-admin-bg relative">
            <div className="absolute top-0 w-full h-[30vh] bg-gradient-to-b from-admin-teal/5 to-transparent pointer-events-none" />
            <div className="p-8 max-w-7xl mx-auto relative z-10 w-full h-full">
              {children}
            </div>
          </main>
        </div>
      </ThemeProvider>
    </ProtectedRoute>
  );
}