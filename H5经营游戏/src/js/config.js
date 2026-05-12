var rabbitPath = "./src/rabbit.png";
var squirrelPath = "./src/squirrel.png";
var ARK_API_KEY_DEFAULT = "";

var appleTypes = [
  { name: "维纳斯黄金苹果", price: 13, cost: 7.0, image: "./src/gold.png", minPrice: 9.5, maxPrice: 13, premiumPrice: "10–13" },
  { name: "花牛苹果", price: 11, cost: 6.0, image: "./src/huaniu.png", minPrice: 8.5, maxPrice: 11, premiumPrice: "9–11" },
  { name: "红富士苹果", price: 9, cost: 4.5, image: "./src/redfushi.png", minPrice: 5.8, maxPrice: 9, normalPrice: "5.5–6.5", premiumPrice: "7–9" },
  { name: "嘎啦苹果", price: 7, cost: 3.5, image: "./src/gala.png", minPrice: 4.5, maxPrice: 7 },
  { name: "国光苹果", price: 5, cost: 2.0, image: "./src/guoguang.png", minPrice: 3.5, maxPrice: 5 },
  { name: "红星苹果", price: 4.0, cost: 1.5, image: "./src/redstar.png", minPrice: 2.0, maxPrice: 4.0, mainstreamPrice: "2.5–3.5" },
  { name: "青苹果", price: 3.0, cost: 1.0, image: "./src/cyan.png", minPrice: 1.8, maxPrice: 3.0, mainstreamPrice: "2.0–2.8" }
];

/* AI生成代码开始 - 客户群体配置数据（5种客户类型的价格偏好和行为模型） */
var customerGroups = {
  '老人': {
    name: '精明老人',
    pricePreference: '低价',
    priceRange: [0, 5],
    packPreference: '实惠',
    packTypes: ['塑料袋'],
    volumeMultiplier: 2.0,
    description: '对价格极度敏感，觉得贵了绝对不买。'
  },
  '学生': {
    name: '学生/打工人',
    pricePreference: '中低',
    priceRange: [5, 7],
    packPreference: '实惠/标准',
    packTypes: ['塑料袋', '普通纸盒包装'],
    volumeMultiplier: 1.5,
    description: '追求性价比，太贵的吃不起，太土的不买。'
  },
  '家庭': {
    name: '家庭主妇',
    pricePreference: '中价',
    priceRange: [5, 9],
    packPreference: '标准',
    packTypes: ['普通纸盒包装'],
    volumeMultiplier: 1.2,
    description: '需要品质好，包装要整洁，价格适中。'
  },
  '白领': {
    name: '高端白领',
    pricePreference: '高价',
    priceRange: [9, 100],
    packPreference: '精致',
    packTypes: ['精致纸盒包装'],
    volumeMultiplier: 0.8,
    description: '只买贵的，不买对的。觉得便宜没好货。'
  },
  '企业': {
    name: '企业采购',
    pricePreference: '不限',
    priceRange: [0, 100],
    packPreference: '高端',
    packTypes: ['精致纸盒包装'],
    volumeMultiplier: 3.0,
    description: '稀有群体。只要包装好，价格不敏感，量大。'
  }
};
/* AI生成代码结束 */

var channels = {
  '线下': {
    name: '线下摆摊',
    fixedCost: 0,
    baseVolume: 180,
    description: '适合所有群体，无额外加成。'
  },
  '团购': {
    name: '社区团购',
    fixedCost: 50,
    baseVolume: 250,
    description: '流量大，适合走量（老人/家庭）。'
  },
  '直播': {
    name: '网红直播',
    fixedCost: 150,
    baseVolume: 300,
    description: '流量巨大，但固定成本高，适合高单价或爆单。'
  }
};

var packTypeMap = {
  '塑料袋': '实惠',
  '普通纸盒包装': '标准',
  '精致纸盒包装': '高端'
};

/* AI生成代码开始 - 三关游戏关卡配置（包含基础参数、可选选项和事件池） */
var levels = {
  1: {
    title: "Level 1 斜率理解",
    targetProfit: 60,
    base: { F: 120, D0: 100, p0: 6, alpha: 10, beta: 10, stock: 180 },
    appleTypes: appleTypes,
    packs: ["塑料袋","普通纸盒包装","精致纸盒包装"],
    channels: ["线下"],
    markets: [0,1,2],
    eventPools: [
      ["周末集市开张，游客扎堆但特别比价。", "早市人稀，午后突然涌来旅行团。", "隔壁摊喇叭促销，整条街都在比价。", "阳光太好，拍照打卡的人顺便买两箱。"],
      ["有顾客砍价：「便宜一块多拿一箱！」", "幼儿园亲子活动路过，家长批量询价。", "突然刮风，客流减半，剩下都是老客户。", "短视频博主路过，可能带来一波关注。"],
      ["收摊前一小时，出现「扫货潮」。", "城管提醒规范摆放，你多花 10 分钟整理摊位。", "老客户介绍新客，口碑小爆发。", "苹果卖相特别好，路人忍不住停下来问价。"]
    ]
  },
  2: {
    title: "Level 2 盈亏平衡",
    targetProfit: 100,
    base: { F: 180, D0: 120, p0: 7, alpha: 12, beta: 12, stock: 250 },
    appleTypes: appleTypes,
    packs: ["塑料袋","普通纸盒包装","精致纸盒包装"],
    channels: ["线下","团购"],
    markets: [0,1,2],
    eventPools: [
      ["阴雨连绵，纸箱受潮，运输费暗中上涨。", "团购平台发来「雨天补贴」活动邀请。", "冷链车晚点了，部分客户改约明天。", "社区群里有人质疑苹果甜度，需要耐心解释。"],
      ["团购团长催单：要准时、要足秤。", "突然放晴，线下客流和线上下单一起涨。", "竞品果园降价冲量，客户开始犹豫。", "超市采购来询价，量大但压价狠。"],
      ["傍晚出现「拼单高峰」，手机响个不停。", "有客户要求试吃，你得切几个展示。", "冷链包装获好评，复购咨询增多。", "临时加开自提点，多了一笔场地费。"]
    ]
  },
  3: {
    title: "Level 3 综合优化",
    targetProfit: 180,
    base: { F: 250, D0: 150, p0: 8, alpha: 14, beta: 10, stock: 300 },
    appleTypes: appleTypes,
    packs: ["塑料袋","普通纸盒包装","精致纸盒包装"],
    channels: ["线下","团购","直播"],
    markets: [0,1,2],
    eventPools: [
      ["助农专题直播预热，观众在评论区问价。", "公益组织联系：希望优先保障困难户订单。", "快递爆仓预警，发货时效面临考验。", "天气闷热，苹果需加快周转。"],
      ["竞品直播间喊「全网最低价」，压力山大。", "老客在粉丝群发好评，带来私域订单。", "包装耗材涨价，利润空间被挤压。", "有网红想联名礼盒，但要你先垫资打样。"],
      ["周末集市 + 直播双线并行，场面火爆。", "暴雨预警，你可能要承担部分损耗风险。", "学校食堂来谈集中采购，量大利薄。", "收官回合：口碑和利润都要盯紧。"]
    ]
  }
};
/* AI生成代码结束 */

/* AI生成代码开始 - 突发事件配置（每关6个随机事件，影响销量或成本） */
var SCENE_TWISTS = {
  1: [
    { text: "🎉 研学团路过，多订 6 箱！", demand: 6 },
    { text: "🌧️ 阵雨，客流略减。", demand: -5 },
    { text: "📱 路人拍短视频，咨询 +8。", demand: 8 },
    { text: "🐝 蜂箱旁摊位被投诉，折腾半天。", demand: -3, F: 15 },
    { text: "🎁 老客户带新客，多卖 5 箱。", demand: 5 },
    { text: "☀️ 暴晒，你愿意多给试吃，成本 +10。", demand: 4, F: 10 }
  ],
  2: [
    { text: "🚚 冷链临时加价，固定成本 +20。", F: 20 },
    { text: "🛒 团长帮你推了一波，+7 单。", demand: 7 },
    { text: "⭐ 一条差评被顶上来，-6 单。", demand: -6 },
    { text: "🧾 平台发券引流，+10 单。", demand: 10 },
    { text: "📦 包装破损理赔，固定成本 +25。", F: 25 },
    { text: "🌈 天气转好，自提点排队，+5 单。", demand: 5 }
  ],
  3: [
    { text: "🔥 直播流量暴涨，+12 单。", demand: 12 },
    { text: "💬 弹幕质疑价格，-8 单。", demand: -8 },
    { text: "🍎 果径分级失误，赔偿 +15 成本。", F: 15 },
    { text: "🏆 助农报道上本地新闻，+9 单。", demand: 9 },
    { text: "⚡ 限时秒杀活动，多 6 单但多耗 12 元物料。", demand: 6, F: 12 },
    { text: "🌙 夜场加播，多 4 单，场地 +18。", demand: 4, F: 18 }
  ]
};
/* AI生成代码结束 */
