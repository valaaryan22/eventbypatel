import { NextRequest, NextResponse } from 'next/server';
import { getCurrentAdminUser } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { user, error, status } = await getCurrentAdminUser(req);
  if (!user) {
    return NextResponse.json({ detail: error }, { status: status || 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ detail: 'No file uploaded' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const contentType = file.type || 'image/jpeg';
    const dataUri = `data:${contentType};base64,${base64}`;

    return NextResponse.json({ url: dataUri });
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json(
      { detail: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    );
  }
}
