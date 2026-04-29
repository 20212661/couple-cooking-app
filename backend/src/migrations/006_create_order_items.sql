CREATE TABLE IF NOT EXISTS order_items (
  item_id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  dish_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  notes TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (dish_id) REFERENCES dishes(dish_id)
);
