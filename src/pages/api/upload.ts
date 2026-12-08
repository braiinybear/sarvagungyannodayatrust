import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const FOLDERS = new Set(['gallery', 'events']);

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

function detectImage(bytes: Uint8Array): { ext: string; mime: string } | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  if (bytes.length >= 6) {
    const head = String.fromCharCode(...bytes.subarray(0, 6));
    if (head === 'GIF87a' || head === 'GIF89a') return { ext: 'gif', mime: 'image/gif' };
  }
  if (bytes.length >= 12) {
    const riff = String.fromCharCode(...bytes.subarray(0, 4));
    const format = String.fromCharCode(...bytes.subarray(8, 12));
    if (riff === 'RIFF' && format === 'WEBP') return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData().catch(() => null);
  const file = form?.get('file');

  if (!(file instanceof File)) return json({ error: 'No file was provided.' }, 400);
  if (file.size === 0) return json({ error: 'The file is empty.' }, 400);
  if (file.size > MAX_BYTES) return json({ error: 'File exceeds the 5 MB limit.' }, 413);

  const folderRaw = form?.get('folder');
  const folder = typeof folderRaw === 'string' && FOLDERS.has(folderRaw) ? folderRaw : 'gallery';

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectImage(bytes);
  if (!detected) {
    return json({ error: 'Unsupported image. Use a JPEG, PNG, WebP or GIF file.' }, 415);
  }

  const day = new Date().toISOString().slice(0, 10);
  const name = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
  const key = `${folder}/${day}/${name}.${detected.ext}`;

  await env.UPLOADS.put(key, bytes, { httpMetadata: { contentType: detected.mime } });

  return json({ key, url: `/uploads/${key}` }, 201);
};
