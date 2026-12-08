import { GALLERY_PHOTOS } from '../src/data/galleryData.ts';
import { EVENTS } from '../src/data/mediaData.ts';
import { writeFileSync } from 'node:fs';

const esc = (s) => String(s).replace(/'/g, "''");

const lines = [
  '-- Seed data generated from src/data/galleryData.ts and src/data/mediaData.ts',
  '-- Regenerate with: node scripts/make-seed.mjs',
  '',
];

for (const [i, p] of GALLERY_PHOTOS.entries()) {
  lines.push(
    `INSERT INTO gallery_photos (src, tag, title, sort_order) VALUES ('${esc(p.src)}', '${esc(p.tag)}', '${esc(p.title)}', ${i});`
  );
}

lines.push('');

for (const [i, e] of EVENTS.entries()) {
  lines.push(
    `INSERT INTO media_items (id, title, category, category_label, date, summary, image, link_href, sort_order) VALUES ('${esc(e.id)}', '${esc(e.title)}', '${esc(e.category)}', '${esc(e.categoryLabel)}', '${esc(e.date)}', '${esc(e.summary)}', '${esc(e.image)}', '${esc(e.linkHref)}', ${i});`
  );
}

writeFileSync('migrations/0002_seed.sql', lines.join('\n') + '\n');
console.log(`seeded ${GALLERY_PHOTOS.length} gallery photos, ${EVENTS.length} events`);
