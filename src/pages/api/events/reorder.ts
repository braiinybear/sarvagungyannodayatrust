import type { APIRoute } from 'astro';
import { reorderEvent } from '../../../lib/db';

export const prerender = false;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export const POST: APIRoute = async ({ request }) => {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const id = typeof body?.id === 'string' ? body.id.trim() : '';
  const dir = body?.dir;
  if (!id) return json({ error: 'An event id is required.' }, 400);
  if (dir !== 'up' && dir !== 'down') return json({ error: 'Direction must be "up" or "down".' }, 400);

  const moved = await reorderEvent(id, dir);
  if (!moved) return json({ error: 'Event is already at the end of the list.' }, 409);
  return json({ ok: true });
};
