"use client";

import { useEffect, useState } from 'react';

export default function SalesDataPage() {
  const [salesData, setSalesData] = useState({ totalRevenue: 0, totalOrders: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const res = await fetch('/api/sales');
        const data = await res.json();
        setSalesData(data);
      } catch (error) {
        console.error("Gagal mengambil data penjualan", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSales();
  }, []);

  if (loading) return <p style={{ padding: '40px' }}>Loading Data Penjualan...</p>;

  return (
    <div>
      <h1 style={{ fontSize: '28px', fontWeight: '900', marginBottom: '30px' }}>Data Penjualan (Real-Time)</h1>
      <div style={{ display: 'flex', gap: '20px', marginBottom: '40px' }}>
        <div style={{ flex: 1, backgroundColor: '#000', color: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
          <p style={{ color: '#aaa', fontSize: '14px', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Pendapatan Bersih</p>
          <h2 style={{ fontSize: '42px', margin: 0 }}>${salesData.totalRevenue.toFixed(2)}</h2>
        </div>
        <div style={{ flex: 1, backgroundColor: 'white', border: '2px solid #000', padding: '30px', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
          <p style={{ color: '#666', fontSize: '14px', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>Pesanan Sukses</p>
          <h2 style={{ fontSize: '42px', margin: 0, color: '#000' }}>{salesData.totalOrders} <span style={{fontSize: '20px'}}>Transaksi</span></h2>
        </div>
      </div>
      <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', border: '1px solid #eee' }}>
        <h3 style={{ marginBottom: '15px', fontSize: '18px' }}>Status Sistem Penjualan</h3>
        <p style={{ color: '#333', lineHeight: '1.6' }}>Sistem sudah terhubung dengan Database Utama. Setiap kali pelanggan melakukan <b>Checkout</b>, sistem akan secara otomatis:</p>
        <ul style={{ color: '#666', marginTop: '10px', paddingLeft: '20px', lineHeight: '1.8' }}>
          <li>Menambahkan uang masuk ke "Total Pendapatan Bersih".</li>
          <li>Menambahkan jumlah transaksi ke "Pesanan Sukses".</li>
          <li>Mengurangi stok barang asli di gudang secara otomatis.</li>
        </ul>
      </div>
    </div>
  );
}