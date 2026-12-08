import type { APIRoute } from 'astro';
import { createGalleryPhoto, listGalleryPhotos } from '../../lib/db';

export const prerender = false;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export const GET: APIRoute = async () => {
  return json({ photos: await listGalleryPhotos() });
};

export const POST: APIRoute = async ({ request }) => {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const src = typeof body?.src === 'string' ? body.src.trim() : '';
  const tag = typeof body?.tag === 'string' ? body.tag.trim() : '';
  const title = typeof body?.title === 'string' ? body.title.trim() : '';

  if (!src) return json({ error: 'An image is required.' }, 400);
  if (!title) return json({ error: 'A title is required.' }, 400);
  if (title.length > 160) return json({ error: 'Title must be 160 characters or fewer.' }, 400);
  if (!tag) return json({ error: 'A category tag is required.' }, 400);
  if (tag.length > 40) return json({ error: 'Tag must be 40 characters or fewer.' }, 400);

  const id = await createGalleryPhoto({ src, tag, title });
  return json({ id }, 201);
};
