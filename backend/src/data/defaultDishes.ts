import type Database from 'better-sqlite3';

interface DefaultDish {
  name: string;
  description: string;
  category: string;
  difficulty: string;
  cookingTime: number;
  /** [食材, 用量] */
  ingredients: [string, string][];
  /** [步骤描述, 预计分钟数] */
  steps: [string, number][];
}

/** 每个情侣空间创建时自带的菜品 */
export const DEFAULT_DISHES: DefaultDish[] = [
  {
    name: '番茄炒蛋',
    description: '经典家常菜，酸甜可口，简单易做',
    category: '荤菜',
    difficulty: '简单',
    cookingTime: 15,
    ingredients: [
      ['番茄', '2个'],
      ['鸡蛋', '3个'],
      ['盐', '适量'],
      ['糖', '适量'],
    ],
    steps: [
      ['番茄洗净切块，鸡蛋打散加少许盐搅匀', 3],
      ['热锅下油，倒入蛋液翻炒至凝固盛出', 2],
      ['锅中再加少许油，放入番茄块翻炒出汁', 5],
      ['倒回鸡蛋翻炒均匀，加盐和糖调味出锅', 2],
    ],
  },
  {
    name: '红烧排骨',
    description: '色泽红亮，肉质酥烂，香气扑鼻',
    category: '荤菜',
    difficulty: '中等',
    cookingTime: 45,
    ingredients: [
      ['排骨', '500克'],
      ['冰糖', '20克'],
      ['葱', '适量'],
      ['姜', '适量'],
      ['蒜', '适量'],
      ['八角', '2个'],
      ['生抽', '适量'],
      ['老抽', '适量'],
      ['料酒', '适量'],
    ],
    steps: [
      ['排骨冷水下锅焯水，撇去浮沫捞出沥干', 5],
      ['锅中放油加冰糖小火炒至焦糖色', 5],
      ['放入排骨翻炒上色，加葱姜蒜八角爆香', 5],
      ['加生抽老抽料酒，倒入没过排骨的热水', 2],
      ['大火烧开后转小火炖40分钟，大火收汁', 40],
    ],
  },
  {
    name: '清炒西兰花',
    description: '清淡健康，营养丰富，色彩诱人',
    category: '素菜',
    difficulty: '简单',
    cookingTime: 10,
    ingredients: [
      ['西兰花', '1颗'],
      ['蒜', '适量'],
      ['盐', '适量'],
    ],
    steps: [
      ['西兰花掰成小朵，清水浸泡10分钟洗净', 10],
      ['烧开水加少许盐和油，焯烫西兰花1分钟捞出', 2],
      ['热锅下油，放入蒜末爆香，倒入西兰花翻炒', 3],
      ['加盐调味，淋少许清水翻炒均匀出锅', 2],
    ],
  },
  {
    name: '番茄蛋花汤',
    description: '鲜美暖胃，做法简单快速',
    category: '汤',
    difficulty: '简单',
    cookingTime: 15,
    ingredients: [
      ['番茄', '1个'],
      ['鸡蛋', '2个'],
      ['盐', '适量'],
    ],
    steps: [
      ['番茄洗净切小块，鸡蛋打散', 3],
      ['热锅少油，放入番茄炒出汁水', 4],
      ['加入清水煮开，转小火煮3分钟', 5],
      ['转圈淋入蛋液，凝固后加盐调味出锅', 2],
    ],
  },
  {
    name: '宫保鸡丁',
    description: '川菜经典，香辣微甜，花生酥脆',
    category: '荤菜',
    difficulty: '中等',
    cookingTime: 30,
    ingredients: [
      ['鸡胸肉', '300克'],
      ['花生米', '50克'],
      ['干辣椒', '适量'],
      ['花椒', '适量'],
      ['料酒', '适量'],
      ['淀粉', '适量'],
      ['醋', '适量'],
      ['生抽', '适量'],
      ['糖', '适量'],
    ],
    steps: [
      ['鸡胸肉切丁，加料酒、淀粉、盐腌制15分钟', 15],
      ['调碗汁：醋、酱油、糖、淀粉、水混合', 2],
      ['热锅下油，放干辣椒和花椒小火爆香', 2],
      ['放入鸡丁大火翻炒至变色', 5],
      ['倒入碗汁和花生米，快速翻炒均匀出锅', 3],
    ],
  },
  {
    name: '蒜蓉空心菜',
    description: '清爽蒜香，夏日必备绿叶菜',
    category: '素菜',
    difficulty: '简单',
    cookingTime: 8,
    ingredients: [
      ['空心菜', '1把'],
      ['蒜', '适量'],
      ['盐', '适量'],
    ],
    steps: [
      ['空心菜择洗干净切段，梗叶分开，蒜切末', 4],
      ['热锅下油，放入一半蒜末爆香', 1],
      ['先下菜梗大火翻炒，再下菜叶炒至变软', 2],
      ['加盐和剩余蒜末，翻炒均匀出锅', 1],
    ],
  },
  {
    name: '紫菜蛋花汤',
    description: '简单快捷，鲜美可口',
    category: '汤',
    difficulty: '简单',
    cookingTime: 10,
    ingredients: [
      ['紫菜', '10克'],
      ['鸡蛋', '1个'],
      ['葱', '适量'],
      ['香油', '适量'],
      ['盐', '适量'],
    ],
    steps: [
      ['紫菜撕碎，鸡蛋打散，葱切葱花', 2],
      ['锅中加水煮开，放入紫菜煮1分钟', 5],
      ['转圈淋入蛋液，待蛋花浮起关火', 1],
      ['加盐、少许香油和葱花调味', 1],
    ],
  },
  {
    name: '蛋炒饭',
    description: '粒粒分明，香气四溢，快速饱腹',
    category: '主食',
    difficulty: '简单',
    cookingTime: 10,
    ingredients: [
      ['米饭', '2碗'],
      ['鸡蛋', '2个'],
      ['葱', '适量'],
      ['盐', '适量'],
      ['生抽', '适量'],
    ],
    steps: [
      ['隔夜米饭拨散，鸡蛋打散，葱切葱花', 2],
      ['热锅多放油，倒入蛋液快速翻炒成碎块', 2],
      ['倒入米饭大火翻炒至粒粒分明', 5],
      ['加盐和酱油调味，撒葱花翻炒均匀出锅', 2],
    ],
  },
];

/** 为情侣空间补齐默认菜品；已存在的同名菜品会跳过，可重复执行 */
export function seedDefaultDishes(db: Database.Database, coupleSpaceId: number, createdBy: number): void {
  const findDish = db.prepare('SELECT 1 FROM dishes WHERE couple_space_id = ? AND name = ?');
  const insertDish = db.prepare(
    `INSERT INTO dishes (couple_space_id, name, description, category, difficulty, cooking_time, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  const insertStep = db.prepare(
    'INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes) VALUES (?, ?, ?, ?)'
  );

  for (const dish of DEFAULT_DISHES) {
    if (findDish.get(coupleSpaceId, dish.name)) continue;

    const { lastInsertRowid } = insertDish.run(
      coupleSpaceId, dish.name, dish.description, dish.category, dish.difficulty, dish.cookingTime, createdBy
    );
    insertIngredients(db, Number(lastInsertRowid), dish.ingredients);
    dish.steps.forEach(([description, minutes], index) => {
      insertStep.run(lastInsertRowid, index + 1, description, minutes);
    });
  }
}

function insertIngredients(db: Database.Database, dishId: number, ingredients: [string, string][]): void {
  const insert = db.prepare('INSERT INTO dish_ingredients (dish_id, name, amount) VALUES (?, ?, ?)');
  for (const [name, amount] of ingredients) insert.run(dishId, name, amount);
}

/** 为食材功能上线前写入的默认菜品补上食材 */
export function backfillDefaultIngredients(db: Database.Database): void {
  const findDishes = db.prepare(
    `SELECT dish_id FROM dishes d WHERE name = ?
     AND NOT EXISTS (SELECT 1 FROM dish_ingredients i WHERE i.dish_id = d.dish_id)`
  );
  for (const dish of DEFAULT_DISHES) {
    for (const row of findDishes.all(dish.name) as { dish_id: number }[]) {
      insertIngredients(db, row.dish_id, dish.ingredients);
    }
  }
}
