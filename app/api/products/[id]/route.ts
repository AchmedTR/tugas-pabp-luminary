import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { verifyAuth } from '@/lib/auth';

// UPDATE: Mengubah data produk
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = verifyAuth(request);
  if (!user) return NextResponse.json({ message: 'Akses ditolak. Token tidak valid.' }, { status: 401 });

  try {
    // Di Next.js 15, params wajib di-await terlebih dahulu
    const resolvedParams = await params;
    
    const body = await request.json();
    const { title, price, description, category, image, stock } = body;

    const updatedProduct = await prisma.product.update({
      where: { id: parseInt(resolvedParams.id) },
      data: {
        title: title || '',
        price: price ? parseFloat(price) : 0,
        description: description || '',
        category: category || '',
        image: image || '',
        stock: stock ? parseInt(stock) : 0
      },
    });

    return NextResponse.json({ message: 'Produk berhasil diupdate', product: updatedProduct }, { status: 200 });
  } catch (error: any) {
    console.error("Error saat PUT:", error);
    return NextResponse.json({ message: 'Gagal mengupdate produk', error: error.message }, { status: 500 });
  }
}

// DELETE: Menghapus produk
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = verifyAuth(request);
  if (!user) return NextResponse.json({ message: 'Akses ditolak. Token tidak valid.' }, { status: 401 });

  try {
    // Di Next.js 15, params wajib di-await terlebih dahulu
    const resolvedParams = await params;

    await prisma.product.delete({
      where: { id: parseInt(resolvedParams.id) },
    });

    return NextResponse.json({ message: 'Produk berhasil dihapus' }, { status: 200 });
  } catch (error: any) {
    console.error("Error saat DELETE:", error);
    return NextResponse.json({ message: 'Gagal menghapus produk', error: error.message }, { status: 500 });
  }
}