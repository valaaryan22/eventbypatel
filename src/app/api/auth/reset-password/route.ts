import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/lib/models';
import { hashPassword, verifyPasswordResetToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const token = String(body.token || '');
    const newPassword = String(body.new_password || '');

    const email = verifyPasswordResetToken(token);
    if (!email) {
      return NextResponse.json({ detail: 'Invalid or expired reset token' }, { status: 400 });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ detail: 'User not found' }, { status: 404 });
    }

    user.hashed_password = await hashPassword(newPassword);
    await user.save();

    return NextResponse.json({ message: 'Password has been reset successfully' });
  } catch (err) {
    console.error('Reset password error:', err);
    return NextResponse.json({ detail: 'Internal Server Error' }, { status: 500 });
  }
}
