import { NextResponse } from 'next/server';
import { findUserByEmail, hashPassword, createToken } from '@/lib/db';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    const user = findUserByEmail(email);
    
    if (!user || user.passwordHash !== hashPassword(password)) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = createToken(user.id, user.email);
    const cookieStore = await cookies();
    cookieStore.set('pricepal_token', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 });
    
    return NextResponse.json({ user: { id: user.id, email: user.email } });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
