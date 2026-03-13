import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { cart, total } = await request.json();

    // 1. Catat pesanan ke database Order (uang masuk)
    const order = await prisma.order.create({
      data: { total: parseFloat(total) }
    });

    // 2. Kurangi stok barang di database Product secara otomatis
    for (const item of cart) {
      await prisma.product.update({
        where: { id: item.id },
        data: { stock: { decrement: item.quantity } }
      });
    }

    return NextResponse.json({ message: 'Checkout sukses', order }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ message: 'Gagal checkout', error: error.message }, { status: 500 });
  }
}