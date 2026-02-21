"use client";

import { useState, useMemo, useEffect, useRef } from 'react';
import { useCart } from '../CartContext';

type Product = {
  id: number;
  title: string;
  price: number;
  image: string;
  category: string;
  description?: string; 
};

// --- KOMPONEN ANIMASI KARTU PRODUK ---
function AnimatedProductCard({ product, isSoldOut, onClick }: { product: Product, isSoldOut: boolean, onClick: () => void }) {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target); // Animasi hanya berjalan 1x saat muncul
      }
    }, { threshold: 0.1 }); // Memicu animasi saat 10% kartu terlihat

    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div 
      ref={cardRef}
      className="product-card" 
      style={{ 
        border: '1px solid #eaeaea', 
        cursor: 'pointer', 
        position: 'relative',
        padding: '30px', // Padding lebih besar agar kartu terasa premium
        backgroundColor: '#fff',
        // Logika Animasi:
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(50px)',
        transition: 'opacity 0.6s ease-out, transform 0.6s ease-out'
      }} 
      onClick={onClick}
    >
      {isSoldOut && (
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 10 }}>
          <span style={{ border: '4px solid #000', color: '#000', padding: '10px 20px', fontSize: '24px', fontWeight: '900', transform: 'rotate(-15deg)', letterSpacing: '3px' }}>SOLD OUT</span>
        </div>
      )}
      
      {/* LAZY LOADING & UKURAN GAMBAR LEBIH BESAR */}
      <img 
        src={product.image} 
        alt={product.title} 
        loading="lazy" // <--- Fitur Lazy Loading HTML5
        style={{ width: '100%', height: '220px', objectFit: 'contain', marginBottom: '20px' }} 
      />
      <p style={{ fontSize: '12px', color: '#999', textTransform: 'uppercase', letterSpacing: '2px' }}>{product.category}</p>
      <h3 style={{ fontSize: '16px', margin: '15px 0', height: '45px', overflow: 'hidden', lineHeight: '1.4' }}>{product.title}</h3>
      <p style={{ fontWeight: '900', color: '#000', fontSize: '20px' }}>${product.price}</p>
    </div>
  );
}

// --- KOMPONEN UTAMA ---
export default function ProductClient({ initialProducts, categories }: { initialProducts: Product[], categories: string[] }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortOption, setSortOption] = useState('default');
  
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantityToAdd, setQuantityToAdd] = useState(1);

  const { addToCart, getStock } = useCart();

  const filteredAndSortedProducts = useMemo(() => {
    let result = [...initialProducts];
    if (selectedCategory !== 'All') result = result.filter(product => product.category === selectedCategory);
    if (sortOption === 'price-asc') result.sort((a, b) => a.price - b.price);
    else if (sortOption === 'price-desc') result.sort((a, b) => b.price - a.price);
    else if (sortOption === 'name-asc') result.sort((a, b) => a.title.localeCompare(b.title));
    return result;
  }, [initialProducts, selectedCategory, sortOption]);

  const openModal = (product: Product) => {
    setSelectedProduct(product);
    setQuantityToAdd(1); 
  };

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '40px', justifyContent: 'center', marginBottom: '40px' }}>
        <span onClick={() => setSelectedCategory('All')} style={{ cursor: 'pointer', fontWeight: selectedCategory === 'All' ? '900' : 'bold', color: selectedCategory === 'All' ? '#000' : '#ccc', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '18px', transition: 'color 0.3s ease' }}>ALL</span>
        {categories.map(cat => (
          <span key={cat} onClick={() => setSelectedCategory(cat)} style={{ cursor: 'pointer', fontWeight: selectedCategory === cat ? '900' : 'bold', color: selectedCategory === cat ? '#000' : '#ccc', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '18px', transition: 'color 0.3s ease' }}>{cat}</span>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', paddingBottom: '15px', borderBottom: '1px solid #eee' }}>
        <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#333' }}>{filteredAndSortedProducts.length} items were found.</div>
        <select value={sortOption} onChange={(e) => setSortOption(e.target.value)} style={{ border: 'none', outline: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', backgroundColor: 'transparent', color: '#000', textAlign: 'right' }}>
          <option value="default">Sort Products ▾</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name-asc">Name: A - Z</option>
        </select>
      </div>

      {filteredAndSortedProducts.length === 0 ? (
        <p style={{ textAlign: 'center', marginTop: '50px', fontSize: '18px', color: '#666' }}>No items were found.</p>
      ) : (
        /* GRID 3 KOLOM: Menggunakan minmax 320px agar idealnya menampung persis 3 kartu di layar desktop */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
          {filteredAndSortedProducts.map((product) => (
            <AnimatedProductCard 
              key={product.id} 
              product={product} 
              isSoldOut={getStock(product.id) <= 0} 
              onClick={() => openModal(product)} 
            />
          ))}
        </div>
      )}

      {/* MODAL */}
      {selectedProduct && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999, padding: '20px' }} onClick={() => setSelectedProduct(null)}>
          <div style={{ backgroundColor: 'white', padding: '40px', borderRadius: '12px', maxWidth: '800px', width: '100%', display: 'flex', gap: '40px', position: 'relative', flexDirection: 'row', flexWrap: 'wrap', maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setSelectedProduct(null)} style={{ position: 'absolute', top: '15px', right: '20px', background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', fontWeight: 'bold', color: '#333' }}>✕</button>
            <div style={{ flex: '1', minWidth: '250px', display: 'flex', justifyContent: 'center', position: 'relative' }}>
               {getStock(selectedProduct.id) <= 0 && (
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 10 }}>
                    <span style={{ border: '4px solid #000', color: '#000', padding: '10px 20px', fontSize: '24px', fontWeight: '900', transform: 'rotate(-15deg)', letterSpacing: '3px' }}>SOLD OUT</span>
                  </div>
                )}
              <img src={selectedProduct.image} alt={selectedProduct.title} style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }} />
            </div>
            <div style={{ flex: '1', minWidth: '300px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <p style={{ fontSize: '12px', color: '#666', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px' }}>{selectedProduct.category}</p>
              <h2 style={{ fontSize: '24px', marginBottom: '15px', lineHeight: '1.2' }}>{selectedProduct.title}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#000' }}>${selectedProduct.price}</p>
                <span style={{ fontSize: '12px', fontWeight: 'bold', padding: '5px 10px', backgroundColor: '#f0f0f0', borderRadius: '20px', color: getStock(selectedProduct.id) > 0 ? 'green' : 'red' }}>
                  {getStock(selectedProduct.id) > 0 ? `Stock: ${getStock(selectedProduct.id)} left` : "Out of Stock"}
                </span>
              </div>
              <p style={{ fontSize: '14px', color: '#555', lineHeight: '1.6', marginBottom: '30px' }}>{selectedProduct.description ? selectedProduct.description : "No description available for this item."}</p>
              
              <div style={{ display: 'flex', gap: '15px' }}>
                {getStock(selectedProduct.id) > 0 && (
                  <div style={{ display: 'flex', border: '1px solid #ccc', borderRadius: '4px', overflow: 'hidden' }}>
                    <button onClick={() => setQuantityToAdd(Math.max(1, quantityToAdd - 1))} style={{ padding: '0 15px', background: '#f9f9f9', border: 'none', cursor: 'pointer', fontSize: '20px', fontWeight: 'bold' }}>-</button>
                    <div style={{ padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '16px', borderLeft: '1px solid #ccc', borderRight: '1px solid #ccc' }}>
                      {quantityToAdd}
                    </div>
                    <button onClick={() => setQuantityToAdd(Math.min(getStock(selectedProduct.id), quantityToAdd + 1))} style={{ padding: '0 15px', background: '#f9f9f9', border: 'none', cursor: 'pointer', fontSize: '20px', fontWeight: 'bold' }}>+</button>
                  </div>
                )}
                <button 
                  onClick={() => {
                    addToCart(selectedProduct, quantityToAdd); 
                    if (getStock(selectedProduct.id) > 0) alert(`${quantityToAdd} Item(s) added to cart successfully!`);
                    setSelectedProduct(null);
                  }}
                  disabled={getStock(selectedProduct.id) <= 0}
                  style={{ flex: 1, padding: '15px', backgroundColor: getStock(selectedProduct.id) > 0 ? '#000' : '#ccc', color: '#fff', border: 'none', fontWeight: 'bold', cursor: getStock(selectedProduct.id) > 0 ? 'pointer' : 'not-allowed', letterSpacing: '1px' }}>
                  {getStock(selectedProduct.id) > 0 ? "ADD TO CART" : "SOLD OUT"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}