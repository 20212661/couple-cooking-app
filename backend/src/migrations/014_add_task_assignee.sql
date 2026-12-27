-- 认领买菜清单和做饭步骤的人，NULL 表示还没有人认领
ALTER TABLE shopping_items ADD COLUMN assignee_user_id INTEGER REFERENCES users(user_id);
ALTER TABLE order_cooking_steps ADD COLUMN assignee_user_id INTEGER REFERENCES users(user_id);
