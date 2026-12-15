import crypto from 'crypto';

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
}

/**
 * Signs and uploads an image file to Cloudinary via the REST Upload API.
 */
export async function uploadImageToCloudinary(
  file: File,
  folder = 'eventsbypatel'
): Promise<CloudinaryUploadResult> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName) {
    throw new Error(
      'CLOUDINARY_CLOUD_NAME is not configured. Please set your Cloudinary Cloud Name in .env.local.'
    );
  }
  if (!apiKey || !apiSecret) {
    throw new Error('Cloudinary API key or secret is not configured.');
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', apiKey);
  formData.append('timestamp', timestamp);
  formData.append('signature', signature);
  formData.append('folder', folder);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: formData,
  });

  const data = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    error?: { message?: string };
  };

  if (!response.ok || !data.secure_url) {
    throw new Error(data.error?.message || `Cloudinary upload failed (${response.status})`);
  }

  return {
    secure_url: data.secure_url,
    public_id: data.public_id || '',
  };
}
