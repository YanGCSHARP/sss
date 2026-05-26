"use client";

import { AuthProvider } from "@/lib/auth-context";
import { ToastProvider } from "@/components/Toast";
import { CartProvider } from "@/lib/cart-context";
import { ThemeProvider } from "@/lib/ui-factory/ThemeContext";
import Header from "@/components/Header";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <AuthProvider>
      <CartProvider>
        {/* PATTERN: Abstract Factory — dark theme default now */}
        <ThemeProvider mode={isAdmin ? "dark" : "light"}>
          <ToastProvider>
            {!isAdmin && <Header />}
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className={isAdmin ? "" : "min-h-screen"}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </ToastProvider>
        </ThemeProvider>
      </CartProvider>
    </AuthProvider>
  );
}
