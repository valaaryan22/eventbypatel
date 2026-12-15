import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ensureSeeded } from '@/lib/seed';
import { User } from '@/lib/models';
import { createAccessToken, verifyCaptchaChallenge, verifyPassword } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    await ensureSeeded();

    let identifier = '';
    let password = '';
    let captchaToken = '';
    let captchaAnswer = '';

    const contentType = req.headers.get('content-type') || '';
    if (contentType.includes('application/x-www-form-urlencoded')) {
      const text = await req.text();
      const params = new URLSearchParams(text);
      identifier = params.get('email') || params.get('username') || '';
      password = params.get('password') || '';
      captchaToken = params.get('captcha_token') || '';
      captchaAnswer = params.get('captcha_answer') || '';
    } else if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      identifier = String(formData.get('email') || formData.get('username') || '');
      password = String(formData.get('password') || '');
      captchaToken = String(formData.get('captcha_token') || '');
      captchaAnswer = String(formData.get('captcha_answer') || '');
    } else {
      const body = await req.json();
      identifier = String(body.email || body.username || '');
      password = String(body.password || '');
      captchaToken = String(body.captcha_token || '');
      captchaAnswer = String(body.captcha_answer || '');
    }

    if (captchaToken) {
      const validCaptcha = verifyCaptchaChallenge(captchaToken, captchaAnswer);
      if (!validCaptcha) {
        return NextResponse.json({ detail: 'Incorrect security check answer' }, { status: 400 });
      }
    }

    const trimmedIdentifier = identifier.trim();
    const user = await User.findOne({
      $or: [
        { email: trimmedIdentifier.toLowerCase() },
        { email: trimmedIdentifier },
        { username: trimmedIdentifier },
      ],
    });
    if (!user || !(await verifyPassword(password, user.hashed_password))) {
      return NextResponse.json(
        { detail: 'Incorrect email/username or password' },
        { status: 401, headers: { 'WWW-Authenticate': 'Bearer' } }
      );
    }

    if (!user.is_active) {
      return NextResponse.json(
        { detail: 'Your account is deactivated. Please contact support.' },
        { status: 403 }
      );
    }

    // Auto-elevate specific user to admin across deployments
    if (user.email === 'mahipatel2628@gmail.com' && !user.is_superuser) {
      user.is_superuser = true;
      await user.save();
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
    console.error('Login error:', err);
    return NextResponse.json({ detail: 'Internal Server Error' }, { status: 500 });
  }
}
