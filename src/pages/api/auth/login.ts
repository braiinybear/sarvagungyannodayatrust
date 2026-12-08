import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { createSessionToken, requestIsSecure, safeEqual, sessionSetCookie } from '../../../lib/auth';

export const prerender = false;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

export const POST: APIRoute = async ({ request }) => {
  const body = (await request.json().catch(() => null)) as { password?: unknown } | null;
  const password = typeof body?.password === 'string' ? body.password : '';
  const expected = env.ADMIN_PASSWORD;

  if (!expected) {
    return json({ error: 'Admin access is not configured on this server.' }, 500);
  }

  if (!password || !safeEqual(password, expected)) {
    // Small delay to slow down brute-force attempts.
    await new Promise((resolve) => setTimeout(resolve, 300));
    return json({ error: 'Incorrect password.' }, 401);
  }

  let token: string;
  try {
    token = await createSessionToken();
  } catch {
    return json({ error: 'Session secret is not configured on this server.' }, 500);
  }

  const response = json({ ok: true });
  response.headers.append('Set-Cookie', sessionSetCookie(token, requestIsSecure(request)));
  return response;
};
