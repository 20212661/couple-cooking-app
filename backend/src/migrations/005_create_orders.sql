CREATE TABLE IF NOT EXISTS orders (
  order_id INTEGER PRIMARY KEY AUTOINCREMENT,
  couple_space_id INTEGER NOT NULL,
  creator_user_id INTEGER NOT NULL,
  diner_user_id INTEGER,
  cook_user_id INTEGER,
  role_mode TEXT NOT NULL CHECK(role_mode IN ('self_order_partner_cook', 'partner_order_self_cook', 'together', 'self_order_self_cook')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'pending_confirm', 'waiting_shopping', 'cooking', 'completed', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  completed_at TEXT,
  FOREIGN KEY (couple_space_id) REFERENCES couple_spaces(couple_space_id),
  FOREIGN KEY (creator_user_id) REFERENCES users(user_id),
  FOREIGN KEY (diner_user_id) REFERENCES users(user_id),
  FOREIGN KEY (cook_user_id) REFERENCES users(user_id)
);
