// === 技能数据表 (Gen 3, 火红/叶绿) ===
// category: 'Physical' | 'Special' (Gen3中由属性决定，这里标注方便查阅)
// 效果代码:
//   none               无附加效果
//   burn_chance:X      X%概率灼伤
//   freeze_chance:X    X%概率冰冻
//   paralyze_chance:X  X%概率麻痹
//   poison_chance:X    X%概率中毒
//   confuse_chance:X   X%概率混乱
//   flinch_chance:X    X%概率畏缩
//   stat_atk_up:X      自身攻击+X级
//   stat_def_up:X      自身防御+X级
//   stat_spa_up:X      自身特攻+X级
//   stat_spd_up:X      自身特防+X级
//   stat_spe_up:X      自身速度+X级
//   stat_atk_down:X    对方攻击-X级
//   stat_def_down:X    对方防御-X级
//   stat_spa_down:X    对方特攻-X级
//   stat_spd_down:X    对方特防-X级
//   stat_spe_down:X    对方速度-X级
//   stat_acc_down:X    对方命中-X级
//   stat_evasion_up:X  自身闪避+X级
//   heal_half          回复自身最大HP的50%
//   sleep              使对方睡眠
//   recharge           攻击后需休息一回合
//   two_turn           两回合技能(第一回合蓄力,第二回合攻击)
//   multi_hit          多段攻击(2-5次)
//   fixed_damage:X     固定伤害X
//   ohko               一击必杀(命中率=使用方等级-防守方等级+30, 最大100)
//   protect            保护(当回合免疫攻击, 连续使用成功率下降)
//   weather_rain       降雨5回合(水系威力x1.5, 火系威力x0.5, 雷电必中)
//   weather_sun        晴天5回合(火系威力x1.5, 水系威力x0.5)
//   safeguard           5回合内免疫状态异常
//   leech_seed         寄生种子(每回合扣1/8HP给施放者, 对草系无效)
//   recoil_percent:X   反弹X%伤害给自身

const MOVES = {
  // === 妙蛙种子技能 ===
  Tackle: {
    id: 'Tackle', name: '撞击', type: 'Normal', category: 'Physical',
    power: 35, accuracy: 95, pp: 35, priority: 0, effect: 'none'
  },
  Growl: {
    id: 'Growl', name: '叫声', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'stat_atk_down:1'
  },
  VineWhip: {
    id: 'VineWhip', name: '藤鞭', type: 'Grass', category: 'Physical',
    power: 35, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  PoisonPowder: {
    id: 'PoisonPowder', name: '毒粉', type: 'Poison', category: 'Status',
    power: 0, accuracy: 75, pp: 35, priority: 0, effect: 'poison'
  },
  RazorLeaf: {
    id: 'RazorLeaf', name: '飞叶快刀', type: 'Grass', category: 'Physical',
    power: 55, accuracy: 95, pp: 25, priority: 0, effect: 'none', high_critical: true
  },
  Growth: {
    id: 'Growth', name: '生长', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'stat_spa_up:1'
  },
  SleepPowder: {
    id: 'SleepPowder', name: '催眠粉', type: 'Grass', category: 'Status',
    power: 0, accuracy: 75, pp: 15, priority: 0, effect: 'sleep'
  },
  SolarBeam: {
    id: 'SolarBeam', name: '阳光烈焰', type: 'Grass', category: 'Special',
    power: 120, accuracy: 100, pp: 10, priority: 0, effect: 'two_turn'
  },

  // === 六尾技能 ===
  Ember: {
    id: 'Ember', name: '火花', type: 'Fire', category: 'Special',
    power: 40, accuracy: 100, pp: 25, priority: 0, effect: 'burn_chance:10'
  },
  TailWhip: {
    id: 'TailWhip', name: '摇尾巴', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'stat_def_down:1'
  },
  QuickAttack: {
    id: 'QuickAttack', name: '电光一闪', type: 'Normal', category: 'Physical',
    power: 40, accuracy: 100, pp: 30, priority: 1, effect: 'none'
  },
  ConfuseRay: {
    id: 'ConfuseRay', name: '混乱光线', type: 'Ghost', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'confuse'
  },
  Safeguard: {
    id: 'Safeguard', name: '神秘守护', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 25, priority: 0, effect: 'safeguard'
  },
  FireSpin: {
    id: 'FireSpin', name: '火焰旋涡', type: 'Fire', category: 'Special',
    power: 15, accuracy: 70, pp: 15, priority: 0, effect: 'trap'
  },
  Flamethrower: {
    id: 'Flamethrower', name: '喷射火焰', type: 'Fire', category: 'Special',
    power: 95, accuracy: 100, pp: 15, priority: 0, effect: 'burn_chance:10'
  },
  Disable: {
    id: 'Disable', name: '封印', type: 'Normal', category: 'Status',
    power: 0, accuracy: 55, pp: 20, priority: 0, effect: 'disable'
  },
  FireBlast: {
    id: 'FireBlast', name: '大字爆', type: 'Fire', category: 'Special',
    power: 120, accuracy: 85, pp: 5, priority: 0, effect: 'burn_chance:30'
  },
  Grudge: {
    id: 'Grudge', name: '怨念', type: 'Ghost', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'grudge'
  },

  // === 小磁怪技能 ===
  ThunderWave: {
    id: 'ThunderWave', name: '电磁波', type: 'Electric', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'paralyze'
  },
  ThunderShock: {
    id: 'ThunderShock', name: '电击', type: 'Electric', category: 'Special',
    power: 40, accuracy: 100, pp: 30, priority: 0, effect: 'paralyze_chance:10'
  },
  Supersonic: {
    id: 'Supersonic', name: '超音波', type: 'Normal', category: 'Status',
    power: 0, accuracy: 55, pp: 20, priority: 0, effect: 'confuse'
  },
  SonicBoom: {
    id: 'SonicBoom', name: '音波爆', type: 'Normal', category: 'Special',
    power: 0, accuracy: 90, pp: 20, priority: 0, effect: 'fixed_damage:20'
  },
  Thunderbolt: {
    id: 'Thunderbolt', name: '十万伏特', type: 'Electric', category: 'Special',
    power: 95, accuracy: 100, pp: 15, priority: 0, effect: 'paralyze_chance:10'
  },
  Screech: {
    id: 'Screech', name: '刺耳声', type: 'Normal', category: 'Status',
    power: 0, accuracy: 85, pp: 40, priority: 0, effect: 'stat_def_down:2'
  },
  ZapCannon: {
    id: 'ZapCannon', name: '电磁炮', type: 'Electric', category: 'Special',
    power: 100, accuracy: 50, pp: 5, priority: 0, effect: 'paralyze_chance:100'
  },
  LockOn: {
    id: 'LockOn', name: '锁定', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'lock_on'
  },
  TriAttack: {
    id: 'TriAttack', name: '三重攻击', type: 'Normal', category: 'Special',
    power: 80, accuracy: 100, pp: 10, priority: 0, effect: 'tri_attack'
  },

  // === 杰尼龟技能 ===
  Bubble: {
    id: 'Bubble', name: '泡沫', type: 'Water', category: 'Special',
    power: 20, accuracy: 100, pp: 30, priority: 0, effect: 'stat_spe_down:1'
  },
  Withdraw: {
    id: 'Withdraw', name: '缩入壳中', type: 'Water', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'stat_def_up:1'
  },
  Bite: {
    id: 'Bite', name: '咬住', type: 'Normal', category: 'Physical',
    power: 60, accuracy: 100, pp: 25, priority: 0, effect: 'flinch_chance:30'
  },
  WaterGun: {
    id: 'WaterGun', name: '水枪', type: 'Water', category: 'Special',
    power: 40, accuracy: 100, pp: 25, priority: 0, effect: 'none'
  },
  SkullBash: {
    id: 'SkullBash', name: '火箭头锤', type: 'Normal', category: 'Physical',
    power: 100, accuracy: 100, pp: 15, priority: 0, effect: 'two_turn', stat_def_up: 1
  },
  Protect: {
    id: 'Protect', name: '保护', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 3, effect: 'protect'
  },
  RainDance: {
    id: 'RainDance', name: '求雨', type: 'Water', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'weather_rain'
  },
  HydroPump: {
    id: 'HydroPump', name: '水炮', type: 'Water', category: 'Special',
    power: 120, accuracy: 80, pp: 5, priority: 0, effect: 'none'
  },

  // === 小海狮技能 ===
  Headbutt: {
    id: 'Headbutt', name: '头锤', type: 'Normal', category: 'Physical',
    power: 70, accuracy: 100, pp: 15, priority: 0, effect: 'flinch_chance:30'
  },
  AuroraBeam: {
    id: 'AuroraBeam', name: '极光束', type: 'Ice', category: 'Special',
    power: 65, accuracy: 100, pp: 20, priority: 0, effect: 'stat_atk_down:1'
  },
  Rest: {
    id: 'Rest', name: '睡觉', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'heal_full_sleep'
  },
  TakeDown: {
    id: 'TakeDown', name: '猛撞', type: 'Normal', category: 'Physical',
    power: 90, accuracy: 85, pp: 20, priority: 0, effect: 'recoil_percent:25'
  },
  IceBeam: {
    id: 'IceBeam', name: '冰冻光束', type: 'Ice', category: 'Special',
    power: 95, accuracy: 100, pp: 10, priority: 0, effect: 'freeze_chance:10'
  },
  Blizzard: {
    id: 'Blizzard', name: '暴风雪', type: 'Ice', category: 'Special',
    power: 120, accuracy: 70, pp: 5, priority: 0, effect: 'freeze_chance:10'
  },
  SheerCold: {
    id: 'SheerCold', name: '绝对零度', type: 'Ice', category: 'Special',
    power: 0, accuracy: 30, pp: 5, priority: 0, effect: 'ohko'
  },

  // === 尼多兰技能 ===
  Scratch: {
    id: 'Scratch', name: '抓', type: 'Normal', category: 'Physical',
    power: 40, accuracy: 100, pp: 35, priority: 0, effect: 'none'
  },
  PoisonSting: {
    id: 'PoisonSting', name: '毒针', type: 'Poison', category: 'Physical',
    power: 15, accuracy: 100, pp: 35, priority: 0, effect: 'poison_chance:30'
  },
  FurySwipes: {
    id: 'FurySwipes', name: '乱抓', type: 'Normal', category: 'Physical',
    power: 18, accuracy: 80, pp: 15, priority: 0, effect: 'multi_hit'
  },
  Flatter: {
    id: 'Flatter', name: '奉承', type: 'Dark', category: 'Status',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'stat_spa_up_confuse:1'
  },
  Crunch: {
    id: 'Crunch', name: '咬碎', type: 'Dark', category: 'Physical',
    power: 80, accuracy: 100, pp: 15, priority: 0, effect: 'stat_def_down:1_chance:20'
  },
  HelpingHand: {
    id: 'HelpingHand', name: '帮助', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 5, effect: 'none' // 双打技能, 单打无效果
  },
  PoisonFang: {
    id: 'PoisonFang', name: '毒液牙', type: 'Poison', category: 'Physical',
    power: 50, accuracy: 100, pp: 15, priority: 0, effect: 'poison_chance:30'
  },

  // === 比比鸟(Pidgey #016)技能 ===
  Gust: {
    id: 'Gust', name: '起风', type: 'Flying', category: 'Physical',
    power: 40, accuracy: 100, pp: 35, priority: 0, effect: 'none'
  },
  SandAttack: {
    id: 'SandAttack', name: '泼沙', type: 'Ground', category: 'Status',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'stat_acc_down:1'
  },
  Whirlwind: {
    id: 'Whirlwind', name: '吹飞', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: -5, effect: 'none' // 单打无效果(无替补换人)
  },
  WingAttack: {
    id: 'WingAttack', name: '翅膀攻击', type: 'Flying', category: 'Physical',
    power: 60, accuracy: 100, pp: 35, priority: 0, effect: 'none'
  },
  Agility: {
    id: 'Agility', name: '高速移动', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'stat_spe_up:2'
  },
  MirrorMove: {
    id: 'MirrorMove', name: '鹦鹉学舌', type: 'Flying', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'mirror_move'
  },
  FeatherDance: {
    id: 'FeatherDance', name: '羽毛舞', type: 'Flying', category: 'Status',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'stat_atk_down:2'
  },
  SkyAttack: {
    id: 'SkyAttack', name: '神鸟', type: 'Flying', category: 'Physical',
    power: 140, accuracy: 90, pp: 5, priority: 0, effect: 'two_turn', high_critical: true
  },

  // === 大舌贝技能 ===
  IcicleSpear: {
    id: 'IcicleSpear', name: '冰针', type: 'Ice', category: 'Physical',
    power: 10, accuracy: 100, pp: 30, priority: 0, effect: 'multi_hit'
  },
  Clamp: {
    id: 'Clamp', name: '夹击', type: 'Water', category: 'Physical',
    power: 35, accuracy: 75, pp: 10, priority: 0, effect: 'trap'
  },
  Leer: {
    id: 'Leer', name: '瞪眼', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'stat_def_down:1'
  },
  DoubleEdge: {
    id: 'DoubleEdge', name: '舍身冲撞', type: 'Normal', category: 'Physical',
    power: 120, accuracy: 100, pp: 15, priority: 0, effect: 'recoil_percent:33'
  },
  Spikes: {
    id: 'Spikes', name: '撒菱', type: 'Ground', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'spikes'
  },

  // === 通用变化类技能(辅助) ===
  // 确保所有技能都有对应数据
};

window.Moves = MOVES;
