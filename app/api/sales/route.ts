export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const orders = await prisma.order.findMany();
    
    // Hitung total uang dan total pesanan
    const totalRevenue = orders.reduce((sum: number, order: any) => sum + order.total, 0);    const totalOrders = orders.length;

    return NextResponse.json({ totalRevenue, totalOrders }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ totalRevenue: 0, totalOrders: 0 }, { status: 500 });
  }
}