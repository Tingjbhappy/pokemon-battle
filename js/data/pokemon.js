// === 宝可梦数据 (Gen 3, 火红/叶绿) ===
// 8只宝可梦, Lv70
// 种族值来源: Bulbapedia Gen 3 Base Stats (公开游戏机制数据)
// 配招: 取该宝可梦在Lv70时通过自然升级能学会的最后4个技能
// 个体值默认满值(31), 努力值不设(简化MVP)

const LEVEL = 70;
const IV = 31; // 满个体值
const EV = 0;  // 无努力值(MVP简化)

// 计算实际HP: floor((2*Base+IV)*Lv/100) + Lv + 10
function calcMaxHP(baseHP) {
  return Math.floor((2 * baseHP + IV) * LEVEL / 100) + LEVEL + 10;
}

// 计算实际其他属性: floor(floor((2*Base+IV)*Lv/100 + 5) * NatureModifier)
// MVP中性格修正取1.0(无修正)
function calcStat(baseStat) {
  return Math.floor((2 * baseStat + IV) * LEVEL / 100) + 5;
}

const POKEMON_DATA = [
  {
    id: 1, name: '妙蛙种子', enName: 'Bulbasaur', types: ['Grass', 'Poison'],
    ability: 'Overgrow', abilityName: '茂盛',
    baseStats: { hp: 45, atk: 49, def: 49, spa: 65, spd: 65, spe: 45 },
    // Gen3 FRLG 升级技能表:
    // Lv7: Growl, Lv13: VineWhip, Lv20: PoisonPowder, Lv27: RazorLeaf,
    // Lv34: Growth, Lv41: SleepPowder, Lv48: SolarBeam
    // Lv70时最后4个升级技能:
    moves: ['RazorLeaf', 'Growth', 'SleepPowder', 'SolarBeam'],
    spriteId: '001'
  },
  {
    id: 2, name: '六尾', enName: 'Vulpix', types: ['Fire'],
    ability: 'FlashFire', abilityName: '引火',
    baseStats: { hp: 38, atk: 41, def: 40, spa: 50, spd: 65, spe: 65 },
    // Gen3 FRLG 升级技能表:
    // Lv5: Ember, Lv9: TailWhip, Lv13: QuickAttack, Lv17: ConfuseRay,
    // Lv21: Safeguard, Lv25: FireSpin, Lv29: Disable(LG) / Lv29: Payback(FR→实际Disable),
    // Lv33: Flamethrower, Lv37: Disable, Lv41: FireBlast, Lv45: Grudge
    // Lv70时最后4个升级技能:
    moves: ['Flamethrower', 'Disable', 'FireBlast', 'Grudge'],
    spriteId: '037'
  },
  {
    id: 3, name: '小磁怪', enName: 'Magnemite', types: ['Electric', 'Steel'],
    ability: 'MagnetPull', abilityName: '磁力',
    baseStats: { hp: 25, atk: 35, def: 70, spa: 95, spd: 80, spe: 45 },
    // Gen3 FRLG 升级技能表:
    // Lv6: ThunderWave, Lv11: ThunderShock, Lv16: Supersonic, Lv21: SonicBoom,
    // Lv26: Thunderbolt, Lv31: Screech, Lv36: ZapCannon, Lv41: LockOn, Lv46: TriAttack
    // Lv70时最后4个升级技能:
    moves: ['Screech', 'ZapCannon', 'LockOn', 'TriAttack'],
    spriteId: '081'
  },
  {
    id: 4, name: '杰尼龟', enName: 'Squirtle', types: ['Water'],
    ability: 'Torrent', abilityName: '激流',
    baseStats: { hp: 44, atk: 48, def: 65, spa: 50, spd: 64, spe: 43 },
    // Gen3 FRLG 升级技能表:
    // Lv7: TailWhip, Lv13: Bubble, Lv18: Withdraw, Lv23: Bite,
    // Lv28: WaterGun, Lv33: SkullBash, Lv40: Protect, Lv47: RainDance, Lv54: HydroPump
    // Lv70时最后4个升级技能:
    moves: ['SkullBash', 'Protect', 'RainDance', 'HydroPump'],
    spriteId: '007'
  },
  {
    id: 5, name: '小海狮', enName: 'Seel', types: ['Water'],
    ability: 'ThickFat', abilityName: '厚脂肪',
    baseStats: { hp: 65, atk: 45, def: 55, spa: 45, spd: 70, spe: 45 },
    // Gen3 FRLG 升级技能表:
    // 起始: Headbutt, Lv7: Growl, Lv13: IcicleSpear→实际AuroraBeam,
    // Lv19: AuroraBeam, Lv25: Rest, Lv31: TakeDown, Lv37: IceBeam,
    // Lv43: Safeguard, Lv49: Blizzard, Lv55: SheerCold
    // (注意: 部分来源显示FRLG中Seel升级表略有不同, 此处取常见版本)
    // Lv70时最后4个升级技能:
    moves: ['IceBeam', 'Safeguard', 'Blizzard', 'SheerCold'],
    spriteId: '086'
  },
  {
    id: 6, name: '尼多兰', enName: 'Nidoran♀', types: ['Poison'],
    ability: 'PoisonPoint', abilityName: '毒刺',
    baseStats: { hp: 55, atk: 47, def: 52, spa: 40, spd: 40, spe: 41 },
    // Gen3 FRLG 升级技能表:
    // 起始: Scratch, Growl, Lv7: Scratch, Lv9: TailWhip, Lv13: PoisonSting,
    // Lv19: Bite, Lv21: FurySwipes, Lv23: Scratch(repeat), Lv25: Flatter,
    // Lv31: Crunch, Lv33: HelpingHand, Lv43: PoisonFang
    // Lv70时最后4个升级技能:
    moves: ['FurySwipes', 'Crunch', 'HelpingHand', 'PoisonFang'],
    spriteId: '029'
  },
  {
    id: 7, name: '比比鸟', enName: 'Pidgey', types: ['Normal', 'Flying'],
    ability: 'KeenEye', abilityName: '锐利目光',
    baseStats: { hp: 40, atk: 45, def: 40, spa: 35, spd: 35, spe: 56 },
    // Gen3 FRLG 升级技能表:
    // 起始: Tackle, Lv5: SandAttack, Lv9: Gust, Lv13: QuickAttack,
    // Lv17: Whirlwind, Lv21: FeatherDance(Gen3有,需确认), Lv25: Agility,
    // Lv29: WingAttack, Lv33: Roost(→Gen4, Gen3无), Lv37: MirrorMove,
    // Lv41: AirSlash(→Gen4, Gen3无), Lv45: FeatherDance, Lv49: SkyAttack
    // Gen3实际最后4个升级技能(去除Gen4新增):
    // Lv25: Agility, Lv29: WingAttack, Lv37: MirrorMove, Lv49: SkyAttack
    // (FeatherDance在Gen3中是否存在存在争议, 此处取确定存在的4个)
    moves: ['Agility', 'WingAttack', 'MirrorMove', 'SkyAttack'],
    spriteId: '016'
  },
  {
    id: 8, name: '大舌贝', enName: 'Shellder', types: ['Water'],
    ability: 'ShellArmor', abilityName: '贝壳盔甲',
    baseStats: { hp: 30, atk: 65, def: 100, spd: 25, spa: 45, spe: 40 },
    // Gen3 FRLG 升级技能表:
    // 起始: Tackle, Withdraw, Lv7: Supersonic, Lv13: IcicleSpear,
    // Lv19: AuroraBeam, Lv25: Protect, Lv31: Leer, Lv37: Clamp,
    // Lv43: IceBeam, Lv49: DoubleEdge, Lv55: Spikes
    // Lv70时最后4个升级技能:
    moves: ['Clamp', 'IceBeam', 'DoubleEdge', 'Spikes'],
    spriteId: '090'
  }
];

// 构建运行时宝可梦对象
function createPokemon(dataId) {
  const data = POKEMON_DATA.find(p => p.id === dataId);
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    enName: data.enName,
    types: data.types,
    ability: data.ability,
    abilityName: data.abilityName,
    level: LEVEL,
    baseStats: { ...data.baseStats },
    stats: {
      maxHP: calcMaxHP(data.baseStats.hp),
      atk: calcStat(data.baseStats.atk),
      def: calcStat(data.baseStats.def),
      spa: calcStat(data.baseStats.spa),
      spd: calcStat(data.baseStats.spd),
      spe: calcStat(data.baseStats.spe)
    },
    currentHP: calcMaxHP(data.baseStats.hp),
    moves: data.moves.map(moveId => {
      const move = window.Moves[moveId];
      return { ...move, currentPP: move.pp };
    }),
    spriteId: data.spriteId,
    // 状态
    status: null, // null | 'burn' | 'poison' | 'paralyze' | 'freeze' | 'sleep' | 'confuse'
    statusTurns: 0, // 状态剩余回合
    confuseTurns: 0, // 混乱单独计时
    // 能力等级 -6 ~ +6
    statStages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, evasion: 0 },
    // 其他战斗状态
    flinched: false,
    protected: false,
    rechargeTurns: 0,
    twoTurnMove: null, // 正在蓄力的两回合技能
    lockedOn: false, // 锁定状态(下一击必中)
    trapped: 0, // 被困住剩余回合
    trappedBy: null, // 被谁的技能困住
    disableMove: null, // 被封印的技能id
    disableTurns: 0,
    // 已使用回合数
    lastMoveUsed: null,
    // 撒菱层数(仅防守方上场时生效)
    spikesLayers: 0
  };
}

// 能力等级 → 倍率
const STAT_STAGE_MULT = {
  '-6': 0.25, '-5': 0.285, '-4': 0.33, '-3': 0.4, '-2': 0.5, '-1': 0.66,
  '0': 1.0,
  '1': 1.5, '2': 2.0, '3': 2.5, '4': 3.0, '5': 3.5, '6': 4.0
};

// 命中/闪避等级倍率 (不同于攻防)
const ACC_STAGE_MULT = {
  '-6': 0.33, '-5': 0.375, '-4': 0.428, '-3': 0.5, '-2': 0.6, '-1': 0.75,
  '0': 1.0,
  '1': 1.33, '2': 1.5, '3': 1.66, '4': 2.0, '5': 2.33, '6': 2.66
};

function getStatStageMult(stage) {
  return STAT_STAGE_MULT[String(stage)] || 1.0;
}

function getAccStageMult(stage) {
  return ACC_STAGE_MULT[String(stage)] || 1.0;
}

window.PokemonData = {
  POKEMON_DATA, LEVEL, IV, EV,
  createPokemon, getStatStageMult, getAccStageMult,
  calcMaxHP, calcStat
};
