import type { APIRoute } from 'astro';
import { requestIsSecure, sessionClearCookie } from '../../../lib/auth';

export const prerender = false;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

async function logout({ request }: { request: Request }): Promise<Response> {
  const response = json({ ok: true });
  response.headers.append('Set-Cookie', sessionClearCookie(requestIsSecure(request)));
  return response;
}

export const GET: APIRoute = logout;
export const POST: APIRoute = logout;
