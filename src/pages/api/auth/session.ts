import type { APIRoute } from 'astro';
import { isAuthenticated } from '../../../lib/auth';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  return new Response(JSON.stringify({ authenticated: await isAuthenticated(request) }), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
};
