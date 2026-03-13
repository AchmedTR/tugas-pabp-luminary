"use client";

import { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useCart } from '../CartContext';

// TAMBAHAN: Jangan lupa tambahkan stock di sini!
type Product = {
  id: number;
  title: string;
  price: number;
  image: string;
  category: string;
  description?: string; 
  stock: number; 
};

// --- KOMPONEN ANIMASI KARTU PRODUK ---
function AnimatedProductCard({ product, isSoldOut, onClick }: { product: Product, isSoldOut: boolean, onClick: () => void }) {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target); 
      }
    }, { threshold: 0.1 }); 

    if (cardRef.current) observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div 
      ref={cardRef}
      className="product-card" 
      style={{ 
        border: '1px solid #eaeaea', cursor: 'pointer', position: 'relative',
        padding: '30px', backgroundColor: '#fff',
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
      <img src={product.image} alt={product.title} loading="lazy" style={{ width: '100%', height: '220px', objectFit: 'contain', marginBottom: '20px' }} />
      <p style={{ fontSize: '12px', color: '#999', textTransform: 'uppercase', letterSpacing: '2px' }}>{product.category}</p>
      <h3 style={{ fontSize: '16px', margin: '15px 0', height: '45px', overflow: 'hidden', lineHeight: '1.4' }}>{product.title}</h3>
      <p style={{ fontWeight: '900', color: '#000', fontSize: '20px' }}>${product.price}</p>
    </div>
  );
}

// --- KOMPONEN PENCARIAN ---
function SearchResults() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';
  
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [localQuery, setLocalQuery] = useState(query);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantityToAdd, setQuantityToAdd] = useState(1); 
  
  const { addToCart } = useCart();

  useEffect(() => {
    if (!query) {
      setLoading(false);
      return;
    }
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/products');
        const data: Product[] = await res.json();
        const lowerKeyword = query.toLowerCase();
        const filtered = data.filter((product) =>
          product.title.toLowerCase().includes(lowerKeyword) ||
          product.category.toLowerCase().includes(lowerKeyword)
        );
        setResults(filtered);
      } catch (error) {
        console.error("Fetch error", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    setLocalQuery(query);
  }, [query]);

  const handleNewSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if(localQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(localQuery)}`);
    }
  };

  const openModal = (product: Product) => {
    setSelectedProduct(product);
    setQuantityToAdd(1); 
  };

  return (
    <main className="container" style={{ marginTop: '20px' }}>
      <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>
        "{query}" {results.length} Search Result(s)
      </h2>

      <form onSubmit={handleNewSearch} style={{ position: 'relative', marginBottom: '50px' }}>
        <input type="text" value={localQuery} onChange={(e) => setLocalQuery(e.target.value)} style={{ width: '100%', padding: '15px 0', fontSize: '24px', fontWeight: 'bold', border: 'none', borderBottom: '2px solid #000', outline: 'none' }} />
        <button type="submit" style={{ position: 'absolute', right: '0', bottom: '15px', background: 'none', border: 'none', cursor: 'pointer', color: '#000' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        </button>
      </form>

      {loading ? (
        <p style={{ textAlign: 'center', marginTop: '50px' }}>Loading results...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
          {results.map((product) => (
             <AnimatedProductCard 
               key={product.id} 
               product={product} 
               isSoldOut={product.stock <= 0} // PERBAIKAN: Gunakan product.stock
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
               {selectedProduct.stock <= 0 && ( // PERBAIKAN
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
                <span style={{ fontSize: '12px', fontWeight: 'bold', padding: '5px 10px', backgroundColor: '#f0f0f0', borderRadius: '20px', color: selectedProduct.stock > 0 ? 'green' : 'red' }}>
                  {selectedProduct.stock > 0 ? `Stock: ${selectedProduct.stock} left` : "Out of Stock"}
                </span>
              </div>
              <p style={{ fontSize: '14px', color: '#555', lineHeight: '1.6', marginBottom: '30px' }}>{selectedProduct.description ? selectedProduct.description : "No description available for this item."}</p>
              
              <div style={{ display: 'flex', gap: '15px' }}>
                {selectedProduct.stock > 0 && (
                  <div style={{ display: 'flex', border: '1px solid #ccc', borderRadius: '4px', overflow: 'hidden' }}>
                    <button onClick={() => setQuantityToAdd(Math.max(1, quantityToAdd - 1))} style={{ padding: '0 15px', background: '#f9f9f9', border: 'none', cursor: 'pointer', fontSize: '20px', fontWeight: 'bold' }}>-</button>
                    <div style={{ padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '16px', borderLeft: '1px solid #ccc', borderRight: '1px solid #ccc' }}>
                      {quantityToAdd}
                    </div>
                    {/* PERBAIKAN: Batas maksimal adalah stock, bukan ID */}
                    <button onClick={() => setQuantityToAdd(Math.min(selectedProduct.stock, quantityToAdd + 1))} style={{ padding: '0 15px', background: '#f9f9f9', border: 'none', cursor: 'pointer', fontSize: '20px', fontWeight: 'bold' }}>+</button>
                  </div>
                )}
                <button 
                  onClick={() => {
                    addToCart(selectedProduct, quantityToAdd);
                    if (selectedProduct.stock > 0) alert(`${quantityToAdd} Item(s) added to cart successfully!`);
                    setSelectedProduct(null);
                  }}
                  disabled={selectedProduct.stock <= 0}
                  style={{ flex: 1, padding: '15px', backgroundColor: selectedProduct.stock > 0 ? '#000' : '#ccc', color: '#fff', border: 'none', fontWeight: 'bold', cursor: selectedProduct.stock > 0 ? 'pointer' : 'not-allowed', letterSpacing: '1px' }}>
                  {selectedProduct.stock > 0 ? "ADD TO CART" : "SOLD OUT"}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', marginTop: '50px' }}>Loading...</div>}>
      <SearchResults />
    </Suspense>
  );
}