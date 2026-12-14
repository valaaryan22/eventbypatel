import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ensureSeeded } from '@/lib/seed';
import { User } from '@/lib/models';
import { createAccessToken, hashPassword } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const idToken = body.token;
    if (!idToken) {
      return NextResponse.json({ detail: 'Missing Google token' }, { status: 400 });
    }

    const googleRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    if (!googleRes.ok) {
      return NextResponse.json({ detail: 'Invalid Google token' }, { status: 401 });
    }

    const googleData = await googleRes.json();
    const configuredClientId = process.env.GOOGLE_CLIENT_ID;
    if (
      configuredClientId &&
      configuredClientId !== 'your-client-id-here.apps.googleusercontent.com' &&
      googleData.aud !== configuredClientId
    ) {
      return NextResponse.json({ detail: 'Google Client ID mismatch' }, { status: 401 });
    }

    const email = googleData.email;
    if (!email) {
      return NextResponse.json({ detail: 'Google account has no email' }, { status: 400 });
    }

    await connectDB();
    await ensureSeeded();

    let user = await User.findOne({ email });
    if (!user) {
      const baseUsername = (googleData.name || email.split('@')[0]).trim();
      let username = baseUsername;
      let counter = 1;
      while (await User.findOne({ username })) {
        username = `${baseUsername}${counter++}`;
      }
      const randomPass = await hashPassword(Math.random().toString(36) + Date.now().toString());
      user = await User.create({
        email,
        username,
        hashed_password: randomPass,
        profile_photo: googleData.picture || null,
        notification_email: true,
        notification_sms: false,
        is_active: true,
        is_superuser: email === 'mahipatel2628@gmail.com',
      });
    }

    const access_token = createAccessToken({
      sub: user.username,
      userId: user._id.toString(),
    });
    const role = user.is_superuser ? 'admin' : 'customer';

    return NextResponse.json({
      access_token,
      token_type: 'bearer',
      role,
    });
  } catch (err) {
    console.error('Google login error:', err);
    return NextResponse.json({ detail: 'Google authentication failed' }, { status: 500 });
  }
}
