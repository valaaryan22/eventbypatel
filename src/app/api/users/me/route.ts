import { NextRequest, NextResponse } from 'next/server';
import { getCurrentActiveUser, hashPassword } from '@/lib/auth';
import { User, UserLike } from '@/lib/models';
import { serializeUser } from '@/lib/serialize';

export async function GET(req: NextRequest) {
  const { user, error, status } = await getCurrentActiveUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 401 });
  }
  return NextResponse.json(serializeUser(user));
}

export async function PUT(req: NextRequest) {
  const { user, error, status } = await getCurrentActiveUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 401 });
  }

  try {
    const body = await req.json();

    if (body.username !== undefined && body.username !== null) {
      const existing = await User.findOne({ username: body.username, _id: { $ne: user._id } });
      if (existing) {
        return NextResponse.json({ detail: 'Username already registered' }, { status: 400 });
      }
      user.username = body.username;
    }

    if (body.email !== undefined && body.email !== null) {
      const existing = await User.findOne({ email: body.email, _id: { $ne: user._id } });
      if (existing) {
        return NextResponse.json({ detail: 'Email already registered' }, { status: 400 });
      }
      user.email = String(body.email);
    }

    if (body.phone_number !== undefined) user.phone_number = body.phone_number;
    if (body.profile_photo !== undefined) user.profile_photo = body.profile_photo;
    if (body.notification_email !== undefined) user.notification_email = Boolean(body.notification_email);
    if (body.notification_sms !== undefined) user.notification_sms = Boolean(body.notification_sms);
    if (body.password && String(body.password).length > 0) {
      user.hashed_password = await hashPassword(String(body.password));
    }

    await user.save();
    return NextResponse.json(serializeUser(user));
  } catch (err) {
    console.error('Update user error:', err);
    return NextResponse.json({ detail: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { user, error, status } = await getCurrentActiveUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 401 });
  }

  await UserLike.deleteMany({ user_id: user._id });
  await User.deleteOne({ _id: user._id });
  return new NextResponse(null, { status: 204 });
}
