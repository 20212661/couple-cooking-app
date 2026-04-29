-- Seed sample dishes for development/testing
-- Uses couple_space_id = 1 and created_by = 1 (dev user)
-- Only inserts if dishes table is empty for couple_space_id = 1

-- Only seed if no dishes exist yet for couple_space_id 1
INSERT INTO dishes (couple_space_id, name, description, image_url, category, difficulty, cooking_time, created_by)
SELECT 1, '番茄炒蛋', '经典家常菜，酸甜可口，简单易做', '', '荤菜', '简单', 15, 1
WHERE NOT EXISTS (SELECT 1 FROM dishes WHERE couple_space_id = 1 LIMIT 1);

INSERT INTO dishes (couple_space_id, name, description, image_url, category, difficulty, cooking_time, created_by)
SELECT 1, '红烧排骨', '色泽红亮，肉质酥烂，香气扑鼻', '', '荤菜', '中等', 45, 1
WHERE NOT EXISTS (SELECT 1 FROM dishes WHERE couple_space_id = 1 LIMIT 1);

INSERT INTO dishes (couple_space_id, name, description, image_url, category, difficulty, cooking_time, created_by)
SELECT 1, '清炒西兰花', '清淡健康，营养丰富，色彩诱人', '', '素菜', '简单', 10, 1
WHERE NOT EXISTS (SELECT 1 FROM dishes WHERE couple_space_id = 1 LIMIT 1);

INSERT INTO dishes (couple_space_id, name, description, image_url, category, difficulty, cooking_time, created_by)
SELECT 1, '番茄蛋花汤', '鲜美暖胃，做法简单快速', '', '汤', '简单', 15, 1
WHERE NOT EXISTS (SELECT 1 FROM dishes WHERE couple_space_id = 1 LIMIT 1);

INSERT INTO dishes (couple_space_id, name, description, image_url, category, difficulty, cooking_time, created_by)
SELECT 1, '宫保鸡丁', '川菜经典，香辣微甜，花生酥脆', '', '荤菜', '中等', 30, 1
WHERE NOT EXISTS (SELECT 1 FROM dishes WHERE couple_space_id = 1 LIMIT 1);

INSERT INTO dishes (couple_space_id, name, description, image_url, category, difficulty, cooking_time, created_by)
SELECT 1, '蒜蓉空心菜', '清爽蒜香，夏日必备绿叶菜', '', '素菜', '简单', 8, 1
WHERE NOT EXISTS (SELECT 1 FROM dishes WHERE couple_space_id = 1 LIMIT 1);

INSERT INTO dishes (couple_space_id, name, description, image_url, category, difficulty, cooking_time, created_by)
SELECT 1, '紫菜蛋花汤', '简单快捷，鲜美可口', '', '汤', '简单', 10, 1
WHERE NOT EXISTS (SELECT 1 FROM dishes WHERE couple_space_id = 1 LIMIT 1);

INSERT INTO dishes (couple_space_id, name, description, image_url, category, difficulty, cooking_time, created_by)
SELECT 1, '蛋炒饭', '粒粒分明，香气四溢，快速饱腹', '', '主食', '简单', 10, 1
WHERE NOT EXISTS (SELECT 1 FROM dishes WHERE couple_space_id = 1 LIMIT 1);

-- Seed dish steps for each sample dish
-- Steps reference dishes by (couple_space_id, name) lookup for idempotency

-- 番茄炒蛋 steps (dish 1)
INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 1, '番茄洗净切块，鸡蛋打散加少许盐搅匀', 3
FROM dishes d WHERE d.name = '番茄炒蛋' AND d.couple_space_id = 1
AND NOT EXISTS (SELECT 1 FROM dish_steps ds WHERE ds.dish_id = d.dish_id);

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 2, '热锅下油，倒入蛋液翻炒至凝固盛出', 2
FROM dishes d WHERE d.name = '番茄炒蛋' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 1;

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 3, '锅中再加少许油，放入番茄块翻炒出汁', 5
FROM dishes d WHERE d.name = '番茄炒蛋' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 2;

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 4, '倒回鸡蛋翻炒均匀，加盐和糖调味出锅', 2
FROM dishes d WHERE d.name = '番茄炒蛋' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 3;

-- 红烧排骨 steps (dish 2)
INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 1, '排骨冷水下锅焯水，撇去浮沫捞出沥干', 5
FROM dishes d WHERE d.name = '红烧排骨' AND d.couple_space_id = 1
AND NOT EXISTS (SELECT 1 FROM dish_steps ds WHERE ds.dish_id = d.dish_id);

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 2, '锅中放油加冰糖小火炒至焦糖色', 5
FROM dishes d WHERE d.name = '红烧排骨' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 1;

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 3, '放入排骨翻炒上色，加葱姜蒜八角爆香', 5
FROM dishes d WHERE d.name = '红烧排骨' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 2;

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 4, '加生抽老抽料酒，倒入没过排骨的热水', 2
FROM dishes d WHERE d.name = '红烧排骨' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 3;

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 5, '大火烧开后转小火炖40分钟，大火收汁', 40
FROM dishes d WHERE d.name = '红烧排骨' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 4;

-- 清炒西兰花 steps (dish 3)
INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 1, '西兰花掰成小朵，清水浸泡10分钟洗净', 10
FROM dishes d WHERE d.name = '清炒西兰花' AND d.couple_space_id = 1
AND NOT EXISTS (SELECT 1 FROM dish_steps ds WHERE ds.dish_id = d.dish_id);

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 2, '烧开水加少许盐和油，焯烫西兰花1分钟捞出', 2
FROM dishes d WHERE d.name = '清炒西兰花' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 1;

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 3, '热锅下油，放入蒜末爆香，倒入西兰花翻炒', 3
FROM dishes d WHERE d.name = '清炒西兰花' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 2;

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 4, '加盐调味，淋少许清水翻炒均匀出锅', 2
FROM dishes d WHERE d.name = '清炒西兰花' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 3;

-- 宫保鸡丁 steps (dish 5)
INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 1, '鸡胸肉切丁，加料酒、淀粉、盐腌制15分钟', 15
FROM dishes d WHERE d.name = '宫保鸡丁' AND d.couple_space_id = 1
AND NOT EXISTS (SELECT 1 FROM dish_steps ds WHERE ds.dish_id = d.dish_id);

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 2, '调碗汁：醋、酱油、糖、淀粉、水混合', 2
FROM dishes d WHERE d.name = '宫保鸡丁' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 1;

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 3, '热锅下油，放干辣椒和花椒小火爆香', 2
FROM dishes d WHERE d.name = '宫保鸡丁' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 2;

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 4, '放入鸡丁大火翻炒至变色', 5
FROM dishes d WHERE d.name = '宫保鸡丁' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 3;

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 5, '倒入碗汁和花生米，快速翻炒均匀出锅', 3
FROM dishes d WHERE d.name = '宫保鸡丁' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 4;

-- 蛋炒饭 steps (dish 8)
INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 1, '隔夜米饭拨散，鸡蛋打散，葱切葱花', 2
FROM dishes d WHERE d.name = '蛋炒饭' AND d.couple_space_id = 1
AND NOT EXISTS (SELECT 1 FROM dish_steps ds WHERE ds.dish_id = d.dish_id);

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 2, '热锅多放油，倒入蛋液快速翻炒成碎块', 2
FROM dishes d WHERE d.name = '蛋炒饭' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 1;

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 3, '倒入米饭大火翻炒至粒粒分明', 5
FROM dishes d WHERE d.name = '蛋炒饭' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 2;

INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes)
SELECT d.dish_id, 4, '加盐和酱油调味，撒葱花翻炒均匀出锅', 2
FROM dishes d WHERE d.name = '蛋炒饭' AND d.couple_space_id = 1
AND (SELECT COUNT(*) FROM dish_steps ds WHERE ds.dish_id = d.dish_id) = 3;
