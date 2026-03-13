"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // STATE BARU: Untuk mendeteksi apakah yang login ini Admin atau Customer
  const [isAdminLogin, setIsAdminLogin] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Login gagal');
      }

      // Simpan token ke browser
      localStorage.setItem('token', data.token);
      
      alert('Login berhasil!');
      
      // LOGIKA PINTAR: Arahkan ke rute yang berbeda berdasarkan mode
      if (isAdminLogin) {
        router.push('/admin'); // Admin masuk ke Dashboard
      } else {
        router.push('/products'); // Customer masuk ke halaman Belanja
      }
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', backgroundColor: '#f9f9f9' }}>
      <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' }}>
        
        {/* Judul akan berubah otomatis sesuai mode yang dipilih */}
        <h2 style={{ textAlign: 'center', marginBottom: '30px', fontWeight: '900', fontSize: '24px' }}>
          {isAdminLogin ? 'LOGIN ADMIN' : 'LOGIN ACCOUNT'}
        </h2>
        
        {error && <p style={{ color: 'red', textAlign: 'center', marginBottom: '15px', fontSize: '14px' }}>{error}</p>}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <input 
            type="email" 
            placeholder="Email Address" 
            value={formData.email} 
            onChange={(e) => setFormData({ ...formData, email: e.target.value })} 
            style={{ padding: '15px', border: '1px solid #ccc', borderRadius: '4px', outline: 'none' }}
            required 
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={formData.password} 
            onChange={(e) => setFormData({ ...formData, password: e.target.value })} 
            style={{ padding: '15px', border: '1px solid #ccc', borderRadius: '4px', outline: 'none' }}
            required 
          />
          <button 
            type="submit" 
            disabled={loading}
            style={{ padding: '15px', backgroundColor: '#000', color: '#fff', fontWeight: 'bold', border: 'none', cursor: loading ? 'not-allowed' : 'pointer', borderRadius: '4px' }}
          >
            {loading ? 'Processing...' : 'LOGIN'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#666' }}>
          Don't have an account? <Link href="/register" style={{ color: '#000', fontWeight: 'bold' }}>Register here</Link>
        </p>

        {/* TOMBOL TOGGLE ADMIN / CUSTOMER */}
        <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #eee', textAlign: 'center' }}>
          <p style={{ fontSize: '13px', color: '#999', margin: 0 }}>
            {isAdminLogin ? "Are you a customer?" : "Are you an administrator?"}
          </p>
          <button 
            onClick={() => setIsAdminLogin(!isAdminLogin)} 
            type="button"
            style={{ background: 'none', border: 'none', color: '#000', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline', marginTop: '5px', fontSize: '13px' }}
          >
            {isAdminLogin ? "Login as Customer" : "Login as Admin"}
          </button>
        </div>

      </div>
    </div>
  );
}