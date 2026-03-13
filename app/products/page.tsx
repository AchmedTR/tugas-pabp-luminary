import ProductClient from './ProductClient';

type ApiProduct = {
  id: number;
  title: string;
  price: number;
  image: string;
  category: string;
  description: string;
  stock: number;
};

export default async function ProductsPage() {
  // Fetch data dari API di sisi server (SSR)
  const res = await fetch('http://localhost:3000/api/products', {
    cache: 'no-store'
  });
  const apiProducts: ApiProduct[] = await res.json();

  // Mengambil daftar kategori unik untuk dropdown filter
  const categories = Array.from(new Set(apiProducts.map(p => p.category)));

  return (
    <main className="container">
      <h1 style={{ marginBottom: '40px', textAlign: 'center', textTransform: 'uppercase', letterSpacing: '2px' }}>
        Product
      </h1>
      
      {/* Panggil komponen Client dan oper data produk beserta kategorinya */}
      <ProductClient initialProducts={apiProducts} categories={categories} />
    </main>
  );
}