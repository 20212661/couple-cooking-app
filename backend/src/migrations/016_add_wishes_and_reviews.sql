-- 想吃的菜，两个人各自标记；这道菜做完一餐后自动清掉
CREATE TABLE dish_wishes (
  dish_id INTEGER NOT NULL REFERENCES dishes(dish_id),
  user_id INTEGER NOT NULL REFERENCES users(user_id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (dish_id, user_id)
);

-- 吃饭日记：每餐每人一条
CREATE TABLE order_reviews (
  order_id INTEGER NOT NULL REFERENCES orders(order_id),
  user_id INTEGER NOT NULL REFERENCES users(user_id),
  -- 1 一般般，2 好吃，3 还想再吃
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 3),
  content TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (order_id, user_id)
);

-- 在一起的日期 YYYY-MM-DD，NULL 表示还没有填
ALTER TABLE couple_spaces ADD COLUMN together_since TEXT;
