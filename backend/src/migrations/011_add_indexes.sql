-- 外键列在 SQLite 中不会自动建索引
CREATE INDEX IF NOT EXISTS idx_couple_spaces_user1 ON couple_spaces(user1_id);
CREATE INDEX IF NOT EXISTS idx_couple_spaces_user2 ON couple_spaces(user2_id);
CREATE INDEX IF NOT EXISTS idx_dishes_space_category ON dishes(couple_space_id, category);
CREATE INDEX IF NOT EXISTS idx_dish_steps_dish ON dish_steps(dish_id, step_number);
CREATE INDEX IF NOT EXISTS idx_orders_space_status ON orders(couple_space_id, status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_shopping_items_order ON shopping_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_cooking_steps_order ON order_cooking_steps(order_id);
CREATE INDEX IF NOT EXISTS idx_role_switch_requests_order ON role_switch_requests(order_id, status);
