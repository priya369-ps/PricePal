import { NextResponse } from 'next/server';
import { findUserByEmail, hashPassword, createUser, createToken } from '@/lib/db';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    
    const existing = findUserByEmail(email);
    if (existing) return NextResponse.json({ error: 'User already exists' }, { status: 400 });

    const user = createUser(email, hashPassword(password));
    const token = createToken(user.id, user.email);

    const cookieStore = await cookies();
    cookieStore.set('pricepal_token', token, { httpOnly: true, path: '/', maxAge: 60 * 60 * 24 * 7 });
    
    return NextResponse.json({ user });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
