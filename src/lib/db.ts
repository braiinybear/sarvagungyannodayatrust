import { env } from 'cloudflare:workers';

export interface GalleryPhoto {
  id: number;
  src: string;
  tag: string;
  title: string;
  sort_order: number;
}

export interface MediaItem {
  id: string;
  title: string;
  category: 'report' | 'press' | 'event';
  categoryLabel: string;
  date: string;
  summary: string;
  image: string;
  linkHref: string;
  sort_order: number;
}

function db() {
  return env.DB;
}

/* ------------------------------- Gallery ------------------------------- */

export async function listGalleryPhotos(): Promise<GalleryPhoto[]> {
  const rs = await db()
    .prepare('SELECT id, src, tag, title, sort_order FROM gallery_photos ORDER BY sort_order ASC, id ASC')
    .all<GalleryPhoto>();
  return rs.results;
}

export async function listGalleryTags(photos: GalleryPhoto[]): Promise<string[]> {
  const tags: string[] = [];
  for (const p of photos) {
    if (!tags.includes(p.tag)) tags.push(p.tag);
  }
  return tags;
}

export async function getGalleryPhoto(id: number): Promise<GalleryPhoto | null> {
  const row = await db()
    .prepare('SELECT id, src, tag, title, sort_order FROM gallery_photos WHERE id = ?')
    .bind(id)
    .first<GalleryPhoto>();
  return row ?? null;
}

export async function createGalleryPhoto(input: { src: string; tag: string; title: string }): Promise<number> {
  const max = await db()
    .prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM gallery_photos')
    .first<{ m: number }>();
  const rs = await db()
    .prepare('INSERT INTO gallery_photos (src, tag, title, sort_order) VALUES (?, ?, ?, ?) RETURNING id')
    .bind(input.src, input.tag, input.title, (max?.m ?? -1) + 1)
    .first<{ id: number }>();
  return rs!.id;
}

export async function updateGalleryPhoto(
  id: number,
  input: { src: string; tag: string; title: string }
): Promise<void> {
  await db()
    .prepare('UPDATE gallery_photos SET src = ?, tag = ?, title = ? WHERE id = ?')
    .bind(input.src, input.tag, input.title, id)
    .run();
}

export async function deleteGalleryPhoto(id: number): Promise<void> {
  await db().prepare('DELETE FROM gallery_photos WHERE id = ?').bind(id).run();
}

export async function reorderGalleryPhoto(id: number, dir: 'up' | 'down'): Promise<boolean> {
  const photos = await listGalleryPhotos();
  const i = photos.findIndex((p) => p.id === id);
  const j = dir === 'up' ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= photos.length) return false;
  const a = photos[i];
  const b = photos[j];
  await db()
    .batch([
      db().prepare('UPDATE gallery_photos SET sort_order = ? WHERE id = ?').bind(b.sort_order, a.id),
      db().prepare('UPDATE gallery_photos SET sort_order = ? WHERE id = ?').bind(a.sort_order, b.id),
    ]);
  return true;
}

/* -------------------------------- Events -------------------------------- */

const EVENT_COLUMNS =
  'id, title, category, category_label AS categoryLabel, date, summary, image, link_href AS linkHref, sort_order';

export async function listEvents(): Promise<MediaItem[]> {
  const rs = await db()
    .prepare(`SELECT ${EVENT_COLUMNS} FROM media_items WHERE category = 'event' ORDER BY sort_order ASC, created_at ASC`)
    .all<MediaItem>();
  return rs.results;
}

export async function listLatestEvents(limit = 3): Promise<MediaItem[]> {
  const rs = await db()
    .prepare(`SELECT ${EVENT_COLUMNS} FROM media_items WHERE category = 'event' ORDER BY sort_order DESC, created_at DESC LIMIT ?`)
    .bind(limit)
    .all<MediaItem>();
  return rs.results;
}

export async function getEvent(id: string): Promise<MediaItem | null> {
  const row = await db()
    .prepare(`SELECT ${EVENT_COLUMNS} FROM media_items WHERE id = ?`)
    .bind(id)
    .first<MediaItem>();
  return row ?? null;
}

export async function createEvent(input: {
  title: string;
  categoryLabel: string;
  date: string;
  summary: string;
  image: string;
  linkHref: string;
}): Promise<string> {
  const max = await db()
    .prepare("SELECT COALESCE(MAX(sort_order), -1) AS m FROM media_items WHERE category = 'event'")
    .first<{ m: number }>();
  const id = `ev-${crypto.randomUUID().slice(0, 8)}`;
  await db()
    .prepare(
      `INSERT INTO media_items (id, title, category, category_label, date, summary, image, link_href, sort_order)
       VALUES (?, ?, 'event', ?, ?, ?, ?, ?, ?)`
    )
    .bind(id, input.title, input.categoryLabel, input.date, input.summary, input.image, input.linkHref, (max?.m ?? -1) + 1)
    .run();
  return id;
}

export async function updateEvent(
  id: string,
  input: {
    title: string;
    categoryLabel: string;
    date: string;
    summary: string;
    image: string;
    linkHref: string;
  }
): Promise<void> {
  await db()
    .prepare(
      'UPDATE media_items SET title = ?, category_label = ?, date = ?, summary = ?, image = ?, link_href = ? WHERE id = ?'
    )
    .bind(input.title, input.categoryLabel, input.date, input.summary, input.image, input.linkHref, id)
    .run();
}

export async function deleteEvent(id: string): Promise<void> {
  await db().prepare("DELETE FROM media_items WHERE id = ? AND category = 'event'").bind(id).run();
}

export async function reorderEvent(id: string, dir: 'up' | 'down'): Promise<boolean> {
  const events = await listEvents();
  const i = events.findIndex((e) => e.id === id);
  const j = dir === 'up' ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= events.length) return false;
  const a = events[i];
  const b = events[j];
  await db()
    .batch([
      db().prepare('UPDATE media_items SET sort_order = ? WHERE id = ?').bind(b.sort_order, a.id),
      db().prepare('UPDATE media_items SET sort_order = ? WHERE id = ?').bind(a.sort_order, b.id),
    ]);
  return true;
}
