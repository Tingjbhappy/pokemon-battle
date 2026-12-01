// === 技能特效系统 (使用 pret/pokefirered 原版精灵图) ===
// 原版图来自: https://github.com/pret/pokefirered/tree/master/graphics/battle_anims/sprites
// 每张图通常是竖排帧序列或单个精灵图块, 使用CSS background-position切换帧

const EFFECTS_BASE = 'assets/effects/processed/';

// 原版精灵图定义
const SPRITE_EFFECTS = {
  // 火焰类
  fire: {
    src: 'fire.png',
    frames: 9,
    layout: 'vertical',  // 竖排帧
    width: 32,
    frameHeight: 32,
    scale: 8,
    duration: 900,
    blend: 'screen'
  },
  firePlume: {
    src: 'fire_plume.png',
    frames: 6,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 700,
    blend: 'screen'
  },
  explosion: {
    src: 'explosion.png',
    frames: 6,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  explosion2: {
    src: 'explosion_2.png',
    frames: 8,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 700,
    blend: 'screen'
  },
  blueFlames: {
    src: 'blue_flames.png',
    frames: 8,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 800,
    blend: 'screen'
  },

  // 水系/冰系
  bubble: {
    src: 'bubble.png',
    frames: 6,
    layout: 'vertical',
    width: 8,
    frameHeight: 8,
    scale: 10,
    duration: 700,
    blend: 'normal'
  },
  bubbleBurst: {
    src: 'bubble_burst.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'normal'
  },
  blueBurst: {
    src: 'blue_burst.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'screen'
  },
  blueShards: {
    src: 'blue_shards.png',
    frames: 8,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 800,
    blend: 'normal'
  },

  // 电系
  electricity: {
    src: 'electricity.png',
    frames: 4,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  electricOrbs: {
    src: 'electric_orbs.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },

  // 草系
  flower0: {
    src: 'flower_0.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 700,
    blend: 'normal'
  },
  greenSpike: {
    src: 'green_spike.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'normal'
  },

  // 物理斩击
  cut: {
    src: 'cut.png',
    frames: 4,
    layout: 'vertical',
    width: 24,
    frameHeight: 24,
    scale: 10,
    duration: 500,
    blend: 'screen'
  },
  clawSlash: {
    src: 'claw_slash.png',
    frames: 6,
    layout: 'vertical',
    width: 24,
    frameHeight: 24,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  clawSlash2: {
    src: 'claw_slash_2.png',
    frames: 6,
    layout: 'vertical',
    width: 24,
    frameHeight: 24,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  furySwipes: {
    src: 'fury_swipes.png',
    frames: 8,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 8,
    duration: 700,
    blend: 'screen'
  },
  fangAttack: {
    src: 'fang_attack.png',
    frames: 5,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 8,
    duration: 500,
    blend: 'normal'
  },

  // 冲击
  circleImpact: {
    src: 'circle_impact.png',
    frames: 1,
    layout: 'single',
    width: 8,
    frameHeight: 8,
    scale: 10,
    duration: 400,
    blend: 'screen'
  },
  crossImpact: {
    src: 'cross_impact.png',
    frames: 3,
    layout: 'vertical',
    width: 24,
    frameHeight: 24,
    scale: 10,
    duration: 500,
    blend: 'screen'
  },

  // 光环/护盾
  greenLightWall: {
    src: 'green_light_wall.png',
    frames: 4,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 800,
    blend: 'screen'
  },
  goldRing: {
    src: 'gold_ring.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 700,
    blend: 'screen'
  },
  circleOfLight: {
    src: 'circle_of_light.png',
    frames: 5,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 700,
    blend: 'screen'
  },
  focusEnergy: {
    src: 'focus_energy.png',
    frames: 4,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 700,
    blend: 'screen'
  },

  // 状态/辅助
  amnesia: {
    src: 'amnesia.png',
    frames: 8,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 900,
    blend: 'normal'
  },
  ghostlySpirit: {
    src: 'ghostly_spirit.png',
    frames: 6,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 800,
    blend: 'normal'
  },
  blackSmoke: {
    src: 'black_smoke.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 700,
    blend: 'normal'
  },
  graySmoke: {
    src: 'gray_smoke.png',
    frames: 8,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 8,
    duration: 800,
    blend: 'normal'
  },
  clamp: {
    src: 'clamp.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'normal'
  },
  breath: {
    src: 'breath.png',
    frames: 5,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'normal'
  },
  glass: {
    src: 'glass.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'screen'
  },
  goldStars: {
    src: 'gold_stars.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  blueStar: {
    src: 'blue_star.png',
    frames: 6,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 8,
    duration: 700,
    blend: 'screen'
  },
  orb: {
    src: 'gray_orb.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  eclipsingOrb: {
    src: 'eclipsing_orb.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },

  // 飞行/空气
  airWave: {
    src: 'air_wave.png',
    frames: 4,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  airSlash: {
    src: 'air_slash.png',
    frames: 5,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  bird: {
    src: 'bird.png',
    frames: 4,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 8,
    duration: 600,
    blend: 'normal'
  },

  // 地面/岩石
  dirtMound: {
    src: 'dirt_mound.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'normal'
  },
  flyingDirt: {
    src: 'flying_dirt.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'normal'
  },
  flatRock: {
    src: 'flat_rock.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'normal'
  },

  // 手指/指示
  finger: {
    src: 'finger.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'normal'
  },
  finger2: {
    src: 'finger_2.png',
    frames: 8,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 700,
    blend: 'normal'
  }
};

// 188个技能 → 原版精灵图映射 (覆盖第一世代全部技能)
const MOVE_TO_EFFECT = {
  SweetScent: { effect: 'goldRing', type: 'aura-self' },
  Growth: { effect: 'goldRing', type: 'aura-self' },
  Synthesis: { effect: 'airSlash', type: 'burst-on-target' },
  SolarBeam: { effect: 'circleOfLight', type: 'beam-from-attacker' },
  Flamethrower: { effect: 'fire', type: 'beam-from-attacker' },
  Slash: { effect: 'clawSlash2', type: 'physical-hit' },
  DragonRage: { effect: 'circleOfLight', type: 'burst-on-target' },
  FireSpin: { effect: 'fire', type: 'aura-self' },
  WingAttack: { effect: 'bird', type: 'physical-hit' },
  Protect: { effect: 'greenLightWall', type: 'shield-self' },
  RainDance: { effect: 'blueShards', type: 'weather-fullscreen' },
  SkullBash: { effect: 'crossImpact', type: 'physical-hit' },
  HydroPump: { effect: 'bubbleBurst', type: 'beam-from-attacker' },
  Tackle: { effect: 'circleImpact', type: 'physical-hit' },
  StringShot: { effect: 'breath', type: 'aura-self' },
  Harden: { effect: 'goldRing', type: 'aura-self' },
  Gust: { effect: 'airWave', type: 'burst-on-target' },
  Psybeam: { effect: 'eclipsingOrb', type: 'aura-self' },
  Safeguard: { effect: 'goldStars', type: 'shield-self' },
  SilverWind: { effect: 'clawSlash', type: 'physical-hit' },
  PoisonSting: { effect: 'greenSpike', type: 'physical-hit' },
  Pursuit: { effect: 'blackSmoke', type: 'burst-on-target' },
  PinMissile: { effect: 'greenSpike', type: 'projectile' },
  Agility: { effect: 'airWave', type: 'aura-self' },
  Endeavor: { effect: 'circleImpact', type: 'physical-hit' },
  FeatherDance: { effect: 'airSlash', type: 'physical-hit' },
  MirrorMove: { effect: 'glass', type: 'aura-self' },
  FocusEnergy: { effect: 'focusEnergy', type: 'aura-self' },
  SuperFang: { effect: 'circleImpact', type: 'physical-hit' },
  ScaryFace: { effect: 'goldRing', type: 'aura-self' },
  AerialAce: { effect: 'airSlash', type: 'physical-hit' },
  DrillPeck: { effect: 'clawSlash2', type: 'physical-hit' },
  Stockpile: { effect: 'goldRing', type: 'aura-self' },
  SpitUp: { effect: 'circleImpact', type: 'physical-hit' },
  Swallow: { effect: 'goldRing', type: 'aura-self' },
  Haze: { effect: 'blueShards', type: 'beam-from-attacker' },
  Thunderbolt: { effect: 'electricity', type: 'beam-from-attacker' },
  Thunder: { effect: 'electricity', type: 'burst-on-target' },
  LightScreen: { effect: 'greenLightWall', type: 'shield-self' },
  TailWhip: { effect: 'breath', type: 'aura-self' },
  ThunderShock: { effect: 'electricOrbs', type: 'projectile' },
  QuickAttack: { effect: 'circleImpact', type: 'physical-hit' },
  Swift: { effect: 'goldStars', type: 'projectile' },
  FurySwipes: { effect: 'furySwipes', type: 'physical-hit' },
  SandTomb: { effect: 'dirtMound', type: 'burst-on-target' },
  Sandstorm: { effect: 'flatRock', type: 'projectile' },
  HelpingHand: { effect: 'focusEnergy', type: 'aura-self' },
  Flatter: { effect: 'blackSmoke', type: 'burst-on-target' },
  Crunch: { effect: 'fangAttack', type: 'physical-hit' },
  BodySlam: { effect: 'circleImpact', type: 'physical-hit' },
  Superpower: { effect: 'crossImpact', type: 'physical-hit' },
  FuryAttack: { effect: 'circleImpact', type: 'physical-hit' },
  HornDrill: { effect: 'circleImpact', type: 'physical-hit' },
  Peck: { effect: 'clawSlash', type: 'physical-hit' },
  Thrash: { effect: 'circleImpact', type: 'physical-hit' },
  Megahorn: { effect: 'clawSlash', type: 'physical-hit' },
  CosmicPower: { effect: 'eclipsingOrb', type: 'aura-self' },
  Moonlight: { effect: 'circleOfLight', type: 'aura-self' },
  MeteorMash: { effect: 'glass', type: 'physical-hit' },
  DoubleSlap: { effect: 'circleImpact', type: 'physical-hit' },
  Sing: { effect: 'goldRing', type: 'aura-self' },
  Minimize: { effect: 'graySmoke', type: 'aura-self' },
  Metronome: { effect: 'goldRing', type: 'aura-self' },
  Grudge: { effect: 'ghostlySpirit', type: 'aura-self' },
  ConfuseRay: { effect: 'goldStars', type: 'burst-on-target' },
  Mimic: { effect: 'goldRing', type: 'aura-self' },
  HyperVoice: { effect: 'circleImpact', type: 'physical-hit' },
  DoubleEdge: { effect: 'circleImpact', type: 'physical-hit' },
  Disable: { effect: 'finger', type: 'aura-self' },
  DefenseCurl: { effect: 'goldRing', type: 'aura-self' },
  AirCutter: { effect: 'airSlash', type: 'physical-hit' },
  MeanLook: { effect: 'goldRing', type: 'aura-self' },
  PoisonFang: { effect: 'fangAttack', type: 'physical-hit', tint: '#e040fb' },
  SleepPowder: { effect: 'graySmoke', type: 'burst-on-target' },
  Acid: { effect: 'blackSmoke', type: 'burst-on-target' },
  PetalDance: { effect: 'airSlash', type: 'burst-on-target' },
  MegaDrain: { effect: 'airSlash', type: 'burst-on-target' },
  StunSpore: { effect: 'graySmoke', type: 'burst-on-target' },
  Aromatherapy: { effect: 'goldRing', type: 'aura-self' },
  GigaDrain: { effect: 'airSlash', type: 'burst-on-target' },
  Psychic: { effect: 'eclipsingOrb', type: 'burst-on-target' },
  MudSlap: { effect: 'dirtMound', type: 'burst-on-target' },
  Earthquake: { effect: 'dirtMound', type: 'burst-on-target' },
  Fissure: { effect: 'dirtMound', type: 'ground-spread' },
  FakeOut: { effect: 'circleImpact', type: 'physical-hit' },
  Swagger: { effect: 'goldRing', type: 'aura-self' },
  Screech: { effect: 'breath', type: 'aura-self' },
  PsychUp: { effect: 'goldRing', type: 'aura-self' },
  CrossChop: { effect: 'crossImpact', type: 'physical-hit' },
  FlameWheel: { effect: 'fire', type: 'beam-from-attacker' },
  Roar: { effect: 'goldRing', type: 'aura-self' },
  Ember: { effect: 'firePlume', type: 'projectile' },
  OdorSleuth: { effect: 'goldRing', type: 'aura-self' },
  ExtremeSpeed: { effect: 'circleImpact', type: 'physical-hit' },
  BellyDrum: { effect: 'goldRing', type: 'aura-self' },
  Submission: { effect: 'circleImpact', type: 'physical-hit' },
  Hypnosis: { effect: 'graySmoke', type: 'aura-self' },
  MindReader: { effect: 'goldRing', type: 'aura-self' },
  Teleport: { effect: 'eclipsingOrb', type: 'aura-self' },
  FutureSight: { effect: 'eclipsingOrb', type: 'aura-self' },
  RolePlay: { effect: 'goldRing', type: 'aura-self' },
  Trick: { effect: 'goldRing', type: 'aura-self' },
  CalmMind: { effect: 'eclipsingOrb', type: 'aura-self' },
  DynamicPunch: { effect: 'crossImpact', type: 'physical-hit' },
  RazorLeaf: { effect: 'airSlash', type: 'burst-on-target' },
  Slam: { effect: 'circleImpact', type: 'physical-hit' },
  Wrap: { effect: 'circleImpact', type: 'physical-hit' },
  Barrier: { effect: 'greenLightWall', type: 'shield-self' },
  RockBlast: { effect: 'flatRock', type: 'projectile' },
  Explosion: { effect: 'explosion', type: 'burst-on-target' },
  TakeDown: { effect: 'circleImpact', type: 'physical-hit' },
  Bounce: { effect: 'airSlash', type: 'physical-hit' },
  FireBlast: { effect: 'explosion2', type: 'burst-on-target' },
  Headbutt: { effect: 'circleImpact', type: 'physical-hit' },
  Amnesia: { effect: 'eclipsingOrb', type: 'aura-self' },
  Withdraw: { effect: 'goldRing', type: 'aura-self' },
  LockOn: { effect: 'orb', type: 'aura-self' },
  ZapCannon: { effect: 'electricOrbs', type: 'projectile' },
  TriAttack: { effect: 'eclipsingOrb', type: 'projectile' },
  SwordsDance: { effect: 'goldRing', type: 'aura-self' },
  FalseSwipe: { effect: 'circleImpact', type: 'physical-hit' },
  Rage: { effect: 'circleImpact', type: 'physical-hit' },
  Uproar: { effect: 'circleImpact', type: 'physical-hit' },
  Rest: { effect: 'amnesia', type: 'aura-self' },
  IceBeam: { effect: 'blueShards', type: 'beam-from-attacker' },
  SheerCold: { effect: 'blueBurst', type: 'burst-on-target' },
  AcidArmor: { effect: 'blackSmoke', type: 'burst-on-target' },
  SludgeBomb: { effect: 'blackSmoke', type: 'burst-on-target' },
  Memento: { effect: 'blackSmoke', type: 'burst-on-target' },
  Leer: { effect: 'breath', type: 'aura-self' },
  Clamp: { effect: 'clamp', type: 'physical-hit' },
  Spikes: { effect: 'flatRock', type: 'ground-spread' },
  SpikeCannon: { effect: 'circleImpact', type: 'physical-hit' },
  DestinyBond: { effect: 'ghostlySpirit', type: 'aura-self' },
  ShadowBall: { effect: 'ghostlySpirit', type: 'projectile' },
  Nightmare: { effect: 'ghostlySpirit', type: 'aura-self' },
  IronTail: { effect: 'glass', type: 'physical-hit' },
  Guillotine: { effect: 'circleImpact', type: 'physical-hit' },
  Crabhammer: { effect: 'circleImpact', type: 'physical-hit' },
  Flail: { effect: 'circleImpact', type: 'physical-hit' },
  MirrorCoat: { effect: 'eclipsingOrb', type: 'aura-self' },
  PoisonPowder: { effect: 'graySmoke', type: 'burst-on-target' },
  Barrage: { effect: 'circleImpact', type: 'physical-hit' },
  Stomp: { effect: 'circleImpact', type: 'physical-hit' },
  EggBomb: { effect: 'circleImpact', type: 'physical-hit' },
  BoneRush: { effect: 'dirtMound', type: 'burst-on-target' },
  Foresight: { effect: 'goldRing', type: 'aura-self' },
  Endure: { effect: 'goldRing', type: 'aura-self' },
  MegaKick: { effect: 'circleImpact', type: 'physical-hit' },
  Reversal: { effect: 'crossImpact', type: 'physical-hit' },
  SkyUppercut: { effect: 'crossImpact', type: 'physical-hit' },
  MegaPunch: { effect: 'circleImpact', type: 'physical-hit' },
  Detect: { effect: 'goldRing', type: 'aura-self' },
  Counter: { effect: 'crossImpact', type: 'physical-hit' },
  Refresh: { effect: 'goldRing', type: 'aura-self' },
  Tickle: { effect: 'goldRing', type: 'aura-self' },
  DizzyPunch: { effect: 'circleImpact', type: 'physical-hit' },
  Twister: { effect: 'airWave', type: 'burst-on-target' },
  DragonDance: { effect: 'circleOfLight', type: 'aura-self' },
  Waterfall: { effect: 'bubbleBurst', type: 'beam-from-attacker' },
  Recover: { effect: 'goldRing', type: 'aura-self' },
  RapidSpin: { effect: 'circleImpact', type: 'physical-hit' },
  BatonPass: { effect: 'goldRing', type: 'aura-self' },
  DoubleTeam: { effect: 'graySmoke', type: 'aura-self' },
  FuryCutter: { effect: 'clawSlash', type: 'physical-hit' },
  FakeTears: { effect: 'blackSmoke', type: 'burst-on-target' },
  PerishSong: { effect: 'goldRing', type: 'aura-self' },
  Blizzard: { effect: 'blueShards', type: 'burst-on-target' },
  SunnyDay: { effect: 'firePlume', type: 'weather-fullscreen' },
  BrickBreak: { effect: 'crossImpact', type: 'physical-hit' },
  Splash: { effect: 'goldRing', type: 'aura-self' },
  HyperBeam: { effect: 'eclipsingOrb', type: 'beam-from-attacker' },
  Transform: { effect: 'goldRing', type: 'aura-self' },
  Bite: { effect: 'fangAttack', type: 'physical-hit' },
  AuroraBeam: { effect: 'blueBurst', type: 'beam-from-attacker' },
  ThunderWave: { effect: 'electricOrbs', type: 'aura-self' },
  Smog: { effect: 'blackSmoke', type: 'burst-on-target' },
  Recycle: { effect: 'goldRing', type: 'aura-self' },
  AncientPower: { effect: 'flatRock', type: 'projectile' },
  MetalSound: { effect: 'glass', type: 'physical-hit' },
  Block: { effect: 'goldRing', type: 'aura-self' },
  Covet: { effect: 'circleImpact', type: 'physical-hit' },
  Rollout: { effect: 'flatRock', type: 'projectile' },
  Reflect: { effect: 'greenLightWall', type: 'shield-self' },
  Charge: { effect: 'electricOrbs', type: 'aura-self' },
  HeatWave: { effect: 'fire', type: 'beam-from-attacker' },
  SkyAttack: { effect: 'airSlash', type: 'physical-hit' },
  Outrage: { effect: 'circleOfLight', type: 'beam-from-attacker' },
  VineWhip: { effect: 'greenSpike', type: 'physical-hit' },
  WaterGun: { effect: 'bubble', type: 'projectile' },
  Bubble: { effect: 'bubble', type: 'projectile' },
  Surf: { effect: 'blueBurst', type: 'burst-on-target' },
  Cut: { effect: 'cut', type: 'physical-hit' },
  KarateChop: { effect: 'cut', type: 'physical-hit' },
  JumpKick: { effect: 'crossImpact', type: 'physical-hit' },
  HighJumpKick: { effect: 'crossImpact', type: 'physical-hit' },
  SeismicToss: { effect: 'circleImpact', type: 'physical-hit' },
  RockThrow: { effect: 'flatRock', type: 'projectile' },
  RockSlide: { effect: 'flatRock', type: 'burst-on-target' },
  Dig: { effect: 'dirtMound', type: 'physical-hit' },
  Lick: { effect: 'breath', type: 'physical-hit' },
  NightShade: { effect: 'blackSmoke', type: 'burst-on-target' },
  MetalClaw: { effect: 'clawSlash', type: 'physical-hit' },
  SandAttack: { effect: 'flyingDirt', type: 'burst-on-target' },
  Smokescreen: { effect: 'blackSmoke', type: 'burst-on-target' },
  Flash: { effect: 'circleOfLight', type: 'aura-self' },
  Growl: { effect: 'breath', type: 'aura-self' },
  Whirlwind: { effect: 'airWave', type: 'burst-on-target' },
  Supersonic: { effect: 'breath', type: 'aura-self' },
  SonicBoom: { effect: 'airWave', type: 'burst-on-target' },
  Supersonic: { effect: 'breath', type: 'aura-self' },
  Screech: { effect: 'breath', type: 'aura-self' },
  Growl: { effect: 'breath', type: 'aura-self' },
  WaterGun: { effect: 'bubble', type: 'projectile' }
};

const EffectPlayer = {
  play(moveId, side, target, ui) {
    const mapping = MOVE_TO_EFFECT[moveId];
    if (!mapping) {
      // 没有映射时直接CSS回退, 不回调ui.playMoveAnimation避免递归
      this.playFallbackEffect(ui, side, target, this.getTypeFromMove(moveId));
      return;
    }

    const config = SPRITE_EFFECTS[mapping.effect];
    if (!config) {
      this.playFallbackEffect(ui, side, target, this.getTypeFromMove(moveId));
      return;
    }

    const attackerEl = side === 'P1' ? ui.p1Sprite : ui.p2Sprite;
    const targetEl = target === 'P1' ? ui.p1Sprite : ui.p2Sprite;

    switch (mapping.type) {
      case 'physical-hit':
        this.playPhysicalHit(config, attackerEl, targetEl, mapping.tint);
        break;
      case 'beam-from-attacker':
        this.playBeam(config, attackerEl, targetEl, side);
        break;
      case 'projectile':
        this.playProjectile(config, attackerEl, targetEl, side);
        break;
      case 'burst-on-target':
        this.playBurstOnTarget(config, targetEl, mapping.tint);
        break;
      case 'aura-self':
        this.playAura(config, attackerEl, mapping.tint);
        break;
      case 'shield-self':
        this.playShield(config, attackerEl);
        break;
      case 'weather-fullscreen':
        this.playWeather(config, ui);
        break;
      case 'ground-spread':
        this.playGroundSpread(config, targetEl);
        break;
      default:
        this.playBurstOnTarget(config, targetEl, mapping.tint);
    }
  },

  getTypeFromMove(moveId) {
    const move = window.Moves[moveId];
    return move ? move.type : 'Normal';
  },

  playFallbackEffect(ui, side, target, moveType) {
    const targetEl = target === 'P1' ? ui.p1Sprite : ui.p2Sprite;
    const attackerEl = side === 'P1' ? ui.p1Sprite : ui.p2Sprite;
    attackerEl.classList.add('attack-lunge');
    setTimeout(() => attackerEl.classList.remove('attack-lunge'), 400);
    const effect = document.createElement('div');
    effect.className = `move-effect effect-${(moveType || 'normal').toLowerCase()}`;
    targetEl.appendChild(effect);
    setTimeout(() => effect.remove(), 700);
  },

  // 创建原版精灵图动画元素
  createSpriteElement(config, options = {}) {
    const el = document.createElement('div');
    el.className = 'fx-sprite';
    const w = config.width * config.scale;
    const h = config.frameHeight * config.scale;
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.backgroundImage = `url(${EFFECTS_BASE}${config.src})`;
    el.style.backgroundSize = `${w}px ${config.frames * h}px`;
    el.style.backgroundRepeat = 'no-repeat';
    el.style.backgroundPosition = '0 0';
    el.style.imageRendering = 'pixelated';
    if (config.blend) {
      el.style.mixBlendMode = config.blend;
    }
    if (options.tint) {
      el.style.filter = `drop-shadow(0 0 4px ${options.tint}) hue-rotate(${options.tintHue || 0}deg)`;
    }
    if (options.rotation) {
      el.style.transform = `translate(-50%, -50%) rotate(${options.rotation}deg)`;
    } else {
      el.style.transform = 'translate(-50%, -50%)';
    }
    return el;
  },

  // 物理打击: 前冲+目标处播放
  playPhysicalHit(config, attacker, target, tint) {
    attacker.classList.add('attack-lunge');
    setTimeout(() => attacker.classList.remove('attack-lunge'), 400);

    const el = this.createSpriteElement(config, { tint });
    target.appendChild(el);
    this.animateFrames(el, config);
    setTimeout(() => el.remove(), config.duration + 100);
  },

  // 射线: 从攻击方射向目标
  playBeam(config, attacker, target, side) {
    const beam = document.createElement('div');
    beam.className = `fx-sprite-beam fx-sprite-beam-${side.toLowerCase()}`;
    const w = config.width * config.scale;
    const h = config.frameHeight * config.scale;
    beam.style.width = w + 'px';
    beam.style.height = h + 'px';
    beam.style.backgroundImage = `url(${EFFECTS_BASE}${config.src})`;
    beam.style.backgroundSize = `${w}px ${config.frames * h}px`;
    beam.style.backgroundRepeat = 'no-repeat';
    beam.style.imageRendering = 'pixelated';
    if (config.blend) beam.style.mixBlendMode = config.blend;

    document.getElementById('battle-field').appendChild(beam);
    this.animateFrames(beam, config);
    setTimeout(() => beam.remove(), config.duration + 100);
  },

  // 弹射物: 从攻击方飞向目标
  playProjectile(config, attacker, target, side) {
    const proj = document.createElement('div');
    proj.className = `fx-sprite-projectile fx-sprite-projectile-${side.toLowerCase()}`;
    const w = config.width * config.scale;
    const h = config.frameHeight * config.scale;
    proj.style.width = w + 'px';
    proj.style.height = h + 'px';
    proj.style.backgroundImage = `url(${EFFECTS_BASE}${config.src})`;
    proj.style.backgroundSize = `${w}px ${config.frames * h}px`;
    proj.style.backgroundRepeat = 'no-repeat';
    proj.style.imageRendering = 'pixelated';
    if (config.blend) proj.style.mixBlendMode = config.blend;

    document.getElementById('battle-field').appendChild(proj);
    this.animateFrames(proj, config);
    setTimeout(() => proj.remove(), config.duration + 100);
  },

  // 目标处爆发
  playBurstOnTarget(config, target, tint) {
    const el = this.createSpriteElement(config, { tint });
    target.appendChild(el);
    this.animateFrames(el, config);
    setTimeout(() => el.remove(), config.duration + 100);
  },

  // 自身光环
  playAura(config, target, tint) {
    const el = this.createSpriteElement(config, { tint });
    target.appendChild(el);
    this.animateFrames(el, config);
    setTimeout(() => el.remove(), config.duration + 100);
  },

  // 护盾
  playShield(config, target) {
    const el = this.createSpriteElement(config);
    el.classList.add('fx-sprite-shield');
    target.appendChild(el);
    this.animateFrames(el, config);
    setTimeout(() => el.remove(), config.duration + 100);
  },

  // 天气全屏
  playWeather(config, ui) {
    const field = document.getElementById('battle-field');
    const layer = document.createElement('div');
    layer.className = 'fx-sprite-weather-layer';

    const count = 30;
    for (let i = 0; i < count; i++) {
      const el = this.createSpriteElement(config);
      el.style.position = 'absolute';
      el.style.left = (Math.random() * 100) + '%';
      el.style.top = (Math.random() * 100) + '%';
      el.style.animationDelay = (Math.random() * 0.5) + 's';
      layer.appendChild(el);
      this.animateFrames(el, config);
    }

    field.appendChild(layer);
    setTimeout(() => layer.remove(), config.duration + 200);
  },

  // 地面扩散(撒菱)
  playGroundSpread(config, target) {
    const count = 8;
    for (let i = 0; i < count; i++) {
      const el = this.createSpriteElement(config);
      el.style.top = '90%';
      el.style.left = (30 + (i / count) * 40) + '%';
      target.appendChild(el);
      this.animateFrames(el, config);
      setTimeout(() => el.remove(), config.duration + 100);
    }
  },

  // 帧动画核心
  animateFrames(el, config) {
    if (config.frames <= 1) return;
    const interval = config.duration / config.frames;
    let frame = 0;
    const h = config.frameHeight * config.scale;
    el.dataset.frameTimer = setInterval(() => {
      frame = (frame + 1) % config.frames;
      el.style.backgroundPosition = `0 -${frame * h}px`;
      if (frame === config.frames - 1) {
        clearInterval(el.dataset.frameTimer);
      }
    }, interval);
  }
};

window.SpriteEffects = SPRITE_EFFECTS;
window.MoveToEffect = MOVE_TO_EFFECT;
window.EffectPlayer = EffectPlayer;
