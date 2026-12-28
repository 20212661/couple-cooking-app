-- 分配任务的人：自己认领时与 assignee_user_id 相同，派给另一半时是派活的人，可以收回
ALTER TABLE shopping_items ADD COLUMN assigned_by_user_id INTEGER REFERENCES users(user_id);
ALTER TABLE order_cooking_steps ADD COLUMN assigned_by_user_id INTEGER REFERENCES users(user_id);
