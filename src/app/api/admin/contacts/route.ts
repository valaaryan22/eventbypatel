import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ContactMessage } from '@/lib/models';
import { getCurrentAdminUser } from '@/lib/auth';
import { serializeContact } from '@/lib/serialize';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const { user, error, status } = await getCurrentAdminUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 403 });
  }

  try {
    await connectDB();
    const contacts = await ContactMessage.find().sort({ created_at: -1 }).lean();
    return NextResponse.json(contacts.map(serializeContact));
  } catch (err) {
    console.error('Admin get contacts error:', err);
    return NextResponse.json({ detail: 'Failed to load contact messages' }, { status: 500 });
  }
}
