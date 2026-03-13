import Link from 'next/link';

export default function Home() {
  return (
    <main>
      <div style={{
        position: 'relative',
        height: '90vh',
        backgroundColor: '#111', 
        backgroundImage: 'url("https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop")', 
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center'
      }}>
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1
        }}></div>

        <div style={{ position: 'relative', zIndex: 2, color: 'white' }}>
          <h1 style={{ 
            fontSize: '6vw', fontWeight: 900, lineHeight: '1', 
            textTransform: 'uppercase', letterSpacing: '8px', margin: '0 0 10px 0' 
          }}>
            LUMINARY
          </h1>
          <h2 style={{ 
            fontSize: '2vw', fontWeight: 300, textTransform: 'uppercase', 
            letterSpacing: '4px', margin: '0 0 40px 0' 
          }}>
            Modern Lifestyle & Apparel
          </h2>
          
          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
            <Link href="/products" className="btn-enter" style={{ backgroundColor: '#fff', color: '#000', padding: '15px 40px', fontWeight: 'bold', textDecoration: 'none', letterSpacing: '2px' }}>
              Shop Collection
            </Link>
            <Link href="/login" className="btn-enter" style={{ backgroundColor: 'transparent', color: '#fff', border: '2px solid #fff', padding: '15px 40px', fontWeight: 'bold', textDecoration: 'none', letterSpacing: '2px' }}>
              Login Account
            </Link>
          </div>

        </div>
      </div>
    </main>
  );
}