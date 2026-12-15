// === Mega进化数据模块 ===
// 定义第一世代中拥有mega进化的宝可梦的mega形态数据
// Mega形态统一为80级，种族值来源: PokeAPI

const MEGA_LEVEL = 80;
const MEGA_IV = 31;
const MEGA_EV = 0;

function calcMegaMaxHP(baseHP) {
  return Math.floor((2 * baseHP + MEGA_IV) * MEGA_LEVEL / 100) + MEGA_LEVEL + 10;
}

function calcMegaStat(baseStat) {
  return Math.floor((2 * baseStat + MEGA_IV) * MEGA_LEVEL / 100) + 5;
}

// Mega进化数据表
// baseId: 原始宝可梦ID
// megaId: mega形态标识（用于spriteId后缀）
// name: mega形态中文名
// enName: mega形态英文名
// types: 属性（mega形态可能改变属性）
// baseStats: mega形态种族值
// moves: mega形态技能（4个）
// spriteId: 原始spriteId（图片路径用 spriteId + '_mega' 或 '_mega_x'/'_mega_y'）
// megaForm: 'mega' | 'mega_x' | 'mega_y'
const MEGA_DATA = [
  {
    baseId: 3, name: 'Mega妙蛙花', enName: 'mega-venusaur',
    types: ['Grass', 'Poison'],
    ability: 'thick-fat', abilityName: '厚脂肪',
    baseStats: { hp: 80, atk: 100, def: 120, spa: 110, spd: 110, spe: 80 },
    moves: ['SweetScent', 'Growth', 'Synthesis', 'SolarBeam'],
    spriteId: '003', megaForm: 'mega'
  },
  {
    baseId: 6, name: 'Mega喷火龙X', enName: 'mega-charizard-x',
    types: ['Fire', 'Dragon'],
    ability: 'tough-claws', abilityName: '硬爪',
    baseStats: { hp: 78, atk: 130, def: 111, spa: 130, spd: 85, spe: 100 },
    moves: ['DragonDance', 'Outrage', 'Slash', 'Earthquake'],
    spriteId: '006', megaForm: 'mega_x'
  },
  {
    baseId: 6, name: 'Mega喷火龙Y', enName: 'mega-charizard-y',
    types: ['Fire', 'Flying'],
    ability: 'drought', abilityName: '日照',
    baseStats: { hp: 78, atk: 104, def: 78, spa: 159, spd: 115, spe: 100 },
    moves: ['SunnyDay', 'FireBlast', 'HeatWave', 'Flamethrower'],
    spriteId: '006', megaForm: 'mega_y'
  },
  {
    baseId: 9, name: 'Mega水箭龟', enName: 'mega-blastoise',
    types: ['Water'],
    ability: 'mega-launcher', abilityName: '超级发射器',
    baseStats: { hp: 79, atk: 103, def: 120, spa: 135, spd: 115, spe: 78 },
    moves: ['Protect', 'RainDance', 'SkullBash', 'HydroPump'],
    spriteId: '009', megaForm: 'mega'
  },
  {
    baseId: 15, name: 'Mega大针蜂', enName: 'mega-beedrill',
    types: ['Bug', 'Poison'],
    ability: 'adaptability', abilityName: '适应力',
    baseStats: { hp: 65, atk: 150, def: 40, spa: 15, spd: 80, spe: 145 },
    moves: ['Pursuit', 'PinMissile', 'Agility', 'Endeavor'],
    spriteId: '015', megaForm: 'mega'
  },
  {
    baseId: 18, name: 'Mega大比鸟', enName: 'mega-pidgeot',
    types: ['Normal', 'Flying'],
    ability: 'no-guard', abilityName: '无防守',
    baseStats: { hp: 83, atk: 80, def: 80, spa: 135, spd: 80, spe: 121 },
    moves: ['WingAttack', 'FeatherDance', 'Agility', 'MirrorMove'],
    spriteId: '018', megaForm: 'mega'
  },
  {
    baseId: 65, name: 'Mega胡地', enName: 'mega-alakazam',
    types: ['Psychic'],
    ability: 'trace', abilityName: '复制',
    baseStats: { hp: 55, atk: 50, def: 65, spa: 175, spd: 105, spe: 150 },
    moves: ['FutureSight', 'CalmMind', 'Psychic', 'Trick'],
    spriteId: '065', megaForm: 'mega'
  },
  {
    baseId: 80, name: 'Mega呆壳兽', enName: 'mega-slowbro',
    types: ['Water', 'Psychic'],
    ability: 'shell-armor', abilityName: '贝壳盔甲',
    baseStats: { hp: 95, atk: 75, def: 180, spa: 130, spd: 80, spe: 30 },
    moves: ['Amnesia', 'Withdraw', 'Psychic', 'PsychUp'],
    spriteId: '080', megaForm: 'mega'
  },
  {
    baseId: 94, name: 'Mega耿鬼', enName: 'mega-gengar',
    types: ['Ghost', 'Poison'],
    ability: 'shadow-tag', abilityName: '影子陷阱',
    baseStats: { hp: 60, atk: 65, def: 80, spa: 170, spd: 95, spe: 130 },
    moves: ['DestinyBond', 'ShadowBall', 'Nightmare', 'MeanLook'],
    spriteId: '094', megaForm: 'mega'
  },
  {
    baseId: 115, name: 'Mega袋兽', enName: 'mega-kangaskhan',
    types: ['Normal'],
    ability: 'parental-bond', abilityName: '亲子爱',
    baseStats: { hp: 105, atk: 125, def: 100, spa: 60, spd: 100, spe: 100 },
    moves: ['Rage', 'Endure', 'DizzyPunch', 'Reversal'],
    spriteId: '115', megaForm: 'mega'
  },
  {
    baseId: 127, name: 'Mega凯罗斯', enName: 'mega-pinsir',
    types: ['Bug', 'Flying'],
    ability: 'aerilate', abilityName: '飞行皮肤',
    baseStats: { hp: 65, atk: 155, def: 120, spa: 65, spd: 90, spe: 105 },
    moves: ['BrickBreak', 'Guillotine', 'Submission', 'SwordsDance'],
    spriteId: '127', megaForm: 'mega'
  },
  {
    baseId: 130, name: 'Mega暴鲤龙', enName: 'mega-gyarados',
    types: ['Water', 'Dark'],
    ability: 'mold-breaker', abilityName: '破格',
    baseStats: { hp: 95, atk: 155, def: 109, spa: 70, spd: 130, spe: 81 },
    moves: ['HydroPump', 'RainDance', 'DragonDance', 'HyperBeam'],
    spriteId: '130', megaForm: 'mega'
  },
  {
    baseId: 142, name: 'Mega化石翼龙', enName: 'mega-aerodactyl',
    types: ['Rock', 'Flying'],
    ability: 'tough-claws', abilityName: '硬爪',
    baseStats: { hp: 80, atk: 135, def: 85, spa: 70, spd: 95, spe: 150 },
    moves: ['AncientPower', 'ScaryFace', 'TakeDown', 'HyperBeam'],
    spriteId: '142', megaForm: 'mega'
  },
  {
    baseId: 150, name: 'Mega超梦X', enName: 'mega-mewtwo-x',
    types: ['Psychic', 'Fighting'],
    ability: 'steadfast', abilityName: '不屈之心',
    baseStats: { hp: 106, atk: 190, def: 100, spa: 154, spd: 100, spe: 130 },
    moves: ['Superpower', 'CrossChop', 'Psychic', 'SwordsDance'],
    spriteId: '150', megaForm: 'mega_x'
  },
  {
    baseId: 150, name: 'Mega超梦Y', enName: 'mega-mewtwo-y',
    types: ['Psychic'],
    ability: 'insomnia', abilityName: '不眠',
    baseStats: { hp: 106, atk: 110, def: 90, spa: 194, spd: 120, spe: 140 },
    moves: ['Psychic', 'FutureSight', 'CalmMind', 'FireBlast'],
    spriteId: '150', megaForm: 'mega_y'
  },
];

// 根据原始宝可梦ID获取mega形态列表（有些宝可梦有多个mega形态）
function getMegaForms(baseId) {
  return MEGA_DATA.filter(m => m.baseId === baseId);
}

// 判断宝可梦是否拥有mega进化能力
function hasMegaEvolution(baseId) {
  return MEGA_DATA.some(m => m.baseId === baseId);
}

// 获取mega形态的图片路径后缀
function getMegaSpriteSuffix(megaForm) {
  return megaForm; // 'mega' | 'mega_x' | 'mega_y'
}

// 获取mega形态的完整spriteId（用于图片路径）
function getMegaSpriteId(baseSpriteId, megaForm) {
  return baseSpriteId + '_' + megaForm;
}

// 创建mega形态的宝可梦对象（基于原始宝可梦的数据）
function createMegaPokemon(baseId, megaForm) {
  const megaData = MEGA_DATA.find(m => m.baseId === baseId && m.megaForm === megaForm);
  if (!megaData) return null;

  const baseData = window.PokemonData.POKEMON_DATA.find(p => p.id === baseId);
  if (!baseData) return null;

  return {
    id: baseData.id,
    name: megaData.name,
    enName: megaData.enName,
    types: megaData.types,
    ability: megaData.ability,
    abilityName: megaData.abilityName,
    level: MEGA_LEVEL,
    baseStats: { ...megaData.baseStats },
    stats: {
      maxHP: calcMegaMaxHP(megaData.baseStats.hp),
      atk: calcMegaStat(megaData.baseStats.atk),
      def: calcMegaStat(megaData.baseStats.def),
      spa: calcMegaStat(megaData.baseStats.spa),
      spd: calcMegaStat(megaData.baseStats.spd),
      spe: calcMegaStat(megaData.baseStats.spe)
    },
    currentHP: calcMegaMaxHP(megaData.baseStats.hp), // 满血参战
    moves: megaData.moves.map(moveId => {
      const move = window.Moves[moveId];
      return move ? { ...move, currentPP: move.pp } : null;
    }).filter(m => m),
    spriteId: megaData.spriteId,
    megaForm: megaData.megaForm,
    megaSpriteId: getMegaSpriteId(megaData.spriteId, megaData.megaForm),
    // 状态
    status: null,
    statusTurns: 0,
    confuseTurns: 0,
    statStages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, evasion: 0 },
    flinched: false,
    protected: false,
    rechargeTurns: 0,
    twoTurnMove: null,
    lockedOn: false,
    trapped: 0,
    trappedBy: null,
    disableMove: null,
    disableTurns: 0,
    lastMoveUsed: null,
    spikesLayers: 0,
    isMega: true,
  };
}

window.MegaData = {
  MEGA_DATA,
  MEGA_LEVEL,
  getMegaForms,
  hasMegaEvolution,
  getMegaSpriteId,
  createMegaPokemon,
  calcMegaMaxHP,
  calcMegaStat,
};
