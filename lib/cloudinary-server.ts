import crypto from 'crypto';

export interface CloudinaryUploadResult {
  url: string;
  public_id: string;
}

/**
 * Shared server-side Cloudinary uploader supporting image and auto (PDF/image) uploads.
 */
export async function uploadFileToCloudinary(
  file: Blob,
  folder = 'tawwakal-automation',
  resourceType: 'image' | 'auto' = 'image'
): Promise<CloudinaryUploadResult> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || 'aedvwuiw';
  const apiKey = process.env.CLOUDINARY_API_KEY || '243235671278799';
  const apiSecret = process.env.CLOUDINARY_API_SECRET || 'Ka42HWI9X7-hoaPER9QVGQTPLOg';
  const preset = process.env.CLOUDINARY_UPLOAD_PRESET || 'corona';

  // Strategy 1: Signed upload to primary cloud
  try {
    const timestamp = Math.round(Date.now() / 1000);
    const strToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash('sha1').update(strToSign).digest('hex');

    const signedFormData = new FormData();
    signedFormData.append('file', file);
    signedFormData.append('api_key', apiKey);
    signedFormData.append('timestamp', timestamp.toString());
    signedFormData.append('signature', signature);
    signedFormData.append('folder', folder);

    const signedRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      { method: 'POST', body: signedFormData }
    );

    if (signedRes.ok) {
      const data = await signedRes.json();
      return { url: data.secure_url, public_id: data.public_id };
    }
    console.warn('Signed Cloudinary upload failed, trying unsigned preset:', await signedRes.text());
  } catch (err: any) {
    console.warn('Signed upload error:', err.message);
  }

  // Strategy 2: Unsigned preset on primary cloud
  try {
    const unsignedFormData = new FormData();
    unsignedFormData.append('file', file);
    unsignedFormData.append('upload_preset', preset);
    unsignedFormData.append('folder', folder);

    const unsignedRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      { method: 'POST', body: unsignedFormData }
    );

    if (unsignedRes.ok) {
      const data = await unsignedRes.json();
      return { url: data.secure_url, public_id: data.public_id };
    }
    console.warn('Unsigned preset upload failed, trying fallback cloud:', await unsignedRes.text());
  } catch (err: any) {
    console.warn('Unsigned upload error:', err.message);
  }

  // Strategy 3: Backup Cloudinary cloud
  const fallbackFormData = new FormData();
  fallbackFormData.append('file', file);
  fallbackFormData.append('upload_preset', 'corona');
  fallbackFormData.append('folder', folder);

  const fallbackRes = await fetch(
    `https://api.cloudinary.com/v1_1/dljbyn2lk/${resourceType}/upload`,
    { method: 'POST', body: fallbackFormData }
  );

  if (fallbackRes.ok) {
    const data = await fallbackRes.json();
    return { url: data.secure_url, public_id: data.public_id };
  }

  const fallbackErr = await fallbackRes.text();
  throw new Error(`Cloudinary upload failed: ${fallbackErr}`);
}
