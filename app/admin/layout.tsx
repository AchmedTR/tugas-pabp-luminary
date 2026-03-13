"use client";

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f9f9f9' }}>
      
      {/* SIDEBAR KHUSUS ADMIN */}
      <div style={{ width: '250px', backgroundColor: '#111', color: '#fff', padding: '30px 20px', display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ fontSize: '22px', fontWeight: '900', marginBottom: '50px', letterSpacing: '2px', textAlign: 'center' }}>
          LUMINARY<br/><span style={{ color: '#aaa', fontSize: '14px' }}>ADMIN PANEL</span>
        </h2>
        
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: 1 }}>
          <Link href="/admin" style={{ color: pathname === '/admin' ? '#ff0000' : '#666', textDecoration: 'none', fontWeight: 'bold', fontSize: '16px' }}>
            Kelola Produk
          </Link>
          <Link href="/admin/sales" style={{ color: pathname === '/admin/sales' ? '#ff0000' : '#666', textDecoration: 'none', fontWeight: 'bold', fontSize: '16px' }}>
            Data Penjualan
          </Link>
        </nav>

        <button onClick={handleLogout} style={{ padding: '12px', backgroundColor: '#ff3333', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer', borderRadius: '4px', marginTop: 'auto' }}>
          LOGOUT
        </button>
      </div>

      {/* KONTEN UTAMA */}
      <div style={{ flex: 1, padding: '40px', maxHeight: '100vh', overflowY: 'auto' }}>
        {children}
      </div>

    </div>
  );
}