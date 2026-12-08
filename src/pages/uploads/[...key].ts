import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

const KEY_PATTERN = /^(gallery|events)\/\d{4}-\d{2}-\d{2}\/[A-Za-z0-9-]+\.(jpg|png|webp|gif)$/;

function notFound(): Response {
  return new Response('Not found', { status: 404 });
}

export const GET: APIRoute = async ({ params }) => {
  const key = params.key;
  if (!key || !KEY_PATTERN.test(key)) return notFound();

  const object = await env.UPLOADS.get(key);
  if (!object) return notFound();

  const headers = new Headers({
    'content-type': object.httpMetadata?.contentType ?? 'application/octet-stream',
    'cache-control': 'public, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
    'content-length': String(object.size),
  });

  return new Response(object.body, { headers });
};
