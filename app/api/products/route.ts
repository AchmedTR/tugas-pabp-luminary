import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// READ: Ambil Data
export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(products || [], { status: 200 });
  } catch (error: any) {
    console.error("Error saat mengambil data:", error);
    return NextResponse.json([], { status: 500 });
  }
}

// CREATE: Tambah Data Baru
export async function POST(request: Request) {
  const user = verifyAuth(request);
  if (!user) return NextResponse.json({ message: 'Akses ditolak. Token tidak valid.' }, { status: 401 });

  try {
    const body = await request.json();
    const { title, price, description, category, image, stock } = body;

    const newProduct = await prisma.product.create({
      data: {
        title: title || '',
        price: price ? parseFloat(price) : 0,
        description: description || '',
        category: category || '',
        image: image || '',
        stock: stock ? parseInt(stock) : 0
      },
    });

    return NextResponse.json({ message: 'Produk berhasil ditambahkan', product: newProduct }, { status: 201 });
  } catch (error: any) {

    console.error("===== ERROR SAAT DITAMBAH =====", error);
    return NextResponse.json({ message: 'Gagal menambah produk', error: error.message }, { status: 500 });
  }
}