// === 道具数据模块 ===
// 定义4种道具及其效果、掉率

var ItemData = {
  // 道具类型定义
  ITEMS: {
    small_potion: {
      id: 'small_potion',
      name: '小恢复药',
      icon: 'assets/items/Small Potion.png',
      desc: '恢复单个小精灵1/4血量（25%）',
      // 战斗前使用：恢复选中精灵25%血量
      healRatio: 0.25,
      canRevive: false,
      // 掉落配置：哪些难度掉落
      dropDifficulties: ['easy'],
      dropRate: 0.35, // 35%掉落率
    },
    large_potion: {
      id: 'large_potion',
      name: '大恢复药',
      icon: 'assets/items/Large Potion.png',
      desc: '恢复单个小精灵全部血量',
      healRatio: 1.0, // 恢复满血
      canRevive: false,
      dropDifficulties: ['normal'],
      dropRate: 0.30, // 30%掉落率
    },
    revive_elixir: {
      id: 'revive_elixir',
      name: '复活药剂',
      icon: 'assets/items/Revive Elixir.png',
      desc: '复活已阵亡的小精灵并恢复一半血量',
      healRatio: 0.5, // 复活后恢复50%血量
      canRevive: true,
      dropDifficulties: ['normal', 'hard'],
      dropRate: 0.18, // 18%掉落率
    },
    mega_emblem: {
      id: 'mega_emblem',
      name: 'Mega进化徽记',
      icon: 'assets/items/Mega Evolution Emblem.png',
      desc: '使已最高形态的特定小精灵阵亡后Mega进化，满血参与下一回合战斗（战后恢复原形态并空血）',
      healRatio: 0,
      canRevive: false,
      megaEvolution: true,
      dropDifficulties: ['hard'],
      dropRate: 0.18, // 18%掉落率
    },
    champion_credential: {
      id: 'champion_credential',
      name: '巅峰冠军凭证',
      icon: 'assets/items/champion-credential.png',
      desc: '击败小茂后获得的至高荣誉凭证，持有后方可参加巅峰锦标赛（可使用3次）',
      healRatio: 0,
      canRevive: false,
      isCredential: true,
      dropDifficulties: [], // 不参与普通掉落，仅击败小茂获得
      dropRate: 0,
    },
  },

  // 道具图标列表（用于抽奖页面展示）
  ITEM_LIST: null,

  // 初始化
  init() {
    if (this.ITEM_LIST) return;
    this.ITEM_LIST = Object.values(this.ITEMS);
  },

  // 根据难度获取可掉落的道具列表
  getDroppableItems(difficulty) {
    this.init();
    return this.ITEM_LIST.filter(item =>
      item.dropDifficulties && item.dropDifficulties.includes(difficulty)
    );
  },

  // 根据难度抽奖道具
  drawItem(difficulty) {
    const droppable = this.getDroppableItems(difficulty);
    if (droppable.length === 0) return null;

    // 按掉率独立判定，从高到低检查
    // 先打乱顺序避免总是优先掉前面的
    const shuffled = [...droppable].sort(() => Math.random() - 0.5);
    for (const item of shuffled) {
      if (Math.random() < item.dropRate) {
        return item;
      }
    }
    // 都没掉，有70%几率掉第一个（保底感）
    if (Math.random() < 0.7) {
      return shuffled[0];
    }
    return null;
  },

  // 获取道具信息
  getItem(itemId) {
    return this.ITEMS[itemId] || null;
  },
};

window.ItemData = ItemData;
