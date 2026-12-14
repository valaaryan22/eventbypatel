import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ensureSeeded } from '@/lib/seed';
import { User } from '@/lib/models';
import { hashPassword } from '@/lib/auth';
import { serializeUser } from '@/lib/serialize';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    await ensureSeeded();

    const body = await req.json();
    const email = String(body.email || '').trim();
    const username = String(body.username || '').trim();
    const password = String(body.password || '');

    if (!email || !username || !password) {
      return NextResponse.json({ detail: 'Email, username, and password are required' }, { status: 400 });
    }

    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return NextResponse.json({ detail: 'Email already registered' }, { status: 400 });
    }

    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return NextResponse.json({ detail: 'Username already taken' }, { status: 400 });
    }

    const hashed_password = await hashPassword(password);
    const newUser = await User.create({
      email,
      username,
      hashed_password,
      notification_email: true,
      notification_sms: false,
      is_active: true,
      is_superuser: false,
    });

    return NextResponse.json(serializeUser(newUser), { status: 200 });
  } catch (err) {
    console.error('Register error:', err);
    return NextResponse.json(
      { detail: `Internal Server Error: ${err instanceof Error ? err.message : 'Unknown'}` },
      { status: 500 }
    );
  }
}
