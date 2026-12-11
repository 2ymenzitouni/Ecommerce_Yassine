import { requireSupabase } from './supabase';

const BUCKET = 'store-images';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1920;
const WEBP_QUALITY = 0.88;
const STORAGE_IMAGE_TYPES = new Set([
  'image/gif',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('تعذر تجهيز الصورة للرفع.'));
      }
    }, type, quality);
  });
}

export async function compressImage(file) {
  if (!file?.type.startsWith('image/')) {
    throw new Error('يرجى اختيار ملف صورة صالح.');
  }

  if (file.type === 'image/gif') {
    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error('حجم صورة GIF يتجاوز الحد الأقصى وهو 5 ميغابايت.');
    }
    return file;
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('تعذر قراءة الصورة. جرّب ملف JPG أو PNG أو WebP.');
  }

  try {
    const scale = Math.min(
      1,
      MAX_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height)
    );
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('تعذر تجهيز الصورة للرفع.');
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const compressed = await canvasToBlob(canvas, 'image/webp', WEBP_QUALITY);
    const canKeepOriginal = STORAGE_IMAGE_TYPES.has(file.type);
    const result =
      canKeepOriginal && compressed.size >= file.size ? file : compressed;

    if (result.size > MAX_IMAGE_SIZE) {
      throw new Error('حجم الصورة بعد الضغط يتجاوز الحد الأقصى وهو 5 ميغابايت.');
    }

    return result;
  } finally {
    bitmap.close();
  }
}

export async function uploadImage(blob, path) {
  const client = requireSupabase();
  const { data, error } = await client.storage.from(BUCKET).upload(path, blob, {
    cacheControl: '31536000',
    contentType: blob.type || 'image/webp',
    upsert: false,
  });

  if (error) {
    if (error.message.toLowerCase().includes('row-level security')) {
      throw new Error(
        'رفضت سياسة Supabase رفع الصورة. سجّل الدخول بحساب يحمل app_metadata.role=admin، وتأكد من وجود سياسة INSERT لحاوية store-images.'
      );
    }
    throw new Error(`تعذر رفع الصورة إلى Supabase: ${error.message}`);
  }

  const { data: publicUrl } = client.storage.from(BUCKET).getPublicUrl(data.path);
  return publicUrl.publicUrl;
}

export async function deleteStoredImages(urls) {
  const client = requireSupabase();
  const bucketMarker = `/storage/v1/object/public/${BUCKET}/`;
  const paths = urls
    .filter((url) => typeof url === 'string' && url.includes(bucketMarker))
    .map((url) => {
      const pathStart = url.indexOf(bucketMarker) + bucketMarker.length;
      return decodeURIComponent(url.slice(pathStart).split('?')[0]);
    });

  if (paths.length === 0) return;

  const { error } = await client.storage.from(BUCKET).remove([...new Set(paths)]);
  if (error) {
    throw new Error(`تعذر حذف بعض الصور من Supabase Storage: ${error.message}`);
  }
}

export function createImagePath(folder, filename, blob) {
  const extensions = {
    'image/gif': 'gif',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };
  const extension = extensions[blob.type] || 'webp';
  return `${folder}/${crypto.randomUUID()}-${filename}.${extension}`;
}
