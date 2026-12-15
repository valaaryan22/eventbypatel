import { NextRequest, NextResponse } from 'next/server';
import { getCurrentAdminUser } from '@/lib/auth';
import { uploadImageToCloudinary } from '@/lib/cloudinary';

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

    const rawFolder = String(formData.get('folder') || 'eventsbypatel').trim();
    const safeFolder = rawFolder.replace(/[^a-zA-Z0-9/_-]/g, '') || 'eventsbypatel';

    const result = await uploadImageToCloudinary(file, safeFolder);
    return NextResponse.json({
      url: result.secure_url,
      public_id: result.public_id,
    });
  } catch (err) {
    console.error('Upload error:', err);
    const message = err instanceof Error ? err.message : 'Upload failed';
    const statusCode = message.includes('CLOUDINARY_CLOUD_NAME') ? 400 : 500;
    return NextResponse.json({ detail: message }, { status: statusCode });
  }
}
