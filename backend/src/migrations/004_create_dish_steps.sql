CREATE TABLE IF NOT EXISTS dish_steps (
  step_id INTEGER PRIMARY KEY AUTOINCREMENT,
  dish_id INTEGER NOT NULL,
  step_number INTEGER NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL DEFAULT '',
  duration_minutes INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (dish_id) REFERENCES dishes(dish_id)
);
