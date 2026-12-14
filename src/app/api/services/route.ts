import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { ensureSeeded } from '@/lib/seed';
import { Service } from '@/lib/models';
import { getCurrentAdminUser } from '@/lib/auth';
import { serializeService } from '@/lib/serialize';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    await ensureSeeded();

    const skip = Number(req.nextUrl.searchParams.get('skip') || 0);
    const limit = Number(req.nextUrl.searchParams.get('limit') || 100);
    const services = await Service.find().skip(skip).limit(limit);
    return NextResponse.json(services.map(serializeService));
  } catch (err) {
    console.error('Get services error:', err);
    return NextResponse.json({ detail: 'Failed to load services' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { user, error, status } = await getCurrentAdminUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 403 });
  }

  try {
    await connectDB();
    const body = await req.json();
    const service = await Service.create({
      name: body.name,
      description: body.description ?? null,
      price: Number(body.price ?? 0),
      image_url: body.image_url ?? null,
      category: body.category || 'General',
    });
    return NextResponse.json(serializeService(service));
  } catch (err) {
    console.error('Create service error:', err);
    return NextResponse.json({ detail: 'Failed to create service' }, { status: 500 });
  }
}
