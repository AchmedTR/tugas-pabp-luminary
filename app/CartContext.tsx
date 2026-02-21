"use client";

import { createContext, useContext, useState, ReactNode } from 'react';

type CartItem = {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
};

type CartContextType = {
  cart: CartItem[];
  addToCart: (product: any, quantityToAdd: number) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, newQuantity: number) => void; // Fitur baru
  cartCount: number;
  cartTotal: number;
  getStock: (id: number) => number;
  checkout: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [stocks, setStocks] = useState<Record<number, number>>({});

  const getStock = (id: number) => {
    if (stocks[id] !== undefined) return stocks[id];
    return 5; // Asumsi stok awal 5
  };

  // Sekarang addToCart menerima parameter jumlah (quantityToAdd)
  const addToCart = (product: any, quantityToAdd: number) => {
    const currentStock = getStock(product.id);

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      const currentCartQty = existing ? existing.quantity : 0;

      if (currentCartQty + quantityToAdd > currentStock) {
        alert("Gagal: Jumlah total di keranjang melebihi sisa stok!");
        return prev;
      }

      if (existing) {
        return prev.map((item) => 
          item.id === product.id ? { ...item, quantity: item.quantity + quantityToAdd } : item
        );
      }
      
      return [...prev, { ...product, quantity: quantityToAdd }];
    });
  };

  // Fungsi baru untuk tombol +/- di dalam keranjang
  const updateQuantity = (id: number, newQuantity: number) => {
    const currentStock = getStock(id);
    
    if (newQuantity > currentStock) {
      alert("Maksimal stok tercapai!");
      return;
    }
    if (newQuantity < 1) {
      removeFromCart(id); // Jika dikurangi sampai 0, hapus dari keranjang
      return;
    }
    
    setCart(prev => prev.map(item => item.id === id ? { ...item, quantity: newQuantity } : item));
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const checkout = () => {
    if (cart.length === 0) return;
    const newStocks = { ...stocks };
    cart.forEach(item => {
      const currentStock = getStock(item.id);
      newStocks[item.id] = Math.max(0, currentStock - item.quantity); 
    });
    setStocks(newStocks);
    setCart([]); 
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, cartCount, cartTotal, getStock, checkout }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
}