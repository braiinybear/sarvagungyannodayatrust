import type { APIRoute } from 'astro';
import { deleteEvent, getEvent, updateEvent } from '../../../lib/db';
import { releaseUpload } from '../../../lib/uploads';

export const prerender = false;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export const GET: APIRoute = async ({ params }) => {
  const id = params.id ?? '';
  const event = await getEvent(id);
  if (!event) return json({ error: 'Event not found.' }, 404);
  return json({ event });
};

export const PATCH: APIRoute = async ({ params, request }) => {
  const id = params.id ?? '';
  const existing = await getEvent(id);
  if (!existing) return json({ error: 'Event not found.' }, 404);

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return json({ error: 'Invalid request body.' }, 400);

  const pick = (key: keyof typeof existing, fallback: string) => {
    const value = body[key];
    return typeof value === 'string' ? value.trim() : fallback;
  };

  const input = {
    title: pick('title', existing.title),
    categoryLabel: pick('categoryLabel', existing.categoryLabel),
    date: pick('date', existing.date),
    summary: pick('summary', existing.summary),
    image: pick('image', existing.image),
    linkHref: pick('linkHref', existing.linkHref),
  };

  if (!input.title || input.title.length > 160) return json({ error: 'Title must be 1–160 characters.' }, 400);
  if (!input.categoryLabel || input.categoryLabel.length > 60) return json({ error: 'Label must be 1–60 characters.' }, 400);
  if (!input.date || input.date.length > 60) return json({ error: 'Date must be 1–60 characters.' }, 400);
  if (input.summary.length > 600) return json({ error: 'Summary must be 600 characters or fewer.' }, 400);
  if (!input.image) return json({ error: 'An image is required.' }, 400);

  await updateEvent(id, input);
  if (existing.image !== input.image) await releaseUpload(existing.image);
  return json({ ok: true });
};

export const DELETE: APIRoute = async ({ params }) => {
  const id = params.id ?? '';
  const existing = await getEvent(id);
  if (!existing) return json({ error: 'Event not found.' }, 404);

  await deleteEvent(id);
  await releaseUpload(existing.image);
  return json({ ok: true });
};
