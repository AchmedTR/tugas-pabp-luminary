"use client";

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation'; 
import { useCart } from './CartContext';

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');

  const searchInputRef = useRef<HTMLInputElement>(null);
  const { cartCount, cartTotal, cart, removeFromCart, updateQuantity, checkout } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setIsSearchOpen(false);
    setIsCartOpen(false);

    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        
        const nameFromEmail = payload.email ? payload.email.split('@')[0] : 'Member';
        
        setUserName(payload.name || nameFromEmail);
      } catch (e) {
        setUserName('Customer');
      }
    } else {
      setIsLoggedIn(false);
      setUserName('');
    }
  }, [pathname]); 

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() !== '') {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleTagClick = (tag: string) => {
    router.push(`/search?q=${encodeURIComponent(tag)}`);
  };

  const handleCheckout = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Akses ditolak! Silakan Login terlebih dahulu untuk melakukan Checkout.");
      setIsCartOpen(false);
      router.push('/login');
      return;
    }

    if (cart.length === 0) return;

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cart, total: cartTotal })
      });

      if (!res.ok) throw new Error('Checkout gagal');

      checkout();
      alert("Checkout Berhasil! Stok barang telah otomatis dikurangi dan pendapatan dicatat.");
      setIsCartOpen(false);
      window.location.reload(); 
    } catch (error) {
      alert("Terjadi kesalahan saat checkout");
    }
  };

  const handleCustomerLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setUserName('');
    alert("Anda telah berhasil Logout.");
    router.push('/');
  };

  if (pathname.startsWith('/admin')) {
    return null; 
  }

  return (
    <>
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 40px', backgroundColor: '#ffffff', borderBottom: '1px solid #eaeaea', position: 'sticky', top: 0, zIndex: 10000 }}>
        
        <div style={{ display: 'flex', gap: '40px', alignItems: 'center' }}>
          <Link href="/" style={{ textDecoration: 'none', color: '#000', fontWeight: 'bold', letterSpacing: '2px' }}>HOME</Link>
          <Link href="/products" style={{ textDecoration: 'none', color: '#000', fontWeight: 'bold', letterSpacing: '2px' }}>SHOP</Link>
          
          <button onClick={() => setIsSearchOpen(!isSearchOpen)} style={{ background: 'none', border: 'none', color: '#000', fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', letterSpacing: '2px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '8px' }}>
            SEARCH 
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
          
          {isLoggedIn ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span style={{ fontSize: '14px', fontWeight: 'bold', letterSpacing: '2px', textTransform: 'uppercase' }}>
                👤 HI, {userName}
              </span>
              <button onClick={handleCustomerLogout} style={{ background: 'none', border: 'none', color: 'red', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', letterSpacing: '1px' }}>
                LOGOUT
              </button>
            </div>
          ) : (
            <Link href="/login" style={{ textDecoration: 'none', color: '#000', fontWeight: 'bold', letterSpacing: '2px', fontSize: '14px' }}>LOGIN</Link>
          )}

          <button onClick={() => setIsCartOpen(true)} style={{ background: 'none', border: 'none', color: '#000', fontWeight: '900', fontSize: '14px', cursor: 'pointer', letterSpacing: '2px' }}>
            CART ({cartCount})
          </button>
        </div>

        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: 'white', padding: '40px 10%', borderBottom: '1px solid #eaeaea', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', cursor: 'default', opacity: isSearchOpen ? 1 : 0, visibility: isSearchOpen ? 'visible' : 'hidden', transform: isSearchOpen ? 'translateY(0)' : 'translateY(-20px)', transition: 'all 0.3s ease-in-out', zIndex: -1 }}>
          <div style={{ maxWidth: '1000px', margin: '0 auto', position: 'relative' }}>
            <form onSubmit={handleSearchSubmit} style={{ position: 'relative' }}>
              <input ref={searchInputRef} type="text" placeholder="Enter keyword(s)." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ width: '100%', padding: '15px 0', fontSize: '20px', border: 'none', borderBottom: '2px solid #000', outline: 'none' }} />
            </form>
            <div style={{ display: 'flex', gap: '20px', color: '#666', fontSize: '14px', marginTop: '20px' }}>
              <span style={{ cursor: 'pointer' }} onClick={() => handleTagClick('clothing')}>#Clothing</span>
              <span style={{ cursor: 'pointer' }} onClick={() => handleTagClick('jewelery')}>#Jewelery</span>
              <span style={{ cursor: 'pointer' }} onClick={() => handleTagClick('electronics')}>#Electronics</span>
            </div>
          </div>
        </div>
        <div style={{ position: 'fixed', top: '75px', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.4)', opacity: isSearchOpen ? 1 : 0, visibility: isSearchOpen ? 'visible' : 'hidden', transition: 'opacity 0.3s ease-in-out', zIndex: -2 }} onClick={() => setIsSearchOpen(false)} />
      </nav>

      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 10001, opacity: isCartOpen ? 1 : 0, visibility: isCartOpen ? 'visible' : 'hidden', transition: 'opacity 0.3s ease-in-out' }} onClick={() => setIsCartOpen(false)} />
      <div style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: '450px', maxWidth: '100%', backgroundColor: '#fff', zIndex: 10002, padding: '40px 20px', display: 'flex', flexDirection: 'column', boxShadow: '-5px 0 15px rgba(0,0,0,0.1)', transform: isCartOpen ? 'translateX(0)' : 'translateX(100%)', visibility: isCartOpen ? 'visible' : 'hidden', transition: 'transform 0.3s ease-in-out, visibility 0.3s ease-in-out' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '2px solid #000', paddingBottom: '10px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: '900' }}>YOUR CART</h2>
          <button onClick={() => setIsCartOpen(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>✕</button>
        </div>
        
        {cart.length === 0 ? <p style={{ textAlign: 'center', color: '#666', marginTop: '50px' }}>Your cart is empty.</p> : (
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '25px' }}>
            {cart.map(item => (
              <div key={item.id} style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                <img src={item.image} alt={item.title} style={{ width: '70px', height: '70px', objectFit: 'contain' }} />
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontSize: '13px', marginBottom: '5px' }}>{item.title}</h4>
                  <p style={{ fontSize: '15px', fontWeight: 'bold' }}>${item.price}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} style={{ width: '25px', height: '25px', border: '1px solid #ccc', background: '#fff', cursor: 'pointer' }}>-</button>
                    <span style={{ fontSize: '14px', fontWeight: 'bold' }}>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} style={{ width: '25px', height: '25px', border: '1px solid #ccc', background: '#fff', cursor: 'pointer' }}>+</button>
                  </div>
                </div>
                <button onClick={() => removeFromCart(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#999', fontSize: '20px' }}>✕</button>
              </div>
            ))}
          </div>
        )}
        
        {cart.length > 0 && (
          <div style={{ marginTop: '30px', borderTop: '1px solid #eee', paddingTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: '900', marginBottom: '20px' }}><span>TOTAL</span><span>${cartTotal.toFixed(2)}</span></div>
            <button onClick={handleCheckout} style={{ width: '100%', backgroundColor: '#000', color: '#fff', padding: '15px', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>CHECKOUT</button>
          </div>
        )}
      </div>
    </>
  );
}