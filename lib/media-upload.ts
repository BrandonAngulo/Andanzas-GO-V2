import { supabase } from './supabaseClient';

export const PUBLIC_MEDIA_BUCKET = 'content';

const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const safeSegment = (value: string) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9_-]+/g, '-')
  .replace(/^-+|-+$/g, '') || 'asset';

export async function uploadPublicImage(file: File, folder: string, stem = 'image'): Promise<string> {
  const extension = IMAGE_EXTENSIONS[file.type];
  if (!extension) throw new Error('Usá una imagen JPG, PNG, WebP, AVIF o GIF.');
  if (file.size > MAX_IMAGE_BYTES) throw new Error('La imagen no puede superar 10 MB.');

  const objectPath = `${safeSegment(folder)}/${safeSegment(stem)}-${Date.now()}.${extension}`;
  const { error } = await supabase.storage
    .from(PUBLIC_MEDIA_BUCKET)
    .upload(objectPath, file, {
      cacheControl: '31536000',
      contentType: file.type,
      upsert: false,
    });

  if (error) throw error;
  return supabase.storage.from(PUBLIC_MEDIA_BUCKET).getPublicUrl(objectPath).data.publicUrl;
}
