import { env } from 'cloudflare:workers';

const UPLOAD_PREFIX = '/uploads/';

export function uploadKeyFromSrc(src: string): string | null {
  return src.startsWith(UPLOAD_PREFIX) ? src.slice(UPLOAD_PREFIX.length) : null;
}

/**
 * Best-effort cleanup: deletes the R2 object behind `src` when no gallery
 * photo or media item references it any more. Never throws.
 */
export async function releaseUpload(src: string): Promise<void> {
  try {
    const key = uploadKeyFromSrc(src);
    if (!key) return;
    const row = await env.DB.prepare(
      'SELECT (SELECT COUNT(*) FROM gallery_photos WHERE src = ?) + (SELECT COUNT(*) FROM media_items WHERE image = ?) AS c',
    )
      .bind(src, src)
      .first<{ c: number }>();
    if ((row?.c ?? 0) === 0) {
      await env.UPLOADS.delete(key);
    }
  } catch {
    // Orphaned objects are harmless; never fail the user-facing action.
  }
}
