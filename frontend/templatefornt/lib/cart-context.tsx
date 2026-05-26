"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { CartItem, Hotel, Room, PaymentType } from "./types";

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  totalPrice: number;
  addItem: (
    hotel: Hotel,
    room: Room,
    checkInDate: string,
    checkOutDate: string,
    guests: number,
    paymentType: PaymentType
  ) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  updateItem: (id: string, updates: Partial<CartItem>) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      setItems(JSON.parse(savedCart));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

  const addItem = (
    hotel: Hotel,
    room: Room,
    checkInDate: string,
    checkOutDate: string,
    guests: number,
    paymentType: PaymentType
  ) => {
    const nights = calculateNights(checkInDate, checkOutDate);
    const totalPrice = room.pricePerNight * nights;

    const newItem: CartItem = {
      id: `${hotel.id}-${room.id}-${Date.now()}`,
      hotel,
      room,
      checkInDate,
      checkOutDate,
      guests,
      paymentType,
      totalPrice,
    };

    setItems((prev) => [...prev, newItem]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setItems([]);
  };

  const updateItem = (id: string, updates: Partial<CartItem>) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        const updated = { ...item, ...updates };

        if (updates.checkInDate || updates.checkOutDate) {
          const nights = calculateNights(
            updated.checkInDate,
            updated.checkOutDate
          );
          updated.totalPrice = updated.room.pricePerNight * nights;
        }

        return updated;
      })
    );
  };

  const itemCount = items.length;
  const totalPrice = items.reduce((sum, item) => sum + item.totalPrice, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        totalPrice,
        addItem,
        removeItem,
        clearCart,
        updateItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
