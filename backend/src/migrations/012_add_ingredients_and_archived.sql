-- 菜品食材，用于生成购物清单
CREATE TABLE IF NOT EXISTS dish_ingredients (
  ingredient_id INTEGER PRIMARY KEY AUTOINCREMENT,
  dish_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  -- 自由文本，例如「2个」「500克」「适量」，允许为空
  amount TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (dish_id) REFERENCES dishes(dish_id)
);
CREATE INDEX IF NOT EXISTS idx_dish_ingredients_dish ON dish_ingredients(dish_id);

-- 历史订单会引用菜品，因此删除菜品只做标记
ALTER TABLE dishes ADD COLUMN archived INTEGER NOT NULL DEFAULT 0;
