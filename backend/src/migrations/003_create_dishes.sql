CREATE TABLE IF NOT EXISTS dishes (
  dish_id INTEGER PRIMARY KEY AUTOINCREMENT,
  couple_space_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  difficulty TEXT NOT NULL DEFAULT '简单',
  cooking_time INTEGER NOT NULL DEFAULT 0,
  created_by INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (couple_space_id) REFERENCES couple_spaces(couple_space_id),
  FOREIGN KEY (created_by) REFERENCES users(user_id)
);
