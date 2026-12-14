import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models';
import { createPasswordResetToken } from '@/lib/auth';
import { sendResetPasswordEmail } from '@/lib/mail';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const email = String(body.email || '').trim();
    const frontendUrl = String(body.frontend_url || req.nextUrl.origin);

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({
        message: 'If an account with that email exists, a password reset link has been sent.',
      });
    }

    const resetToken = createPasswordResetToken(user.email);
    const mailSent = await sendResetPasswordEmail(user.email, resetToken, frontendUrl);
    if (!mailSent) {
      return NextResponse.json({ detail: 'Failed to send password reset email' }, { status: 500 });
    }

    return NextResponse.json({
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return NextResponse.json({ detail: 'Internal Server Error' }, { status: 500 });
  }
}
