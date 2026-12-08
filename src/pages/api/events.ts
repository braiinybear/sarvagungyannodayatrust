import type { APIRoute } from 'astro';
import { createEvent, listEvents } from '../../lib/db';

export const prerender = false;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export const GET: APIRoute = async () => {
  return json({ events: await listEvents() });
};

export const POST: APIRoute = async ({ request }) => {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return json({ error: 'Invalid request body.' }, 400);

  const str = (key: string, value: unknown, fallback = '') =>
    typeof value === 'string' ? value.trim() : fallback;

  const input = {
    title: str('title', body.title),
    categoryLabel: str('categoryLabel', body.categoryLabel),
    date: str('date', body.date),
    summary: str('summary', body.summary),
    image: str('image', body.image),
    linkHref: str('linkHref', body.linkHref, '#'),
  };

  if (!input.title || input.title.length > 160) return json({ error: 'Title must be 1–160 characters.' }, 400);
  if (!input.categoryLabel || input.categoryLabel.length > 60) return json({ error: 'Label must be 1–60 characters.' }, 400);
  if (!input.date || input.date.length > 60) return json({ error: 'Date must be 1–60 characters.' }, 400);
  if (input.summary.length > 600) return json({ error: 'Summary must be 600 characters or fewer.' }, 400);
  if (!input.image) return json({ error: 'An image is required.' }, 400);

  const id = await createEvent(input);
  return json({ id }, 201);
};
