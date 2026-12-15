import { NextRequest, NextResponse, after } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ContactMessage } from '@/lib/models';
import { sendContactEmailNotification } from '@/lib/mail';
import { serializeContact } from '@/lib/serialize';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = body.phone ? String(body.phone).trim() : null;
    const message = String(body.message || '').trim();

    if (!name || !email || !message) {
      return NextResponse.json({ detail: 'Name, email, and message are required' }, { status: 400 });
    }

    const doc = await ContactMessage.create({ name, email, phone, message, status: 'pending' });

    after(async () => {
      try {
        await sendContactEmailNotification({ name, email, phone, message });
      } catch (e) {
        console.error('Failed to send contact email:', e);
      }
    });

    return NextResponse.json(serializeContact(doc));
  } catch (err) {
    console.error('Contact error:', err);
    return NextResponse.json({ detail: 'Failed to save contact message' }, { status: 500 });
  }
}
