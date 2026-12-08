import type { APIRoute } from 'astro';
import { deleteGalleryPhoto, getGalleryPhoto, updateGalleryPhoto } from '../../../lib/db';
import { releaseUpload } from '../../../lib/uploads';

export const prerender = false;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

function parseId(params: Record<string, string | undefined>): number | null {
  const id = Number(params.id);
  return Number.isInteger(id) ? id : null;
}

export const GET: APIRoute = async ({ params }) => {
  const id = parseId(params);
  if (id === null) return json({ error: 'Invalid photo id.' }, 400);
  const photo = await getGalleryPhoto(id);
  if (!photo) return json({ error: 'Photo not found.' }, 404);
  return json({ photo });
};

export const PATCH: APIRoute = async ({ params, request }) => {
  const id = parseId(params);
  if (id === null) return json({ error: 'Invalid photo id.' }, 400);
  const existing = await getGalleryPhoto(id);
  if (!existing) return json({ error: 'Photo not found.' }, 404);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return json({ error: 'Invalid request body.' }, 400);

  const src = typeof body.src === 'string' ? body.src.trim() : existing.src;
  const tag = typeof body.tag === 'string' ? body.tag.trim() : existing.tag;
  const title = typeof body.title === 'string' ? body.title.trim() : existing.title;

  if (!src) return json({ error: 'An image is required.' }, 400);
  if (!title || title.length > 160) return json({ error: 'Title must be 1–160 characters.' }, 400);
  if (!tag || tag.length > 40) return json({ error: 'Tag must be 1–40 characters.' }, 400);

  await updateGalleryPhoto(id, { src, tag, title });
  if (existing.src !== src) await releaseUpload(existing.src);
  return json({ ok: true });
};

export const DELETE: APIRoute = async ({ params }) => {
  const id = parseId(params);
  if (id === null) return json({ error: 'Invalid photo id.' }, 400);
  const existing = await getGalleryPhoto(id);
  if (!existing) return json({ error: 'Photo not found.' }, 404);

  await deleteGalleryPhoto(id);
  await releaseUpload(existing.src);
  return json({ ok: true });
};
