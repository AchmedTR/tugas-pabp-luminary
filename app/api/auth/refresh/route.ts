import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { verifyAuth } from '@/lib/auth';

export async function POST(request: Request) {
  const user = verifyAuth(request);
  if (!user) {
    return NextResponse.json({ message: 'Token tidak valid atau expired' }, { status: 401 });
  }

  // Buat token baru (Refresh)
  const secret = process.env.JWT_SECRET || 'luminary_rahasia_uts_123';
  const newToken = jwt.sign(
    { userId: (user as any).userId, email: (user as any).email },
    secret,
    { expiresIn: '1d' }
  );

  return NextResponse.json({ message: 'Token berhasil diperbarui', token: newToken }, { status: 200 });
}