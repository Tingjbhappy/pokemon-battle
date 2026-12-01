// 自动生成技能特效映射
const fs = require('fs');

const moveDetails = JSON.parse(fs.readFileSync('tools/gen1_moves_detail.json','utf8'));

// 已有的特效精灵图定义(来自move-effects.js)
// 根据技能属性和类型自动映射到合适的特效
const TYPE_EFFECT_MAP = {
  // 火系: 射线/爆发
  Fire: { effect: 'fire', type: 'beam-from-attacker' },
  
  // 水系: 泡泡/爆发
  Water: { effect: 'bubbleBurst', type: 'beam-from-attacker' },
  
  // 电系: 电球/电光
  Electric: { effect: 'electricOrbs', type: 'projectile' },
  
  // 草系: 叶刃/花
  Grass: { effect: 'airSlash', type: 'burst-on-target' },
  
  // 冰系: 冰碎片
  Ice: { effect: 'blueShards', type: 'beam-from-attacker' },
  
  // 超能力: 光环/球
  Psychic: { effect: 'eclipsingOrb', type: 'aura-self' },
  
  // 龙系: 光环
  Dragon: { effect: 'circleOfLight', type: 'beam-from-attacker' },
  
  // 暗系: 烟雾
  Dark: { effect: 'blackSmoke', type: 'burst-on-target' },
  
  // 一般系(物理): 撞击
  Normal_phys: { effect: 'circleImpact', type: 'physical-hit' },
  // 一般系(特殊): 光球
  Normal_spec: { effect: 'eclipsingOrb', type: 'projectile' },
  // 一般系(状态): 光环
  Normal_status: { effect: 'goldRing', type: 'aura-self' },
  
  // 格斗: 物理打击
  Fighting: { effect: 'crossImpact', type: 'physical-hit' },
  
  // 飞行: 空气斩
  Flying: { effect: 'airSlash', type: 'physical-hit' },
  
  // 毒系: 烟雾
  Poison: { effect: 'blackSmoke', type: 'burst-on-target' },
  
  // 地面: 土堆
  Ground: { effect: 'dirtMound', type: 'burst-on-target' },
  
  // 岩石: 石块
  Rock: { effect: 'flatRock', type: 'projectile' },
  
  // 虫系: 爪击
  Bug: { effect: 'clawSlash', type: 'physical-hit' },
  
  // 幽灵: 灵魂
  Ghost: { effect: 'ghostlySpirit', type: 'aura-self' },
  
  // 钢系: 光线
  Steel: { effect: 'glass', type: 'physical-hit' },
};

// 特殊技能名映射(优先于属性映射)
const SPECIAL_MAP = {
  // 火系特殊
  Flamethrower: { effect: 'fire', type: 'beam-from-attacker' },
  FireBlast: { effect: 'explosion2', type: 'burst-on-target' },
  Ember: { effect: 'firePlume', type: 'projectile' },
  FireSpin: { effect: 'fire', type: 'aura-self' },
  
  // 水系特殊
  HydroPump: { effect: 'bubbleBurst', type: 'beam-from-attacker' },
  Bubble: { effect: 'bubble', type: 'projectile' },
  WaterGun: { effect: 'bubble', type: 'projectile' },
  Surf: { effect: 'blueBurst', type: 'burst-on-target' },
  
  // 电系特殊
  Thunderbolt: { effect: 'electricity', type: 'beam-from-attacker' },
  ThunderShock: { effect: 'electricOrbs', type: 'projectile' },
  Thunder: { effect: 'electricity', type: 'burst-on-target' },
  ZapCannon: { effect: 'electricOrbs', type: 'projectile' },
  ThunderWave: { effect: 'electricOrbs', type: 'aura-self' },
  
  // 草系特殊
  SolarBeam: { effect: 'circleOfLight', type: 'beam-from-attacker' },
  RazorLeaf: { effect: 'airSlash', type: 'burst-on-target' },
  VineWhip: { effect: 'greenSpike', type: 'physical-hit' },
  
  // 冰系特殊
  IceBeam: { effect: 'blueShards', type: 'beam-from-attacker' },
  Blizzard: { effect: 'blueShards', type: 'burst-on-target' },
  AuroraBeam: { effect: 'blueBurst', type: 'beam-from-attacker' },
  SheerCold: { effect: 'blueBurst', type: 'burst-on-target' },
  
  // 超能力特殊
  Psychic: { effect: 'eclipsingOrb', type: 'burst-on-target' },
  ConfuseRay: { effect: 'goldStars', type: 'burst-on-target' },
  Hypnosis: { effect: 'graySmoke', type: 'aura-self' },
  
  // 一般系特殊
  Tackle: { effect: 'circleImpact', type: 'physical-hit' },
  BodySlam: { effect: 'circleImpact', type: 'physical-hit' },
  DoubleEdge: { effect: 'circleImpact', type: 'physical-hit' },
  TakeDown: { effect: 'circleImpact', type: 'physical-hit' },
  SkullBash: { effect: 'crossImpact', type: 'physical-hit' },
  Scratch: { effect: 'clawSlash', type: 'physical-hit' },
  Cut: { effect: 'cut', type: 'physical-hit' },
  Slash: { effect: 'clawSlash2', type: 'physical-hit' },
  FurySwipes: { effect: 'furySwipes', type: 'physical-hit' },
  Bite: { effect: 'fangAttack', type: 'physical-hit' },
  Crunch: { effect: 'fangAttack', type: 'physical-hit' },
  HyperBeam: { effect: 'eclipsingOrb', type: 'beam-from-attacker' },
  Swift: { effect: 'goldStars', type: 'projectile' },
  TriAttack: { effect: 'eclipsingOrb', type: 'projectile' },
  Protect: { effect: 'greenLightWall', type: 'shield-self' },
  Safeguard: { effect: 'goldStars', type: 'shield-self' },
  Rest: { effect: 'amnesia', type: 'aura-self' },
  Growth: { effect: 'goldRing', type: 'aura-self' },
  Agility: { effect: 'airWave', type: 'aura-self' },
  FocusEnergy: { effect: 'focusEnergy', type: 'aura-self' },
  Disable: { effect: 'finger', type: 'aura-self' },
  LockOn: { effect: 'orb', type: 'aura-self' },
  Spikes: { effect: 'flatRock', type: 'ground-spread' },
  RainDance: { effect: 'blueShards', type: 'weather-fullscreen' },
  SunnyDay: { effect: 'firePlume', type: 'weather-fullscreen' },
  
  // 飞行特殊
  WingAttack: { effect: 'bird', type: 'physical-hit' },
  SkyAttack: { effect: 'airSlash', type: 'physical-hit' },
  Gust: { effect: 'airWave', type: 'burst-on-target' },
  MirrorMove: { effect: 'glass', type: 'aura-self' },
  Whirlwind: { effect: 'airWave', type: 'burst-on-target' },
  Peck: { effect: 'clawSlash', type: 'physical-hit' },
  DrillPeck: { effect: 'clawSlash2', type: 'physical-hit' },
  
  // 格斗特殊
  KarateChop: { effect: 'cut', type: 'physical-hit' },
  HighJumpKick: { effect: 'crossImpact', type: 'physical-hit' },
  JumpKick: { effect: 'crossImpact', type: 'physical-hit' },
  Submission: { effect: 'circleImpact', type: 'physical-hit' },
  SeismicToss: { effect: 'circleImpact', type: 'physical-hit' },
  
  // 地面特殊
  Earthquake: { effect: 'dirtMound', type: 'burst-on-target' },
  Dig: { effect: 'dirtMound', type: 'physical-hit' },
  Fissure: { effect: 'dirtMound', type: 'ground-spread' },
  
  // 岩石特殊
  RockThrow: { effect: 'flatRock', type: 'projectile' },
  RockSlide: { effect: 'flatRock', type: 'burst-on-target' },
  
  // 毒系特殊
  PoisonSting: { effect: 'greenSpike', type: 'physical-hit' },
  PoisonFang: { effect: 'fangAttack', type: 'physical-hit', tint: '#e040fb' },
  Acid: { effect: 'blackSmoke', type: 'burst-on-target' },
  Sludge: { effect: 'blackSmoke', type: 'projectile' },
  
  // 虫系特殊
  StringShot: { effect: 'breath', type: 'aura-self' },
  PinMissile: { effect: 'greenSpike', type: 'projectile' },
  Twineedle: { effect: 'greenSpike', type: 'physical-hit' },
  
  // 幽灵特殊
  Lick: { effect: 'breath', type: 'physical-hit' },
  NightShade: { effect: 'blackSmoke', type: 'burst-on-target' },
  
  // 钢系特殊
  MetalClaw: { effect: 'clawSlash', type: 'physical-hit' },
  
  // 龙系特殊
  DragonRage: { effect: 'circleOfLight', type: 'burst-on-target' },
  
  // 状态技能通用
  Growl: { effect: 'breath', type: 'aura-self' },
  TailWhip: { effect: 'breath', type: 'aura-self' },
  Leer: { effect: 'breath', type: 'aura-self' },
  Screech: { effect: 'breath', type: 'aura-self' },
  SandAttack: { effect: 'flyingDirt', type: 'burst-on-target' },
  Smokescreen: { effect: 'blackSmoke', type: 'burst-on-target' },
  Flash: { effect: 'circleOfLight', type: 'aura-self' },
  Harden: { effect: 'goldRing', type: 'aura-self' },
  Withdraw: { effect: 'goldRing', type: 'aura-self' },
  Minimize: { effect: 'graySmoke', type: 'aura-self' },
  DefenseCurl: { effect: 'goldRing', type: 'aura-self' },
  Barrier: { effect: 'greenLightWall', type: 'shield-self' },
  LightScreen: { effect: 'greenLightWall', type: 'shield-self' },
  Reflect: { effect: 'greenLightWall', type: 'shield-self' },
};

// 生成映射
const MOVE_TO_EFFECT_NEW = {};

for (const [name, m] of Object.entries(moveDetails)) {
  const moveId = m.id;
  
  // 1. 先检查特殊映射
  if (SPECIAL_MAP[moveId]) {
    MOVE_TO_EFFECT_NEW[moveId] = SPECIAL_MAP[moveId];
    continue;
  }
  
  // 2. 按属性+类型映射
  const type = m.type;
  const category = m.category;
  
  if (type === 'Normal') {
    if (category === 'Physical') {
      MOVE_TO_EFFECT_NEW[moveId] = TYPE_EFFECT_MAP.Normal_phys;
    } else if (category === 'Special') {
      MOVE_TO_EFFECT_NEW[moveId] = TYPE_EFFECT_MAP.Normal_spec;
    } else {
      MOVE_TO_EFFECT_NEW[moveId] = TYPE_EFFECT_MAP.Normal_status;
    }
  } else if (TYPE_EFFECT_MAP[type]) {
    MOVE_TO_EFFECT_NEW[moveId] = TYPE_EFFECT_MAP[type];
  } else {
    // 默认
    MOVE_TO_EFFECT_NEW[moveId] = { effect: 'circleImpact', type: 'physical-hit' };
  }
}

// 输出为JS对象
let lines = [];
lines.push('// === 技能特效映射 (188个技能) ===');
lines.push('// 根据技能属性和类型自动映射, 特殊技能单独配置');
lines.push('const MOVE_TO_EFFECT = {');

for (const [moveId, mapping] of Object.entries(MOVE_TO_EFFECT_NEW)) {
  const tintStr = mapping.tint ? `, tint: '${mapping.tint}'` : '';
  lines.push(`  ${moveId}: { effect: '${mapping.effect}', type: '${mapping.type}'${tintStr} },`);
}

lines.push('};');
lines.push('');

fs.writeFileSync('tools/move_effect_map.json', JSON.stringify(MOVE_TO_EFFECT_NEW, null, 2));
fs.writeFileSync('tools/move_effect_map.js', lines.join('\n'));
console.log('Generated effect mapping for', Object.keys(MOVE_TO_EFFECT_NEW).length, 'moves');
