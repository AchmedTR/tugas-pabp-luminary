import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json({ message: 'Logout berhasil. Silakan hapus token di sisi client.' }, { status: 200 });
}