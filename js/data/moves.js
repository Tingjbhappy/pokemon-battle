// === 技能数据表 (Gen 3, 火红/叶绿) ===
// 共188个技能, 覆盖第一世代151只宝可梦的升级配招
// 种族值来源: PokeAPI

const MOVES = {
  SweetScent: {
    id: 'SweetScent', name: '甜甜香气', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Growth: {
    id: 'Growth', name: '生长', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Synthesis: {
    id: 'Synthesis', name: '光合作用', type: 'Grass', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  SolarBeam: {
    id: 'SolarBeam', name: '日光束', type: 'Grass', category: 'Special',
    power: 120, accuracy: 100, pp: 10, priority: 0, effect: 'two_turn'
  },
  Flamethrower: {
    id: 'Flamethrower', name: '喷射火焰', type: 'Fire', category: 'Special',
    power: 90, accuracy: 100, pp: 15, priority: 0, effect: 'burn_chance:10'
  },
  Slash: {
    id: 'Slash', name: '劈开', type: 'Normal', category: 'Physical',
    power: 70, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  DragonRage: {
    id: 'DragonRage', name: '龙之怒', type: 'Dragon', category: 'Special',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  FireSpin: {
    id: 'FireSpin', name: '火焰旋涡', type: 'Fire', category: 'Special',
    power: 35, accuracy: 85, pp: 15, priority: 0, effect: 'none'
  },
  WingAttack: {
    id: 'WingAttack', name: '翅膀攻击', type: 'Flying', category: 'Physical',
    power: 60, accuracy: 100, pp: 35, priority: 0, effect: 'none'
  },
  Protect: {
    id: 'Protect', name: '守住', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 4, effect: 'none'
  },
  RainDance: {
    id: 'RainDance', name: '求雨', type: 'Water', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'weather_rain'
  },
  SkullBash: {
    id: 'SkullBash', name: '火箭头锤', type: 'Normal', category: 'Physical',
    power: 130, accuracy: 100, pp: 10, priority: 0, effect: 'two_turn'
  },
  HydroPump: {
    id: 'HydroPump', name: '水炮', type: 'Water', category: 'Special',
    power: 110, accuracy: 80, pp: 5, priority: 0, effect: 'none'
  },
  Tackle: {
    id: 'Tackle', name: '撞击', type: 'Normal', category: 'Physical',
    power: 40, accuracy: 100, pp: 35, priority: 0, effect: 'none'
  },
  StringShot: {
    id: 'StringShot', name: '吐丝', type: 'Bug', category: 'Status',
    power: 0, accuracy: 95, pp: 40, priority: 0, effect: 'none'
  },
  Harden: {
    id: 'Harden', name: '变硬', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  Gust: {
    id: 'Gust', name: '起风', type: 'Flying', category: 'Physical',
    power: 40, accuracy: 100, pp: 35, priority: 0, effect: 'none'
  },
  Psybeam: {
    id: 'Psybeam', name: '幻象光线', type: 'Psychic', category: 'Special',
    power: 65, accuracy: 100, pp: 20, priority: 0, effect: 'confuse'
  },
  Safeguard: {
    id: 'Safeguard', name: '神秘守护', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 25, priority: 0, effect: 'safeguard'
  },
  SilverWind: {
    id: 'SilverWind', name: '银色旋风', type: 'Bug', category: 'Physical',
    power: 60, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  PoisonSting: {
    id: 'PoisonSting', name: '毒针', type: 'Poison', category: 'Physical',
    power: 15, accuracy: 100, pp: 35, priority: 0, effect: 'poison_chance:10'
  },
  Pursuit: {
    id: 'Pursuit', name: '追打', type: 'Dark', category: 'Special',
    power: 40, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  PinMissile: {
    id: 'PinMissile', name: '飞弹针', type: 'Bug', category: 'Physical',
    power: 25, accuracy: 95, pp: 20, priority: 0, effect: 'none'
  },
  Agility: {
    id: 'Agility', name: '高速移动', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  Endeavor: {
    id: 'Endeavor', name: '蛮干', type: 'Normal', category: 'Physical',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  FeatherDance: {
    id: 'FeatherDance', name: '羽毛舞', type: 'Flying', category: 'Status',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  MirrorMove: {
    id: 'MirrorMove', name: '鹦鹉学舌', type: 'Flying', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'mirror_move'
  },
  FocusEnergy: {
    id: 'FocusEnergy', name: '聚气', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  SuperFang: {
    id: 'SuperFang', name: '愤怒门牙', type: 'Normal', category: 'Physical',
    power: 0, accuracy: 90, pp: 10, priority: 0, effect: 'none'
  },
  ScaryFace: {
    id: 'ScaryFace', name: '可怕面孔', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  AerialAce: {
    id: 'AerialAce', name: '燕返', type: 'Flying', category: 'Physical',
    power: 60, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  DrillPeck: {
    id: 'DrillPeck', name: '啄钻', type: 'Flying', category: 'Physical',
    power: 80, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Stockpile: {
    id: 'Stockpile', name: '蓄力', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  SpitUp: {
    id: 'SpitUp', name: '喷出', type: 'Normal', category: 'Physical',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Swallow: {
    id: 'Swallow', name: '吞下', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Haze: {
    id: 'Haze', name: '黑雾', type: 'Ice', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  Thunderbolt: {
    id: 'Thunderbolt', name: '十万伏特', type: 'Electric', category: 'Special',
    power: 90, accuracy: 100, pp: 15, priority: 0, effect: 'paralyze_chance:10'
  },
  Thunder: {
    id: 'Thunder', name: '打雷', type: 'Electric', category: 'Special',
    power: 110, accuracy: 70, pp: 10, priority: 0, effect: 'paralyze_chance:10'
  },
  LightScreen: {
    id: 'LightScreen', name: '光墙', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  TailWhip: {
    id: 'TailWhip', name: '摇尾巴', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  ThunderShock: {
    id: 'ThunderShock', name: '电击', type: 'Electric', category: 'Special',
    power: 40, accuracy: 100, pp: 30, priority: 0, effect: 'paralyze_chance:10'
  },
  QuickAttack: {
    id: 'QuickAttack', name: '电光一闪', type: 'Normal', category: 'Physical',
    power: 40, accuracy: 100, pp: 30, priority: 1, effect: 'none'
  },
  Swift: {
    id: 'Swift', name: '高速星星', type: 'Normal', category: 'Physical',
    power: 60, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  FurySwipes: {
    id: 'FurySwipes', name: '乱抓', type: 'Normal', category: 'Physical',
    power: 18, accuracy: 80, pp: 15, priority: 0, effect: 'none'
  },
  SandTomb: {
    id: 'SandTomb', name: '流沙深渊', type: 'Ground', category: 'Physical',
    power: 35, accuracy: 85, pp: 15, priority: 0, effect: 'none'
  },
  Sandstorm: {
    id: 'Sandstorm', name: '沙暴', type: 'Rock', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  HelpingHand: {
    id: 'HelpingHand', name: '帮助', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 5, effect: 'none'
  },
  Flatter: {
    id: 'Flatter', name: '吹捧', type: 'Dark', category: 'Status',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'confuse'
  },
  Crunch: {
    id: 'Crunch', name: '咬碎', type: 'Dark', category: 'Special',
    power: 80, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  BodySlam: {
    id: 'BodySlam', name: '泰山压顶', type: 'Normal', category: 'Physical',
    power: 85, accuracy: 100, pp: 15, priority: 0, effect: 'paralyze_chance:10'
  },
  Superpower: {
    id: 'Superpower', name: '蛮力', type: 'Fighting', category: 'Physical',
    power: 120, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  FuryAttack: {
    id: 'FuryAttack', name: '乱击', type: 'Normal', category: 'Physical',
    power: 15, accuracy: 85, pp: 20, priority: 0, effect: 'none'
  },
  HornDrill: {
    id: 'HornDrill', name: '角钻', type: 'Normal', category: 'Physical',
    power: 0, accuracy: 30, pp: 5, priority: 0, effect: 'ohko'
  },
  Peck: {
    id: 'Peck', name: '啄', type: 'Flying', category: 'Physical',
    power: 35, accuracy: 100, pp: 35, priority: 0, effect: 'none'
  },
  Thrash: {
    id: 'Thrash', name: '大闹一番', type: 'Normal', category: 'Physical',
    power: 120, accuracy: 100, pp: 10, priority: 0, effect: 'confuse'
  },
  Megahorn: {
    id: 'Megahorn', name: '超级角击', type: 'Bug', category: 'Physical',
    power: 120, accuracy: 85, pp: 10, priority: 0, effect: 'none'
  },
  CosmicPower: {
    id: 'CosmicPower', name: '宇宙力量', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Moonlight: {
    id: 'Moonlight', name: '月光', type: 'Fairy', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  MeteorMash: {
    id: 'MeteorMash', name: '彗星拳', type: 'Steel', category: 'Physical',
    power: 90, accuracy: 90, pp: 10, priority: 0, effect: 'none'
  },
  DoubleSlap: {
    id: 'DoubleSlap', name: '连环巴掌', type: 'Normal', category: 'Physical',
    power: 15, accuracy: 85, pp: 10, priority: 0, effect: 'none'
  },
  Sing: {
    id: 'Sing', name: '唱歌', type: 'Normal', category: 'Status',
    power: 0, accuracy: 55, pp: 15, priority: 0, effect: 'sleep'
  },
  Minimize: {
    id: 'Minimize', name: '变小', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Metronome: {
    id: 'Metronome', name: '挥指', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Grudge: {
    id: 'Grudge', name: '怨念', type: 'Ghost', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  ConfuseRay: {
    id: 'ConfuseRay', name: '奇异之光', type: 'Ghost', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Mimic: {
    id: 'Mimic', name: '模仿', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  HyperVoice: {
    id: 'HyperVoice', name: '巨声', type: 'Normal', category: 'Physical',
    power: 90, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  DoubleEdge: {
    id: 'DoubleEdge', name: '舍身冲撞', type: 'Normal', category: 'Physical',
    power: 120, accuracy: 100, pp: 15, priority: 0, effect: 'recoil_percent:25'
  },
  Disable: {
    id: 'Disable', name: '定身法', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'disable'
  },
  DefenseCurl: {
    id: 'DefenseCurl', name: '变圆', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  AirCutter: {
    id: 'AirCutter', name: '空气利刃', type: 'Flying', category: 'Physical',
    power: 60, accuracy: 95, pp: 25, priority: 0, effect: 'none'
  },
  MeanLook: {
    id: 'MeanLook', name: '黑色目光', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  PoisonFang: {
    id: 'PoisonFang', name: '剧毒牙', type: 'Poison', category: 'Physical',
    power: 50, accuracy: 100, pp: 15, priority: 0, effect: 'poison_chance:10'
  },
  SleepPowder: {
    id: 'SleepPowder', name: '催眠粉', type: 'Grass', category: 'Status',
    power: 0, accuracy: 75, pp: 15, priority: 0, effect: 'sleep'
  },
  Acid: {
    id: 'Acid', name: '溶解液', type: 'Poison', category: 'Physical',
    power: 40, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  PetalDance: {
    id: 'PetalDance', name: '花瓣舞', type: 'Grass', category: 'Special',
    power: 120, accuracy: 100, pp: 10, priority: 0, effect: 'confuse'
  },
  MegaDrain: {
    id: 'MegaDrain', name: '超级吸取', type: 'Grass', category: 'Special',
    power: 40, accuracy: 100, pp: 15, priority: 0, effect: 'weather_rain'
  },
  StunSpore: {
    id: 'StunSpore', name: '麻痹粉', type: 'Grass', category: 'Status',
    power: 0, accuracy: 75, pp: 30, priority: 0, effect: 'none'
  },
  Aromatherapy: {
    id: 'Aromatherapy', name: '芳香治疗', type: 'Grass', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  GigaDrain: {
    id: 'GigaDrain', name: '终极吸取', type: 'Grass', category: 'Special',
    power: 75, accuracy: 100, pp: 10, priority: 0, effect: 'weather_rain'
  },
  Psychic: {
    id: 'Psychic', name: '精神强念', type: 'Psychic', category: 'Special',
    power: 90, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  MudSlap: {
    id: 'MudSlap', name: '掷泥', type: 'Ground', category: 'Physical',
    power: 20, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Earthquake: {
    id: 'Earthquake', name: '地震', type: 'Ground', category: 'Physical',
    power: 100, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Fissure: {
    id: 'Fissure', name: '地裂', type: 'Ground', category: 'Physical',
    power: 0, accuracy: 30, pp: 5, priority: 0, effect: 'ohko'
  },
  FakeOut: {
    id: 'FakeOut', name: '击掌奇袭', type: 'Normal', category: 'Physical',
    power: 40, accuracy: 100, pp: 10, priority: 3, effect: 'flinch_chance:30'
  },
  Swagger: {
    id: 'Swagger', name: '虚张声势', type: 'Normal', category: 'Status',
    power: 0, accuracy: 85, pp: 15, priority: 0, effect: 'confuse'
  },
  Screech: {
    id: 'Screech', name: '刺耳声', type: 'Normal', category: 'Status',
    power: 0, accuracy: 85, pp: 40, priority: 0, effect: 'none'
  },
  PsychUp: {
    id: 'PsychUp', name: '自我暗示', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  CrossChop: {
    id: 'CrossChop', name: '十字劈', type: 'Fighting', category: 'Physical',
    power: 100, accuracy: 80, pp: 5, priority: 0, effect: 'none'
  },
  FlameWheel: {
    id: 'FlameWheel', name: '火焰轮', type: 'Fire', category: 'Special',
    power: 60, accuracy: 100, pp: 25, priority: 0, effect: 'burn_chance:10'
  },
  Roar: {
    id: 'Roar', name: '吼叫', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: -6, effect: 'weather_rain'
  },
  Ember: {
    id: 'Ember', name: '火花', type: 'Fire', category: 'Special',
    power: 40, accuracy: 100, pp: 25, priority: 0, effect: 'burn_chance:10'
  },
  OdorSleuth: {
    id: 'OdorSleuth', name: '气味侦测', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  ExtremeSpeed: {
    id: 'ExtremeSpeed', name: '神速', type: 'Normal', category: 'Physical',
    power: 80, accuracy: 100, pp: 5, priority: 2, effect: 'none'
  },
  BellyDrum: {
    id: 'BellyDrum', name: '腹鼓', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Submission: {
    id: 'Submission', name: '深渊翻滚', type: 'Fighting', category: 'Physical',
    power: 80, accuracy: 80, pp: 20, priority: 0, effect: 'recoil_percent:25'
  },
  Hypnosis: {
    id: 'Hypnosis', name: '催眠术', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 60, pp: 20, priority: 0, effect: 'sleep'
  },
  MindReader: {
    id: 'MindReader', name: '心之眼', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  Teleport: {
    id: 'Teleport', name: '瞬间移动', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: -6, effect: 'none'
  },
  FutureSight: {
    id: 'FutureSight', name: '预知未来', type: 'Psychic', category: 'Special',
    power: 120, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  RolePlay: {
    id: 'RolePlay', name: '扮演', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Trick: {
    id: 'Trick', name: '戏法', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  CalmMind: {
    id: 'CalmMind', name: '冥想', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  DynamicPunch: {
    id: 'DynamicPunch', name: '爆裂拳', type: 'Fighting', category: 'Physical',
    power: 100, accuracy: 50, pp: 5, priority: 0, effect: 'confuse'
  },
  RazorLeaf: {
    id: 'RazorLeaf', name: '飞叶快刀', type: 'Grass', category: 'Special',
    power: 55, accuracy: 95, pp: 25, priority: 0, effect: 'none'
  },
  Slam: {
    id: 'Slam', name: '摔打', type: 'Normal', category: 'Physical',
    power: 80, accuracy: 75, pp: 20, priority: 0, effect: 'none'
  },
  Wrap: {
    id: 'Wrap', name: '紧束', type: 'Normal', category: 'Physical',
    power: 15, accuracy: 90, pp: 20, priority: 0, effect: 'none'
  },
  Barrier: {
    id: 'Barrier', name: '屏障', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  RockBlast: {
    id: 'RockBlast', name: '岩石爆击', type: 'Rock', category: 'Physical',
    power: 25, accuracy: 90, pp: 10, priority: 0, effect: 'none'
  },
  Explosion: {
    id: 'Explosion', name: '大爆炸', type: 'Normal', category: 'Physical',
    power: 250, accuracy: 100, pp: 5, priority: 0, effect: 'explosion'
  },
  TakeDown: {
    id: 'TakeDown', name: '猛撞', type: 'Normal', category: 'Physical',
    power: 90, accuracy: 85, pp: 20, priority: 0, effect: 'recoil_percent:25'
  },
  Bounce: {
    id: 'Bounce', name: '弹跳', type: 'Flying', category: 'Physical',
    power: 85, accuracy: 85, pp: 5, priority: 0, effect: 'none'
  },
  FireBlast: {
    id: 'FireBlast', name: '大字爆炎', type: 'Fire', category: 'Special',
    power: 110, accuracy: 85, pp: 5, priority: 0, effect: 'burn_chance:10'
  },
  Headbutt: {
    id: 'Headbutt', name: '头锤', type: 'Normal', category: 'Physical',
    power: 70, accuracy: 100, pp: 15, priority: 0, effect: 'flinch_chance:30'
  },
  Amnesia: {
    id: 'Amnesia', name: '瞬间失忆', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Withdraw: {
    id: 'Withdraw', name: '缩入壳中', type: 'Water', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  LockOn: {
    id: 'LockOn', name: '锁定', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'lock_on'
  },
  ZapCannon: {
    id: 'ZapCannon', name: '电磁炮', type: 'Electric', category: 'Special',
    power: 120, accuracy: 50, pp: 5, priority: 0, effect: 'paralyze_chance:10'
  },
  TriAttack: {
    id: 'TriAttack', name: '三重攻击', type: 'Normal', category: 'Physical',
    power: 80, accuracy: 100, pp: 10, priority: 0, effect: 'burn_chance:10'
  },
  SwordsDance: {
    id: 'SwordsDance', name: '剑舞', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  FalseSwipe: {
    id: 'FalseSwipe', name: '点到为止', type: 'Normal', category: 'Physical',
    power: 40, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  Rage: {
    id: 'Rage', name: '愤怒', type: 'Normal', category: 'Physical',
    power: 20, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Uproar: {
    id: 'Uproar', name: '吵闹', type: 'Normal', category: 'Physical',
    power: 90, accuracy: 100, pp: 10, priority: 0, effect: 'sleep'
  },
  Rest: {
    id: 'Rest', name: '睡觉', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'heal_full_sleep'
  },
  IceBeam: {
    id: 'IceBeam', name: '冰冻光束', type: 'Ice', category: 'Special',
    power: 90, accuracy: 100, pp: 10, priority: 0, effect: 'freeze_chance:10'
  },
  SheerCold: {
    id: 'SheerCold', name: '绝对零度', type: 'Ice', category: 'Special',
    power: 0, accuracy: 30, pp: 5, priority: 0, effect: 'ohko'
  },
  AcidArmor: {
    id: 'AcidArmor', name: '溶化', type: 'Poison', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  SludgeBomb: {
    id: 'SludgeBomb', name: '污泥炸弹', type: 'Poison', category: 'Physical',
    power: 90, accuracy: 100, pp: 10, priority: 0, effect: 'poison_chance:10'
  },
  Memento: {
    id: 'Memento', name: '临别礼物', type: 'Dark', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Leer: {
    id: 'Leer', name: '瞪眼', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 30, priority: 0, effect: 'none'
  },
  Clamp: {
    id: 'Clamp', name: '贝壳夹击', type: 'Water', category: 'Special',
    power: 35, accuracy: 85, pp: 15, priority: 0, effect: 'none'
  },
  Spikes: {
    id: 'Spikes', name: '撒菱', type: 'Ground', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'spikes'
  },
  SpikeCannon: {
    id: 'SpikeCannon', name: '尖刺加农炮', type: 'Normal', category: 'Physical',
    power: 20, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  DestinyBond: {
    id: 'DestinyBond', name: '同命', type: 'Ghost', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  ShadowBall: {
    id: 'ShadowBall', name: '暗影球', type: 'Ghost', category: 'Physical',
    power: 80, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  Nightmare: {
    id: 'Nightmare', name: '恶梦', type: 'Ghost', category: 'Status',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'sleep'
  },
  IronTail: {
    id: 'IronTail', name: '铁尾', type: 'Steel', category: 'Physical',
    power: 100, accuracy: 75, pp: 15, priority: 0, effect: 'none'
  },
  Guillotine: {
    id: 'Guillotine', name: '极落钳', type: 'Normal', category: 'Physical',
    power: 0, accuracy: 30, pp: 5, priority: 0, effect: 'ohko'
  },
  Crabhammer: {
    id: 'Crabhammer', name: '蟹钳锤', type: 'Water', category: 'Special',
    power: 100, accuracy: 90, pp: 10, priority: 0, effect: 'none'
  },
  Flail: {
    id: 'Flail', name: '抓狂', type: 'Normal', category: 'Physical',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  MirrorCoat: {
    id: 'MirrorCoat', name: '镜面反射', type: 'Psychic', category: 'Special',
    power: 0, accuracy: 100, pp: 20, priority: -5, effect: 'none'
  },
  PoisonPowder: {
    id: 'PoisonPowder', name: '毒粉', type: 'Poison', category: 'Status',
    power: 0, accuracy: 75, pp: 35, priority: 0, effect: 'none'
  },
  Barrage: {
    id: 'Barrage', name: '投球', type: 'Normal', category: 'Physical',
    power: 15, accuracy: 85, pp: 20, priority: 0, effect: 'none'
  },
  Stomp: {
    id: 'Stomp', name: '踩踏', type: 'Normal', category: 'Physical',
    power: 65, accuracy: 100, pp: 20, priority: 0, effect: 'flinch_chance:30'
  },
  EggBomb: {
    id: 'EggBomb', name: '炸蛋', type: 'Normal', category: 'Physical',
    power: 100, accuracy: 75, pp: 10, priority: 0, effect: 'none'
  },
  BoneRush: {
    id: 'BoneRush', name: '骨棒乱打', type: 'Ground', category: 'Physical',
    power: 25, accuracy: 90, pp: 10, priority: 0, effect: 'none'
  },
  Foresight: {
    id: 'Foresight', name: '识破', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  Endure: {
    id: 'Endure', name: '挺住', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 4, effect: 'none'
  },
  MegaKick: {
    id: 'MegaKick', name: '百万吨重踢', type: 'Normal', category: 'Physical',
    power: 120, accuracy: 75, pp: 5, priority: 0, effect: 'none'
  },
  Reversal: {
    id: 'Reversal', name: '绝处逢生', type: 'Fighting', category: 'Physical',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  SkyUppercut: {
    id: 'SkyUppercut', name: '冲天拳', type: 'Fighting', category: 'Physical',
    power: 85, accuracy: 90, pp: 15, priority: 0, effect: 'none'
  },
  MegaPunch: {
    id: 'MegaPunch', name: '百万吨重拳', type: 'Normal', category: 'Physical',
    power: 80, accuracy: 85, pp: 20, priority: 0, effect: 'none'
  },
  Detect: {
    id: 'Detect', name: '看穿', type: 'Fighting', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 4, effect: 'none'
  },
  Counter: {
    id: 'Counter', name: '双倍奉还', type: 'Fighting', category: 'Physical',
    power: 0, accuracy: 100, pp: 20, priority: -5, effect: 'none'
  },
  Refresh: {
    id: 'Refresh', name: '焕然一新', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'burn_chance:10'
  },
  Tickle: {
    id: 'Tickle', name: '挠痒', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  DizzyPunch: {
    id: 'DizzyPunch', name: '迷昏拳', type: 'Normal', category: 'Physical',
    power: 70, accuracy: 100, pp: 10, priority: 0, effect: 'confuse'
  },
  Twister: {
    id: 'Twister', name: '龙卷风', type: 'Dragon', category: 'Special',
    power: 40, accuracy: 100, pp: 20, priority: 0, effect: 'flinch_chance:30'
  },
  DragonDance: {
    id: 'DragonDance', name: '龙之舞', type: 'Dragon', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Waterfall: {
    id: 'Waterfall', name: '攀瀑', type: 'Water', category: 'Special',
    power: 80, accuracy: 100, pp: 15, priority: 0, effect: 'flinch_chance:30'
  },
  Recover: {
    id: 'Recover', name: '自我再生', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  RapidSpin: {
    id: 'RapidSpin', name: '高速旋转', type: 'Normal', category: 'Physical',
    power: 50, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  BatonPass: {
    id: 'BatonPass', name: '接棒', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'weather_rain'
  },
  DoubleTeam: {
    id: 'DoubleTeam', name: '影子分身', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  FuryCutter: {
    id: 'FuryCutter', name: '连斩', type: 'Bug', category: 'Physical',
    power: 40, accuracy: 95, pp: 20, priority: 0, effect: 'none'
  },
  FakeTears: {
    id: 'FakeTears', name: '假哭', type: 'Dark', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  PerishSong: {
    id: 'PerishSong', name: '终焉之歌', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  Blizzard: {
    id: 'Blizzard', name: '暴风雪', type: 'Ice', category: 'Special',
    power: 110, accuracy: 70, pp: 5, priority: 0, effect: 'freeze_chance:10'
  },
  SunnyDay: {
    id: 'SunnyDay', name: '大晴天', type: 'Fire', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'weather_sun'
  },
  BrickBreak: {
    id: 'BrickBreak', name: '劈瓦', type: 'Fighting', category: 'Physical',
    power: 75, accuracy: 100, pp: 15, priority: 0, effect: 'none'
  },
  Splash: {
    id: 'Splash', name: '跃起', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 40, priority: 0, effect: 'none'
  },
  HyperBeam: {
    id: 'HyperBeam', name: '破坏光线', type: 'Normal', category: 'Physical',
    power: 150, accuracy: 90, pp: 5, priority: 0, effect: 'two_turn'
  },
  Transform: {
    id: 'Transform', name: '变身', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  Bite: {
    id: 'Bite', name: '咬住', type: 'Dark', category: 'Special',
    power: 60, accuracy: 100, pp: 25, priority: 0, effect: 'flinch_chance:30'
  },
  AuroraBeam: {
    id: 'AuroraBeam', name: '极光束', type: 'Ice', category: 'Special',
    power: 65, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  ThunderWave: {
    id: 'ThunderWave', name: '电磁波', type: 'Electric', category: 'Status',
    power: 0, accuracy: 90, pp: 20, priority: 0, effect: 'none'
  },
  Smog: {
    id: 'Smog', name: '浊雾', type: 'Poison', category: 'Physical',
    power: 30, accuracy: 70, pp: 20, priority: 0, effect: 'poison_chance:10'
  },
  Recycle: {
    id: 'Recycle', name: '回收利用', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 10, priority: 0, effect: 'none'
  },
  AncientPower: {
    id: 'AncientPower', name: '原始之力', type: 'Rock', category: 'Physical',
    power: 60, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  MetalSound: {
    id: 'MetalSound', name: '金属音', type: 'Steel', category: 'Status',
    power: 0, accuracy: 85, pp: 40, priority: 0, effect: 'none'
  },
  Block: {
    id: 'Block', name: '挡路', type: 'Normal', category: 'Status',
    power: 0, accuracy: 100, pp: 5, priority: 0, effect: 'none'
  },
  Covet: {
    id: 'Covet', name: '渴望', type: 'Normal', category: 'Physical',
    power: 60, accuracy: 100, pp: 25, priority: 0, effect: 'none'
  },
  Rollout: {
    id: 'Rollout', name: '滚动', type: 'Rock', category: 'Physical',
    power: 30, accuracy: 90, pp: 20, priority: 0, effect: 'none'
  },
  Reflect: {
    id: 'Reflect', name: '反射壁', type: 'Psychic', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  Charge: {
    id: 'Charge', name: '充电', type: 'Electric', category: 'Status',
    power: 0, accuracy: 100, pp: 20, priority: 0, effect: 'none'
  },
  HeatWave: {
    id: 'HeatWave', name: '热风', type: 'Fire', category: 'Special',
    power: 95, accuracy: 90, pp: 10, priority: 0, effect: 'burn_chance:10'
  },
  SkyAttack: {
    id: 'SkyAttack', name: '神鸟猛击', type: 'Flying', category: 'Physical',
    power: 140, accuracy: 90, pp: 5, priority: 0, effect: 'flinch_chance:30'
  },
  Outrage: {
    id: 'Outrage', name: '逆鳞', type: 'Dragon', category: 'Special',
    power: 120, accuracy: 100, pp: 10, priority: 0, effect: 'confuse'
  },
};

window.Moves = MOVES;