CREATE TABLE gallery_photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  src TEXT NOT NULL,
  tag TEXT NOT NULL,
  title TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_gallery_photos_tag ON gallery_photos(tag);
CREATE INDEX idx_gallery_photos_sort ON gallery_photos(sort_order);

CREATE TABLE media_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('report', 'press', 'event')),
  category_label TEXT NOT NULL,
  date TEXT NOT NULL,
  summary TEXT NOT NULL,
  image TEXT NOT NULL,
  link_href TEXT NOT NULL DEFAULT '#',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_media_items_category ON media_items(category);
CREATE INDEX idx_media_items_sort ON media_items(sort_order);
