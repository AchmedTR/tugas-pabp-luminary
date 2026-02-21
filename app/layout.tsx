import './globals.css';
import Navbar from './Navbar';
import { CartProvider } from './CartContext';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Navbar />
          
          {children}

          {/* FOOTER YANG SUDAH DIBERSIHKAN (TANPA EMAIL/SUBSCRIBE) */}
          <footer>
            <div style={{ 
              fontSize: '12px', color: '#000', fontWeight: 'bold', 
              display: 'flex', justifyContent: 'center', gap: '30px',
              marginBottom: '20px'
            }}>
              <span style={{ cursor: 'pointer' }}>Search</span>
              <span style={{ cursor: 'pointer' }}>Terms and Conditions</span>
              <span style={{ cursor: 'pointer' }}>Privacy Policy</span>
            </div>
            
            <p style={{ fontSize: '10px', color: '#999' }}>
              © 2026, LUMINARY. Tugas Pengembangan Aplikasi Berbasis Platform.
            </p>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}