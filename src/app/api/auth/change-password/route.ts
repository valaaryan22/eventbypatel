import { NextRequest, NextResponse } from 'next/server';
import { getCurrentActiveUser, hashPassword, verifyPassword } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { user, error, status } = await getCurrentActiveUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 401 });
  }

  try {
    const body = await req.json();
    const oldPassword = String(body.old_password || '');
    const newPassword = String(body.new_password || '');

    const valid = await verifyPassword(oldPassword, user.hashed_password);
    if (!valid) {
      return NextResponse.json({ detail: 'Invalid old password' }, { status: 400 });
    }

    user.hashed_password = await hashPassword(newPassword);
    await user.save();

    return NextResponse.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    return NextResponse.json({ detail: 'Internal Server Error' }, { status: 500 });
  }
}
