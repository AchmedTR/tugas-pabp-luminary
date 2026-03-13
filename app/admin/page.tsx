"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  stock: number;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({ title: '', price: '', description: '', category: '', image: '', stock: '' });
  const [editingId, setEditingId] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      
      if (Array.isArray(data)) {
        setProducts(data);
      } else {
        setProducts([]); 
        console.error("API tidak mengembalikan array:", data);
      }
    } catch (error) {
      console.error('Gagal mengambil data produk', error);
      setProducts([]); 
    } finally {
      setLoading(false);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const method = editingId ? 'PUT' : 'POST';
    const url = editingId ? `/api/products/${editingId}` : '/api/products';

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (!res.ok) throw new Error('Gagal menyimpan produk');

      alert(editingId ? 'Produk berhasil diupdate!' : 'Produk berhasil ditambahkan!');
      setFormData({ title: '', price: '', description: '', category: '', image: '', stock: '' });
      setEditingId(null);
      fetchProducts();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleEdit = (p: Product) => {
    setFormData({ 
      title: p.title || '', 
      price: p.price ? p.price.toString() : '0', 
      description: p.description || '', 
      category: p.category || '', 
      image: p.image || '', 
      stock: p.stock !== undefined && p.stock !== null ? p.stock.toString() : '0' 
    });
    setEditingId(p.id);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus produk ini?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Gagal menghapus produk');
      fetchProducts();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    localStorage.removeItem('token');
    router.push('/login');
  };

  if (loading) return <p style={{ textAlign: 'center', marginTop: '50px' }}>Loading Dashboard...</p>;

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
        {/* KOLOM FORM */}
        <div style={{ flex: '1', minWidth: '300px', backgroundColor: '#f9f9f9', padding: '30px', borderRadius: '8px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
            {editingId ? 'Edit Product' : 'Add New Product'}
          </h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input type="text" placeholder="Product Title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required style={{ padding: '10px', width: '100%' }} />
            <input type="number" placeholder="Price (USD)" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required style={{ padding: '10px', width: '100%' }} />
            
            <input type="number" placeholder="Stock Quantity" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} required style={{ padding: '10px', width: '100%' }} />
            
            <input type="text" placeholder="Category" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} required style={{ padding: '10px', width: '100%' }} />
            <input type="text" placeholder="Image URL (e.g. /images/baju1.jpg)" value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} required style={{ padding: '10px', width: '100%' }} />
            <textarea placeholder="Description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required style={{ padding: '10px', width: '100%', minHeight: '100px' }} />
            
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" style={{ flex: 1, padding: '12px', backgroundColor: '#000', color: '#fff', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}>
                {editingId ? 'UPDATE PRODUCT' : 'SAVE PRODUCT'}
              </button>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setFormData({ title: '', price: '', description: '', category: '', image: '', stock: '' }) }} style={{ padding: '12px', backgroundColor: '#ccc', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
                  CANCEL
                </button>
              )}
            </div>
          </form>
        </div>

        {/* KOLOM DAFTAR PRODUK */}
        <div style={{ flex: '2', minWidth: '400px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>Product List ({products.length})</h2>
          {products.length === 0 ? (
            <p>Belum ada produk. Silakan tambahkan produk baru.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {products.map(product => (
                <div key={product.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px', border: '1px solid #eee', borderRadius: '4px' }}>
                  <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                    <img src={product.image} alt={product.title} style={{ width: '50px', height: '50px', objectFit: 'contain' }} />
                    <div>
                      <h4 style={{ margin: 0, fontSize: '16px' }}>{product.title}</h4>
                      {/* TAMPILKAN STOK DI SINI */}
                      <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>${product.price} | {product.category} | <span style={{ color: product.stock > 0 ? 'green' : 'red', fontWeight: 'bold' }}>Stok: {product.stock}</span></p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => handleEdit(product)} style={{ padding: '8px 15px', backgroundColor: '#f0f0f0', border: '1px solid #ccc', cursor: 'pointer' }}>Edit</button>
                    <button onClick={() => handleDelete(product.id)} style={{ padding: '8px 15px', backgroundColor: 'red', color: 'white', border: 'none', cursor: 'pointer' }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}