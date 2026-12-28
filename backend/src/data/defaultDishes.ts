import type Database from 'better-sqlite3';

interface DefaultDish {
  name: string;
  /** assets/dishes 下的照片文件名，不含扩展名 */
  photo: string;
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
    photo: 'tomato-egg',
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
    name: '清炒西兰花',
    photo: 'broccoli',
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
    photo: 'tomato-soup',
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
    photo: 'kungpao',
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
    photo: 'greens',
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
    photo: 'seaweed-soup',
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
    photo: 'fried-rice',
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
  {
    name: '红烧肉',
    photo: 'braised-pork',
    description: '肥而不腻，汤汁拿来拌饭',
    category: '荤菜',
    difficulty: '中等',
    cookingTime: 75,
    ingredients: [
      ['五花肉', '500克'],
      ['冰糖', '25克'],
      ['葱', '2根'],
      ['姜', '4片'],
      ['八角', '2个'],
      ['桂皮', '1小块'],
      ['生抽', '2勺'],
      ['老抽', '1勺'],
      ['料酒', '3勺'],
    ],
    steps: [
      ['五花肉切成 3 厘米方块，冷水下锅加料酒煮开，捞出洗净沥干', 10],
      ['小火把冰糖炒成焦糖色，下肉块翻炒裹匀', 5],
      ['放葱、姜、八角、桂皮炒香，加生抽、老抽和料酒', 3],
      ['倒入没过肉的热水，烧开后转小火盖盖炖', 50],
      ['开大火收汁，汤汁能挂在肉上就关火', 7],
    ],
  },
  {
    name: '糖醋排骨',
    photo: 'sweet-sour-ribs',
    description: '酸甜酱汁裹得亮亮的',
    category: '荤菜',
    difficulty: '中等',
    cookingTime: 50,
    ingredients: [
      ['排骨', '500克'],
      ['冰糖', '30克'],
      ['香醋', '3勺'],
      ['生抽', '2勺'],
      ['老抽', '半勺'],
      ['料酒', '2勺'],
      ['姜', '3片'],
      ['白芝麻', '适量'],
    ],
    steps: [
      ['排骨冷水下锅，加姜片和料酒煮开，捞出洗净沥干', 8],
      ['锅里少放油，把排骨煎到两面微黄后盛出', 6],
      ['小火把冰糖炒成焦糖色，倒回排骨翻匀', 4],
      ['加生抽、老抽、2 勺醋和没过排骨的热水，小火焖', 25],
      ['大火收汁，临出锅再淋 1 勺醋，撒白芝麻', 5],
    ],
  },
  {
    name: '黑椒牛柳',
    photo: 'pepper-beef',
    description: '彩椒脆，牛肉嫩，黑椒够香',
    category: '荤菜',
    difficulty: '中等',
    cookingTime: 25,
    ingredients: [
      ['牛里脊', '300克'],
      ['彩椒', '1个'],
      ['洋葱', '半个'],
      ['黑胡椒碎', '1勺'],
      ['蚝油', '1勺'],
      ['生抽', '1勺'],
      ['淀粉', '1勺'],
      ['黄油', '10克'],
    ],
    steps: [
      ['牛肉逆纹切条，加生抽、淀粉和少许油抓匀，腌 10 分钟', 12],
      ['彩椒和洋葱切条', 3],
      ['热锅大火把牛肉滑到变色，立刻盛出', 2],
      ['黄油化开，下洋葱、彩椒炒出香味', 3],
      ['倒回牛肉，加蚝油和黑胡椒碎快速翻匀出锅', 1],
    ],
  },
  {
    name: '麻婆豆腐',
    photo: 'mapo-tofu',
    description: '麻、辣、烫，三碗饭的量',
    category: '荤菜',
    difficulty: '简单',
    cookingTime: 20,
    ingredients: [
      ['嫩豆腐', '1盒'],
      ['猪肉末', '80克'],
      ['豆瓣酱', '1勺'],
      ['花椒粉', '适量'],
      ['蒜', '3瓣'],
      ['淀粉', '1勺'],
      ['生抽', '1勺'],
    ],
    steps: [
      ['豆腐切小块，放进加了盐的热水里泡着，蒜切末', 5],
      ['肉末炒散炒香，下豆瓣酱和蒜末炒出红油', 4],
      ['加半碗水和生抽煮开，放豆腐小火煮入味', 6],
      ['分两次淋入水淀粉，轻推到汤汁变稠', 2],
      ['盛出来撒花椒粉', 1],
    ],
  },
  {
    name: '大盘鸡',
    photo: 'chicken-stew',
    description: '土豆吸满汤汁，剩下的拌面',
    category: '荤菜',
    difficulty: '中等',
    cookingTime: 55,
    ingredients: [
      ['鸡腿肉', '600克'],
      ['土豆', '2个'],
      ['彩椒', '1个'],
      ['干辣椒', '6个'],
      ['八角', '2个'],
      ['姜', '4片'],
      ['蒜', '5瓣'],
      ['豆瓣酱', '1勺'],
      ['生抽', '2勺'],
      ['冰糖', '10克'],
    ],
    steps: [
      ['鸡肉剁块焯水，土豆切滚刀块，彩椒切片', 12],
      ['小火炒化冰糖，下鸡块翻炒上色', 5],
      ['放姜、蒜、干辣椒、八角和豆瓣酱炒香', 3],
      ['加生抽和没过鸡肉的热水，中火炖 15 分钟', 15],
      ['下土豆再炖到软糯，放彩椒翻匀收汁', 18],
    ],
  },
  {
    name: '油焖大虾',
    photo: 'prawns',
    description: '虾油是精华，记得吮手指',
    category: '荤菜',
    difficulty: '简单',
    cookingTime: 20,
    ingredients: [
      ['大虾', '400克'],
      ['姜', '3片'],
      ['葱', '2根'],
      ['生抽', '1勺'],
      ['料酒', '2勺'],
      ['糖', '1勺'],
      ['番茄酱', '1勺'],
    ],
    steps: [
      ['虾去头留用，剥壳留尾，开背去虾线', 8],
      ['热油小火煎虾头，压出虾油后把虾头捞掉', 3],
      ['下葱姜和虾，煎到两面变红', 3],
      ['加料酒、生抽、糖、番茄酱和 3 勺水，盖盖焖', 3],
      ['开盖收汁，虾身裹满酱汁就好', 2],
    ],
  },
  {
    name: '清蒸鲈鱼',
    photo: 'steamed-bass',
    description: '只要火候对，几乎不会失手',
    category: '荤菜',
    difficulty: '中等',
    cookingTime: 25,
    ingredients: [
      ['鲈鱼', '1条'],
      ['姜', '1块'],
      ['葱', '3根'],
      ['蒸鱼豉油', '3勺'],
      ['料酒', '1勺'],
    ],
    steps: [
      ['鲈鱼处理干净，两面划几刀，抹料酒，塞姜片腌一会儿', 10],
      ['葱切细丝泡进冷水里，会自己卷起来', 2],
      ['水开后把鱼放进去，大火蒸 8 分钟，关火再焖 2 分钟', 10],
      ['倒掉盘里的水，铺葱丝，淋蒸鱼豉油', 1],
      ['烧一勺热油，浇在葱丝上', 1],
    ],
  },
  {
    name: '香烤鸡翅',
    photo: 'wings',
    description: '外皮焦香，追剧刚好',
    category: '荤菜',
    difficulty: '简单',
    cookingTime: 40,
    ingredients: [
      ['鸡翅中', '10个'],
      ['生抽', '2勺'],
      ['蚝油', '1勺'],
      ['蜂蜜', '1勺'],
      ['蒜', '3瓣'],
      ['黑胡椒', '适量'],
      ['孜然', '适量'],
    ],
    steps: [
      ['鸡翅两面划两刀，加生抽、蚝油、蒜末和黑胡椒抓匀，腌 15 分钟', 18],
      ['空气炸锅 180 度烤 12 分钟（烤箱 200 度 18 分钟）', 12],
      ['翻面刷一层蜂蜜，撒孜然', 2],
      ['再烤 6 分钟，烤到表面焦黄', 6],
    ],
  },
  {
    name: '小炒黄牛肉',
    photo: 'celery-beef',
    description: '大火快炒，香芹提味',
    category: '荤菜',
    difficulty: '中等',
    cookingTime: 20,
    ingredients: [
      ['牛肉', '250克'],
      ['香芹', '1把'],
      ['小米辣', '5个'],
      ['蒜', '3瓣'],
      ['生抽', '1勺'],
      ['蚝油', '1勺'],
      ['淀粉', '1勺'],
    ],
    steps: [
      ['牛肉逆纹切薄片，加生抽、淀粉和少许油抓匀', 8],
      ['香芹切段，小米辣和蒜切碎', 4],
      ['锅烧到冒烟再下油，牛肉滑到变色盛出', 2],
      ['炒香蒜和小米辣，下香芹炒断生', 2],
      ['倒回牛肉，加蚝油大火翻匀', 1],
    ],
  },
  {
    name: '回锅肉',
    photo: 'twice-cooked-pork',
    description: '先煮后炒，边缘微微卷起',
    category: '荤菜',
    difficulty: '中等',
    cookingTime: 40,
    ingredients: [
      ['五花肉', '300克'],
      ['青椒', '3个'],
      ['蒜苗', '2根'],
      ['豆瓣酱', '1勺'],
      ['姜', '3片'],
      ['料酒', '1勺'],
      ['糖', '半勺'],
    ],
    steps: [
      ['整块五花肉加姜和料酒煮到筷子能扎透，放凉', 25],
      ['肉切薄片，青椒、蒜苗切段', 4],
      ['不放油，把肉片煸到出油、边缘卷起', 5],
      ['把肉拨到一边，下豆瓣酱炒出红油，加糖', 2],
      ['放青椒和蒜苗，大火炒断生', 2],
    ],
  },
  {
    name: '口水鸡',
    photo: 'chicken-chili',
    description: '凉着吃，红油拌一切',
    category: '荤菜',
    difficulty: '中等',
    cookingTime: 40,
    ingredients: [
      ['鸡腿', '2个'],
      ['辣椒油', '3勺'],
      ['生抽', '2勺'],
      ['香醋', '1勺'],
      ['糖', '1勺'],
      ['蒜', '3瓣'],
      ['花椒粉', '适量'],
      ['白芝麻', '适量'],
      ['香菜', '1根'],
      ['姜', '3片'],
    ],
    steps: [
      ['鸡腿和姜片冷水下锅，煮开后小火煮 12 分钟，关火再焖 10 分钟', 25],
      ['捞出来泡进冰水，皮会更脆', 6],
      ['蒜末、生抽、醋、糖、花椒粉和辣椒油调成汁', 3],
      ['鸡腿切块装盘，浇汁，撒芝麻和香菜', 3],
    ],
  },
  {
    name: '干锅花菜',
    photo: 'cauliflower',
    description: '焦边花菜，比肉还抢手',
    category: '素菜',
    difficulty: '简单',
    cookingTime: 20,
    ingredients: [
      ['有机花菜', '1颗'],
      ['五花肉', '80克'],
      ['干辣椒', '4个'],
      ['蒜', '4瓣'],
      ['生抽', '1勺'],
      ['蚝油', '1勺'],
    ],
    steps: [
      ['花菜掰小朵洗净，充分沥干，五花肉切薄片', 6],
      ['小火把五花肉煸到出油', 4],
      ['下干辣椒和蒜片炒香', 1],
      ['放花菜，中大火煸到边缘微焦', 7],
      ['加生抽和蚝油，翻匀出锅', 1],
    ],
  },
  {
    name: '蚝油双菇西兰花',
    photo: 'mushroom-broccoli',
    description: '鲜得不用放味精',
    category: '素菜',
    difficulty: '简单',
    cookingTime: 15,
    ingredients: [
      ['西兰花', '1颗'],
      ['蟹味菇', '1盒'],
      ['香菇', '4朵'],
      ['蚝油', '2勺'],
      ['生抽', '1勺'],
      ['淀粉', '1勺'],
      ['蒜', '3瓣'],
    ],
    steps: [
      ['西兰花掰小朵，香菇切片，蟹味菇去根', 5],
      ['西兰花在加了盐和油的开水里焯 1 分钟，围在盘边', 3],
      ['蒜末炒香，下两种菇炒到出水变软', 4],
      ['加蚝油、生抽和水淀粉，收浓后倒在中间', 2],
    ],
  },
  {
    name: '手撕包菜',
    photo: 'cabbage',
    description: '脆、香、快，十分钟上桌',
    category: '素菜',
    difficulty: '简单',
    cookingTime: 12,
    ingredients: [
      ['包菜', '半颗'],
      ['五花肉', '60克'],
      ['干辣椒', '3个'],
      ['蒜', '3瓣'],
      ['生抽', '1勺'],
      ['香醋', '1勺'],
    ],
    steps: [
      ['包菜手撕成片，洗净沥干，五花肉切薄片', 4],
      ['五花肉煸出油，下蒜和干辣椒炒香', 3],
      ['放包菜，全程大火炒到边缘微焦', 3],
      ['沿锅边淋醋，加生抽和盐翻匀', 1],
    ],
  },
  {
    name: '肉末四季豆',
    photo: 'green-beans',
    description: '拌饭、拌面都行',
    category: '素菜',
    difficulty: '简单',
    cookingTime: 20,
    ingredients: [
      ['四季豆', '300克'],
      ['猪肉末', '100克'],
      ['小米辣', '2个'],
      ['蒜', '3瓣'],
      ['橄榄菜', '1勺'],
      ['生抽', '1勺'],
    ],
    steps: [
      ['四季豆撕掉老筋，切成小丁', 5],
      ['肉末炒散炒香，盛出来', 3],
      ['四季豆用中火炒到表皮起皱，一定要炒熟', 7],
      ['下蒜、小米辣和橄榄菜炒香', 2],
      ['倒回肉末，加生抽翻匀', 1],
    ],
  },
  {
    name: '滑蛋',
    photo: 'soft-eggs',
    description: '半熟的时候就关火',
    category: '素菜',
    difficulty: '简单',
    cookingTime: 8,
    ingredients: [
      ['鸡蛋', '4个'],
      ['牛奶', '2勺'],
      ['黄油', '10克'],
      ['盐', '少许'],
    ],
    steps: [
      ['鸡蛋加牛奶和盐，打到没有蛋清块', 2],
      ['小火化开黄油，倒入蛋液，等边缘凝固', 1],
      ['用铲子慢慢往中间推，推出一层层褶皱', 2],
      ['还有一点流动时关火，用余温焖熟', 1],
    ],
  },
  {
    name: '水蒸蛋',
    photo: 'steamed-egg',
    description: '嫩得像布丁',
    category: '素菜',
    difficulty: '简单',
    cookingTime: 15,
    ingredients: [
      ['鸡蛋', '3个'],
      ['温水', '1碗'],
      ['生抽', '1勺'],
      ['香油', '少许'],
      ['葱', '1根'],
    ],
    steps: [
      ['鸡蛋打散，加入约 1.5 倍的温水和少许盐搅匀', 2],
      ['过筛一遍，撇掉浮沫', 1],
      ['盖上盘子或扎了孔的保鲜膜，水开后中小火蒸', 10],
      ['淋生抽和香油，撒葱花', 1],
    ],
  },
  {
    name: '椒盐玉米',
    photo: 'corn',
    description: '外脆里甜，越嚼越香',
    category: '素菜',
    difficulty: '简单',
    cookingTime: 15,
    ingredients: [
      ['玉米粒', '1碗'],
      ['淀粉', '3勺'],
      ['椒盐', '适量'],
    ],
    steps: [
      ['玉米粒煮 2 分钟，捞出沥干', 4],
      ['趁还有点湿，撒淀粉晃匀，每粒都裹上', 2],
      ['油温六成热，下玉米炸到浮起、外壳变硬', 5],
      ['捞出沥油，趁热撒椒盐', 1],
    ],
  },
  {
    name: '玉米排骨汤',
    photo: 'corn-ribs-soup',
    description: '清甜，适合下雨天',
    category: '汤',
    difficulty: '简单',
    cookingTime: 70,
    ingredients: [
      ['排骨', '400克'],
      ['甜玉米', '1根'],
      ['胡萝卜', '1根'],
      ['姜', '3片'],
      ['料酒', '1勺'],
      ['葱', '1根'],
    ],
    steps: [
      ['排骨冷水下锅，加料酒煮开，捞出洗净', 8],
      ['排骨和姜片放进砂锅，加足热水，小火炖 40 分钟', 40],
      ['玉米切段、胡萝卜切块，放进去再炖', 20],
      ['加盐，撒葱花', 1],
    ],
  },
  {
    name: '番茄肉酱面',
    photo: 'pasta',
    description: '一口锅搞定的约会晚餐',
    category: '主食',
    difficulty: '简单',
    cookingTime: 30,
    ingredients: [
      ['意大利面', '200克'],
      ['猪肉末', '150克'],
      ['番茄', '2个'],
      ['洋葱', '半个'],
      ['番茄酱', '2勺'],
      ['蒜', '3瓣'],
      ['黑胡椒', '适量'],
    ],
    steps: [
      ['番茄去皮切丁，洋葱和蒜切碎', 5],
      ['洋葱和蒜炒软，下肉末炒到变色', 5],
      ['加番茄丁和番茄酱，小火熬到浓稠', 12],
      ['意面按包装时间少煮 1 分钟，留半碗面汤', 9],
      ['面条倒进酱里，加一点面汤翻匀，撒黑胡椒', 2],
    ],
  },
  {
    name: '日式咖喱饭',
    photo: 'curry-rice',
    description: '第二天热一热更好吃',
    category: '主食',
    difficulty: '简单',
    cookingTime: 40,
    ingredients: [
      ['米饭', '2碗'],
      ['鸡腿肉', '200克'],
      ['土豆', '1个'],
      ['胡萝卜', '1根'],
      ['洋葱', '1个'],
      ['咖喱块', '3块'],
    ],
    steps: [
      ['鸡肉、土豆、胡萝卜、洋葱都切块', 8],
      ['先把洋葱炒到透明，再下鸡肉炒变色', 7],
      ['放土豆和胡萝卜，加水没过，中小火煮 15 分钟', 15],
      ['关火放咖喱块，搅化后再小火煮 5 分钟', 7],
      ['浇在米饭上', 1],
    ],
  },
  {
    name: '肥牛饭',
    photo: 'beef-bowl',
    description: '比外卖快，肉也更多',
    category: '主食',
    difficulty: '简单',
    cookingTime: 15,
    ingredients: [
      ['米饭', '2碗'],
      ['肥牛卷', '250克'],
      ['洋葱', '1个'],
      ['生抽', '2勺'],
      ['料酒', '2勺'],
      ['糖', '1勺'],
      ['葱', '1根'],
    ],
    steps: [
      ['洋葱切丝，肥牛用开水烫到变色捞出', 4],
      ['洋葱炒软，加生抽、料酒、糖和半碗水煮开', 5],
      ['放肥牛煮 2 分钟，让它吸满汤汁', 2],
      ['连汤一起浇在米饭上，撒葱花', 1],
    ],
  },
  {
    name: '番茄鸡蛋面',
    photo: 'tomato-noodles',
    description: '什么都不想做的时候',
    category: '主食',
    difficulty: '简单',
    cookingTime: 15,
    ingredients: [
      ['面条', '200克'],
      ['番茄', '2个'],
      ['鸡蛋', '2个'],
      ['青椒', '1个'],
      ['葱', '1根'],
      ['盐', '适量'],
    ],
    steps: [
      ['番茄切块，青椒切片，鸡蛋打散', 4],
      ['鸡蛋炒成大块盛出', 2],
      ['番茄炒出汁，加两碗水煮开', 4],
      ['下面条煮熟，放鸡蛋和青椒，加盐', 5],
    ],
  },
  {
    name: '凉拌荞麦面',
    photo: 'soba',
    description: '夏天、减脂、懒得开火',
    category: '主食',
    difficulty: '简单',
    cookingTime: 15,
    ingredients: [
      ['荞麦面', '200克'],
      ['黄瓜', '1根'],
      ['胡萝卜', '半根'],
      ['生抽', '2勺'],
      ['香醋', '1勺'],
      ['辣椒油', '1勺'],
      ['香油', '少许'],
      ['蒜', '2瓣'],
    ],
    steps: [
      ['荞麦面煮熟，过冰水沥干', 7],
      ['黄瓜切条，胡萝卜切丝焯一下', 4],
      ['蒜末、生抽、醋、辣椒油、香油调成汁', 2],
      ['全部倒在一起拌匀', 1],
    ],
  },
];

function photoUrl(photo: string): string {
  return `/photos/${photo}.jpg`;
}

/** 为情侣空间补齐默认菜品；已存在的同名菜品会跳过，可重复执行 */
export function seedDefaultDishes(db: Database.Database, coupleSpaceId: number, createdBy: number): void {
  const findDish = db.prepare('SELECT 1 FROM dishes WHERE couple_space_id = ? AND name = ?');
  const insertDish = db.prepare(
    `INSERT INTO dishes (couple_space_id, name, description, image_url, category, difficulty, cooking_time, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertStep = db.prepare(
    'INSERT INTO dish_steps (dish_id, step_number, description, duration_minutes) VALUES (?, ?, ?, ?)'
  );

  for (const dish of DEFAULT_DISHES) {
    if (findDish.get(coupleSpaceId, dish.name)) continue;

    const { lastInsertRowid } = insertDish.run(
      coupleSpaceId, dish.name, dish.description, photoUrl(dish.photo),
      dish.category, dish.difficulty, dish.cookingTime, createdBy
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

/** 以前默认菜品的照片打包在前端，按菜名匹配；改由后端提供后，给没有照片的默认菜品补上地址 */
export function backfillDefaultPhotos(db: Database.Database): void {
  const setPhoto = db.prepare("UPDATE dishes SET image_url = ? WHERE name = ? AND image_url = ''");
  for (const dish of DEFAULT_DISHES) setPhoto.run(photoUrl(dish.photo), dish.name);
  // 旧版的默认菜品，现在由糖醋排骨代替，照片一直用的是同一张
  setPhoto.run(photoUrl('sweet-sour-ribs'), '红烧排骨');
}
