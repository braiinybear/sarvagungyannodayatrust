import { defineMiddleware } from 'astro:middleware';
import { isAuthenticated } from './lib/auth';

const PUBLIC_ADMIN_PATHS = new Set(['/admin/login']);
const PUBLIC_API_PATHS = new Set(['/api/auth/login', '/api/auth/logout', '/api/auth/session']);

function normalize(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) return pathname.replace(/\/+$/, '');
  return pathname;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const path = normalize(new URL(context.request.url).pathname);

  if (path === '/about/board-of-trustees') {
    return context.redirect('/about/leadership', 301);
  }

  if (path === '/admin' || path.startsWith('/admin/')) {
    if (!PUBLIC_ADMIN_PATHS.has(path) && !(await isAuthenticated(context.request))) {
      return context.redirect('/admin/login', 302);
    }
  }

  if (path.startsWith('/api/') && !PUBLIC_API_PATHS.has(path)) {
    if (!(await isAuthenticated(context.request))) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'content-type': 'application/json; charset=utf-8' },
      });
    }
  }

  return next();
});
