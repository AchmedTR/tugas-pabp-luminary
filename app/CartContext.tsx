"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Pastikan tipe Product di sini mengenali 'stock'
type Product = {
  id: number;
  title: string;
  price: number;
  image: string;
  stock: number; 
};

type CartItem = Product & { quantity: number };

type CartContextType = {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  checkout: () => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  // Simpan & Ambil data keranjang dari LocalStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try { setCart(JSON.parse(savedCart)); } catch (e) {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);

  const addToCart = (product: Product, quantity: number) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      
      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        // Validasi menggunakan data stok asli dari database
        if (newQuantity > product.stock) {
          alert(`Gagal: Jumlah di keranjang (${newQuantity}) melebihi sisa stok asli (${product.stock})!`);
          return prevCart;
        }
        return prevCart.map(item => 
          item.id === product.id ? { ...item, quantity: newQuantity } : item
        );
      } else {
        // Validasi menggunakan data stok asli dari database
        if (quantity > product.stock) {
          alert(`Gagal: Jumlah yang dimasukkan melebihi sisa stok asli (${product.stock})!`);
          return prevCart;
        }
        return [...prevCart, { ...product, quantity }];
      }
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: number, quantity: number) => {
    setCart(prevCart => prevCart.map(item => {
      if (item.id === productId) {
        // Validasi saat tombol + di keranjang ditekan
        if (quantity > item.stock) {
           alert(`Gagal: Melebihi sisa stok! (Tersisa: ${item.stock})`);
           return item;
        }
        return { ...item, quantity: Math.max(1, quantity) };
      }
      return item;
    }));
  };

  const checkout = () => {
    setCart([]);
    localStorage.removeItem('cart');
  };

  return (
    <CartContext.Provider value={{ cart, cartCount, cartTotal, addToCart, removeFromCart, updateQuantity, checkout }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}