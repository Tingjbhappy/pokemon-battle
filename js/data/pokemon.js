// === 宝可梦数据 (Gen 1 - 151只, Lv70) ===
// 种族值来源: PokeAPI
// 配招: 取该宝可梦在FRLG中Lv70时通过升级能学会的最后4个技能
// 个体值默认满值(31), 努力值不设(简化)

const LEVEL = 70;
const IV = 31;
const EV = 0;

function calcMaxHP(baseHP) {
  return Math.floor((2 * baseHP + IV) * LEVEL / 100) + LEVEL + 10;
}

function calcStat(baseStat) {
  return Math.floor((2 * baseStat + IV) * LEVEL / 100) + 5;
}

const POKEMON_DATA = [
  {
    id: 1, name: '妙蛙种子', enName: 'bulbasaur', types: ['Grass', 'Poison'],
    ability: 'overgrow', abilityName: '茂盛',
    baseStats: { hp: 45, atk: 49, def: 49, spa: 65, spd: 65, spe: 45 },
    moves: ['SweetScent', 'Growth', 'Synthesis', 'SolarBeam'],
    spriteId: '001'
  },
  {
    id: 2, name: '妙蛙草', enName: 'ivysaur', types: ['Grass', 'Poison'],
    ability: 'overgrow', abilityName: '茂盛',
    baseStats: { hp: 60, atk: 62, def: 63, spa: 80, spd: 80, spe: 60 },
    moves: ['SweetScent', 'Growth', 'Synthesis', 'SolarBeam'],
    spriteId: '002'
  },
  {
    id: 3, name: '妙蛙花', enName: 'venusaur', types: ['Grass', 'Poison'],
    ability: 'overgrow', abilityName: '茂盛',
    baseStats: { hp: 80, atk: 82, def: 83, spa: 100, spd: 100, spe: 80 },
    moves: ['SweetScent', 'Growth', 'Synthesis', 'SolarBeam'],
    spriteId: '003'
  },
  {
    id: 4, name: '小火龙', enName: 'charmander', types: ['Fire'],
    ability: 'blaze', abilityName: '猛火',
    baseStats: { hp: 39, atk: 52, def: 43, spa: 60, spd: 50, spe: 65 },
    moves: ['Flamethrower', 'Slash', 'DragonRage', 'FireSpin'],
    spriteId: '004'
  },
  {
    id: 5, name: '火恐龙', enName: 'charmeleon', types: ['Fire'],
    ability: 'blaze', abilityName: '猛火',
    baseStats: { hp: 58, atk: 64, def: 58, spa: 80, spd: 65, spe: 80 },
    moves: ['Flamethrower', 'Slash', 'DragonRage', 'FireSpin'],
    spriteId: '005'
  },
  {
    id: 6, name: '喷火龙', enName: 'charizard', types: ['Fire', 'Flying'],
    ability: 'blaze', abilityName: '猛火',
    baseStats: { hp: 78, atk: 84, def: 78, spa: 109, spd: 85, spe: 100 },
    moves: ['WingAttack', 'Slash', 'DragonRage', 'FireSpin'],
    spriteId: '006'
  },
  {
    id: 7, name: '杰尼龟', enName: 'squirtle', types: ['Water'],
    ability: 'torrent', abilityName: '激流',
    baseStats: { hp: 44, atk: 48, def: 65, spa: 50, spd: 64, spe: 43 },
    moves: ['Protect', 'RainDance', 'SkullBash', 'HydroPump'],
    spriteId: '007'
  },
  {
    id: 8, name: '卡咪龟', enName: 'wartortle', types: ['Water'],
    ability: 'torrent', abilityName: '激流',
    baseStats: { hp: 59, atk: 63, def: 80, spa: 65, spd: 80, spe: 58 },
    moves: ['Protect', 'RainDance', 'SkullBash', 'HydroPump'],
    spriteId: '008'
  },
  {
    id: 9, name: '水箭龟', enName: 'blastoise', types: ['Water'],
    ability: 'torrent', abilityName: '激流',
    baseStats: { hp: 79, atk: 83, def: 100, spa: 85, spd: 105, spe: 78 },
    moves: ['Protect', 'RainDance', 'SkullBash', 'HydroPump'],
    spriteId: '009'
  },
  {
    id: 10, name: '绿毛虫', enName: 'caterpie', types: ['Bug'],
    ability: 'shield-dust', abilityName: '鳞粉',
    baseStats: { hp: 45, atk: 30, def: 35, spa: 20, spd: 20, spe: 45 },
    moves: ['Tackle', 'StringShot'],
    spriteId: '010'
  },
  {
    id: 11, name: '铁甲蛹', enName: 'metapod', types: ['Bug'],
    ability: 'shed-skin', abilityName: '蜕皮',
    baseStats: { hp: 50, atk: 20, def: 55, spa: 25, spd: 25, spe: 30 },
    moves: ['Harden', 'Harden'],
    spriteId: '011'
  },
  {
    id: 12, name: '巴大蝶', enName: 'butterfree', types: ['Bug', 'Flying'],
    ability: 'compound-eyes', abilityName: '复眼',
    baseStats: { hp: 60, atk: 45, def: 50, spa: 90, spd: 80, spe: 70 },
    moves: ['Gust', 'Psybeam', 'Safeguard', 'SilverWind'],
    spriteId: '012'
  },
  {
    id: 13, name: '独角虫', enName: 'weedle', types: ['Bug', 'Poison'],
    ability: 'shield-dust', abilityName: '鳞粉',
    baseStats: { hp: 40, atk: 35, def: 30, spa: 20, spd: 20, spe: 50 },
    moves: ['PoisonSting', 'StringShot'],
    spriteId: '013'
  },
  {
    id: 14, name: '铁壳蛹', enName: 'kakuna', types: ['Bug', 'Poison'],
    ability: 'shed-skin', abilityName: '蜕皮',
    baseStats: { hp: 45, atk: 25, def: 50, spa: 25, spd: 25, spe: 35 },
    moves: ['Harden', 'Harden'],
    spriteId: '014'
  },
  {
    id: 15, name: '大针蜂', enName: 'beedrill', types: ['Bug', 'Poison'],
    ability: 'swarm', abilityName: '虫之预感',
    baseStats: { hp: 65, atk: 90, def: 40, spa: 45, spd: 80, spe: 75 },
    moves: ['Pursuit', 'PinMissile', 'Agility', 'Endeavor'],
    spriteId: '015'
  },
  {
    id: 16, name: '波波', enName: 'pidgey', types: ['Normal', 'Flying'],
    ability: 'keen-eye', abilityName: '锐利目光',
    baseStats: { hp: 40, atk: 45, def: 40, spa: 35, spd: 35, spe: 56 },
    moves: ['WingAttack', 'FeatherDance', 'Agility', 'MirrorMove'],
    spriteId: '016'
  },
  {
    id: 17, name: '比比鸟', enName: 'pidgeotto', types: ['Normal', 'Flying'],
    ability: 'keen-eye', abilityName: '锐利目光',
    baseStats: { hp: 63, atk: 60, def: 55, spa: 50, spd: 50, spe: 71 },
    moves: ['WingAttack', 'FeatherDance', 'Agility', 'MirrorMove'],
    spriteId: '017'
  },
  {
    id: 18, name: '大比鸟', enName: 'pidgeot', types: ['Normal', 'Flying'],
    ability: 'keen-eye', abilityName: '锐利目光',
    baseStats: { hp: 83, atk: 80, def: 75, spa: 70, spd: 70, spe: 101 },
    moves: ['WingAttack', 'FeatherDance', 'Agility', 'MirrorMove'],
    spriteId: '018'
  },
  {
    id: 19, name: '小拉达', enName: 'rattata', types: ['Normal'],
    ability: 'run-away', abilityName: '逃跑',
    baseStats: { hp: 30, atk: 56, def: 35, spa: 25, spd: 35, spe: 72 },
    moves: ['FocusEnergy', 'Pursuit', 'SuperFang', 'Endeavor'],
    spriteId: '019'
  },
  {
    id: 20, name: '拉达', enName: 'raticate', types: ['Normal'],
    ability: 'run-away', abilityName: '逃跑',
    baseStats: { hp: 55, atk: 81, def: 60, spa: 50, spd: 70, spe: 97 },
    moves: ['ScaryFace', 'Pursuit', 'SuperFang', 'Endeavor'],
    spriteId: '020'
  },
  {
    id: 21, name: '烈雀', enName: 'spearow', types: ['Normal', 'Flying'],
    ability: 'keen-eye', abilityName: '锐利目光',
    baseStats: { hp: 40, atk: 60, def: 30, spa: 31, spd: 31, spe: 70 },
    moves: ['AerialAce', 'MirrorMove', 'DrillPeck', 'Agility'],
    spriteId: '021'
  },
  {
    id: 22, name: '大嘴雀', enName: 'fearow', types: ['Normal', 'Flying'],
    ability: 'keen-eye', abilityName: '锐利目光',
    baseStats: { hp: 65, atk: 90, def: 65, spa: 61, spd: 61, spe: 100 },
    moves: ['Pursuit', 'MirrorMove', 'DrillPeck', 'Agility'],
    spriteId: '022'
  },
  {
    id: 23, name: '阿柏蛇', enName: 'ekans', types: ['Poison'],
    ability: 'intimidate', abilityName: '威吓',
    baseStats: { hp: 35, atk: 60, def: 44, spa: 40, spd: 54, spe: 55 },
    moves: ['Stockpile', 'SpitUp', 'Swallow', 'Haze'],
    spriteId: '023'
  },
  {
    id: 24, name: '阿柏怪', enName: 'arbok', types: ['Poison'],
    ability: 'intimidate', abilityName: '威吓',
    baseStats: { hp: 60, atk: 95, def: 69, spa: 65, spd: 79, spe: 80 },
    moves: ['Stockpile', 'SpitUp', 'Swallow', 'Haze'],
    spriteId: '024'
  },
  {
    id: 25, name: '皮卡丘', enName: 'pikachu', types: ['Electric'],
    ability: 'static', abilityName: '静电',
    baseStats: { hp: 35, atk: 55, def: 40, spa: 50, spd: 50, spe: 90 },
    moves: ['Thunderbolt', 'Agility', 'Thunder', 'LightScreen'],
    spriteId: '025'
  },
  {
    id: 26, name: '雷丘', enName: 'raichu', types: ['Electric'],
    ability: 'static', abilityName: '静电',
    baseStats: { hp: 60, atk: 90, def: 55, spa: 90, spd: 80, spe: 110 },
    moves: ['TailWhip', 'ThunderShock', 'Thunderbolt', 'QuickAttack'],
    spriteId: '026'
  },
  {
    id: 27, name: '穿山鼠', enName: 'sandshrew', types: ['Ground'],
    ability: 'sand-veil', abilityName: '沙隐',
    baseStats: { hp: 50, atk: 75, def: 85, spa: 20, spd: 30, spe: 40 },
    moves: ['Swift', 'FurySwipes', 'SandTomb', 'Sandstorm'],
    spriteId: '027'
  },
  {
    id: 28, name: '穿山王', enName: 'sandslash', types: ['Ground'],
    ability: 'sand-veil', abilityName: '沙隐',
    baseStats: { hp: 75, atk: 100, def: 110, spa: 45, spd: 55, spe: 65 },
    moves: ['Swift', 'FurySwipes', 'SandTomb', 'Sandstorm'],
    spriteId: '028'
  },
  {
    id: 29, name: '尼多兰', enName: 'nidoran-f', types: ['Poison'],
    ability: 'poison-point', abilityName: '毒刺',
    baseStats: { hp: 55, atk: 47, def: 52, spa: 40, spd: 40, spe: 41 },
    moves: ['HelpingHand', 'FurySwipes', 'Flatter', 'Crunch'],
    spriteId: '029'
  },
  {
    id: 30, name: '尼多娜', enName: 'nidorina', types: ['Poison'],
    ability: 'poison-point', abilityName: '毒刺',
    baseStats: { hp: 70, atk: 62, def: 67, spa: 55, spd: 55, spe: 56 },
    moves: ['HelpingHand', 'FurySwipes', 'Flatter', 'Crunch'],
    spriteId: '030'
  },
  {
    id: 31, name: '尼多后', enName: 'nidoqueen', types: ['Poison', 'Ground'],
    ability: 'poison-point', abilityName: '毒刺',
    baseStats: { hp: 90, atk: 92, def: 87, spa: 75, spd: 85, spe: 76 },
    moves: ['TailWhip', 'PoisonSting', 'BodySlam', 'Superpower'],
    spriteId: '031'
  },
  {
    id: 32, name: '尼多朗', enName: 'nidoran-m', types: ['Poison'],
    ability: 'poison-point', abilityName: '毒刺',
    baseStats: { hp: 46, atk: 57, def: 40, spa: 40, spd: 40, spe: 50 },
    moves: ['HelpingHand', 'FuryAttack', 'Flatter', 'HornDrill'],
    spriteId: '032'
  },
  {
    id: 33, name: '尼多力诺', enName: 'nidorino', types: ['Poison'],
    ability: 'poison-point', abilityName: '毒刺',
    baseStats: { hp: 61, atk: 72, def: 57, spa: 55, spd: 55, spe: 65 },
    moves: ['HelpingHand', 'FuryAttack', 'Flatter', 'HornDrill'],
    spriteId: '033'
  },
  {
    id: 34, name: '尼多王', enName: 'nidoking', types: ['Poison', 'Ground'],
    ability: 'poison-point', abilityName: '毒刺',
    baseStats: { hp: 81, atk: 102, def: 77, spa: 85, spd: 75, spe: 85 },
    moves: ['Peck', 'FocusEnergy', 'Thrash', 'Megahorn'],
    spriteId: '034'
  },
  {
    id: 35, name: '皮皮', enName: 'clefairy', types: ['Fairy'],
    ability: 'cute-charm', abilityName: '迷人之躯',
    baseStats: { hp: 70, atk: 45, def: 48, spa: 60, spd: 65, spe: 35 },
    moves: ['CosmicPower', 'Moonlight', 'LightScreen', 'MeteorMash'],
    spriteId: '035'
  },
  {
    id: 36, name: '皮可西', enName: 'clefable', types: ['Fairy'],
    ability: 'cute-charm', abilityName: '迷人之躯',
    baseStats: { hp: 95, atk: 70, def: 73, spa: 95, spd: 90, spe: 60 },
    moves: ['DoubleSlap', 'Sing', 'Minimize', 'Metronome'],
    spriteId: '036'
  },
  {
    id: 37, name: '六尾', enName: 'vulpix', types: ['Fire'],
    ability: 'flash-fire', abilityName: '引火',
    baseStats: { hp: 38, atk: 41, def: 40, spa: 50, spd: 65, spe: 65 },
    moves: ['Flamethrower', 'Safeguard', 'Grudge', 'FireSpin'],
    spriteId: '037'
  },
  {
    id: 38, name: '九尾', enName: 'ninetales', types: ['Fire'],
    ability: 'flash-fire', abilityName: '引火',
    baseStats: { hp: 73, atk: 76, def: 75, spa: 81, spd: 100, spe: 100 },
    moves: ['Flamethrower', 'FireBlast', 'QuickAttack', 'ConfuseRay'],
    spriteId: '038'
  },
  {
    id: 39, name: '胖丁', enName: 'jigglypuff', types: ['Normal', 'Fairy'],
    ability: 'cute-charm', abilityName: '迷人之躯',
    baseStats: { hp: 115, atk: 45, def: 20, spa: 45, spd: 25, spe: 20 },
    moves: ['BodySlam', 'Mimic', 'HyperVoice', 'DoubleEdge'],
    spriteId: '039'
  },
  {
    id: 40, name: '胖可丁', enName: 'wigglytuff', types: ['Normal', 'Fairy'],
    ability: 'cute-charm', abilityName: '迷人之躯',
    baseStats: { hp: 140, atk: 70, def: 45, spa: 85, spd: 50, spe: 45 },
    moves: ['DoubleSlap', 'Sing', 'Disable', 'DefenseCurl'],
    spriteId: '040'
  },
  {
    id: 41, name: '超音蝠', enName: 'zubat', types: ['Poison', 'Flying'],
    ability: 'inner-focus', abilityName: '精神力',
    baseStats: { hp: 40, atk: 45, def: 35, spa: 30, spd: 40, spe: 55 },
    moves: ['AirCutter', 'MeanLook', 'PoisonFang', 'Haze'],
    spriteId: '041'
  },
  {
    id: 42, name: '大嘴蝠', enName: 'golbat', types: ['Poison', 'Flying'],
    ability: 'inner-focus', abilityName: '精神力',
    baseStats: { hp: 75, atk: 80, def: 70, spa: 65, spd: 75, spe: 90 },
    moves: ['AirCutter', 'MeanLook', 'PoisonFang', 'Haze'],
    spriteId: '042'
  },
  {
    id: 43, name: '走路草', enName: 'oddish', types: ['Grass', 'Poison'],
    ability: 'chlorophyll', abilityName: '叶绿素',
    baseStats: { hp: 45, atk: 50, def: 55, spa: 75, spd: 65, spe: 30 },
    moves: ['SleepPowder', 'Acid', 'Moonlight', 'PetalDance'],
    spriteId: '043'
  },
  {
    id: 44, name: '臭臭花', enName: 'gloom', types: ['Grass', 'Poison'],
    ability: 'chlorophyll', abilityName: '叶绿素',
    baseStats: { hp: 60, atk: 65, def: 70, spa: 85, spd: 75, spe: 40 },
    moves: ['SleepPowder', 'Acid', 'Moonlight', 'PetalDance'],
    spriteId: '044'
  },
  {
    id: 45, name: '霸王花', enName: 'vileplume', types: ['Grass', 'Poison'],
    ability: 'chlorophyll', abilityName: '叶绿素',
    baseStats: { hp: 75, atk: 80, def: 85, spa: 110, spd: 90, spe: 50 },
    moves: ['MegaDrain', 'StunSpore', 'Aromatherapy', 'PetalDance'],
    spriteId: '045'
  },
  {
    id: 46, name: '派拉斯', enName: 'paras', types: ['Bug', 'Grass'],
    ability: 'effect-spore', abilityName: '孢子',
    baseStats: { hp: 35, atk: 70, def: 55, spa: 45, spd: 55, spe: 25 },
    moves: ['Slash', 'Growth', 'GigaDrain', 'Aromatherapy'],
    spriteId: '046'
  },
  {
    id: 47, name: '派拉斯特', enName: 'parasect', types: ['Bug', 'Grass'],
    ability: 'effect-spore', abilityName: '孢子',
    baseStats: { hp: 60, atk: 95, def: 80, spa: 60, spd: 80, spe: 30 },
    moves: ['Slash', 'Growth', 'GigaDrain', 'Aromatherapy'],
    spriteId: '047'
  },
  {
    id: 48, name: '毛球', enName: 'venonat', types: ['Bug', 'Poison'],
    ability: 'compound-eyes', abilityName: '复眼',
    baseStats: { hp: 60, atk: 55, def: 50, spa: 40, spd: 55, spe: 45 },
    moves: ['StunSpore', 'Psybeam', 'SleepPowder', 'Psychic'],
    spriteId: '048'
  },
  {
    id: 49, name: '摩鲁蛾', enName: 'venomoth', types: ['Bug', 'Poison'],
    ability: 'shield-dust', abilityName: '鳞粉',
    baseStats: { hp: 70, atk: 65, def: 60, spa: 90, spd: 75, spe: 90 },
    moves: ['Gust', 'Psybeam', 'SleepPowder', 'Psychic'],
    spriteId: '049'
  },
  {
    id: 50, name: '地鼠', enName: 'diglett', types: ['Ground'],
    ability: 'sand-veil', abilityName: '沙隐',
    baseStats: { hp: 10, atk: 55, def: 25, spa: 35, spd: 45, spe: 95 },
    moves: ['MudSlap', 'Slash', 'Earthquake', 'Fissure'],
    spriteId: '050'
  },
  {
    id: 51, name: '三地鼠', enName: 'dugtrio', types: ['Ground'],
    ability: 'sand-veil', abilityName: '沙隐',
    baseStats: { hp: 35, atk: 100, def: 50, spa: 50, spd: 70, spe: 120 },
    moves: ['SandTomb', 'Slash', 'Earthquake', 'Fissure'],
    spriteId: '051'
  },
  {
    id: 52, name: '喵喵', enName: 'meowth', types: ['Normal'],
    ability: 'pickup', abilityName: '捡拾',
    baseStats: { hp: 40, atk: 45, def: 35, spa: 40, spd: 40, spe: 90 },
    moves: ['FurySwipes', 'Slash', 'FakeOut', 'Swagger'],
    spriteId: '052'
  },
  {
    id: 53, name: '猫老大', enName: 'persian', types: ['Normal'],
    ability: 'limber', abilityName: '柔软',
    baseStats: { hp: 65, atk: 70, def: 60, spa: 65, spd: 65, spe: 115 },
    moves: ['FurySwipes', 'Slash', 'FakeOut', 'Swagger'],
    spriteId: '053'
  },
  {
    id: 54, name: '可达鸭', enName: 'psyduck', types: ['Water'],
    ability: 'damp', abilityName: '湿气',
    baseStats: { hp: 50, atk: 52, def: 48, spa: 65, spd: 50, spe: 55 },
    moves: ['Screech', 'PsychUp', 'FurySwipes', 'HydroPump'],
    spriteId: '054'
  },
  {
    id: 55, name: '哥达鸭', enName: 'golduck', types: ['Water'],
    ability: 'damp', abilityName: '湿气',
    baseStats: { hp: 80, atk: 82, def: 78, spa: 95, spd: 80, spe: 85 },
    moves: ['Screech', 'PsychUp', 'FurySwipes', 'HydroPump'],
    spriteId: '055'
  },
  {
    id: 56, name: '猴怪', enName: 'mankey', types: ['Fighting'],
    ability: 'vital-spirit', abilityName: '精神力',
    baseStats: { hp: 40, atk: 80, def: 35, spa: 35, spd: 45, spe: 70 },
    moves: ['CrossChop', 'Swagger', 'Screech', 'Thrash'],
    spriteId: '056'
  },
  {
    id: 57, name: '火暴猴', enName: 'primeape', types: ['Fighting'],
    ability: 'vital-spirit', abilityName: '精神力',
    baseStats: { hp: 65, atk: 105, def: 60, spa: 60, spd: 70, spe: 95 },
    moves: ['CrossChop', 'Swagger', 'Screech', 'Thrash'],
    spriteId: '057'
  },
  {
    id: 58, name: '卡蒂狗', enName: 'growlithe', types: ['Fire'],
    ability: 'intimidate', abilityName: '威吓',
    baseStats: { hp: 55, atk: 70, def: 45, spa: 70, spd: 50, spe: 60 },
    moves: ['FlameWheel', 'HelpingHand', 'Agility', 'Flamethrower'],
    spriteId: '058'
  },
  {
    id: 59, name: '风速狗', enName: 'arcanine', types: ['Fire'],
    ability: 'intimidate', abilityName: '威吓',
    baseStats: { hp: 90, atk: 110, def: 80, spa: 100, spd: 80, spe: 95 },
    moves: ['Roar', 'Ember', 'OdorSleuth', 'ExtremeSpeed'],
    spriteId: '059'
  },
  {
    id: 60, name: '蚊香蝌蚪', enName: 'poliwag', types: ['Water'],
    ability: 'water-absorb', abilityName: '蓄水',
    baseStats: { hp: 40, atk: 50, def: 40, spa: 40, spd: 40, spe: 90 },
    moves: ['RainDance', 'BodySlam', 'BellyDrum', 'HydroPump'],
    spriteId: '060'
  },
  {
    id: 61, name: '蚊香君', enName: 'poliwhirl', types: ['Water'],
    ability: 'water-absorb', abilityName: '蓄水',
    baseStats: { hp: 65, atk: 65, def: 65, spa: 50, spd: 50, spe: 90 },
    moves: ['RainDance', 'BodySlam', 'BellyDrum', 'HydroPump'],
    spriteId: '061'
  },
  {
    id: 62, name: '蚊香泳士', enName: 'poliwrath', types: ['Water', 'Fighting'],
    ability: 'water-absorb', abilityName: '蓄水',
    baseStats: { hp: 90, atk: 95, def: 95, spa: 70, spd: 90, spe: 70 },
    moves: ['Submission', 'Hypnosis', 'Submission', 'MindReader'],
    spriteId: '062'
  },
  {
    id: 63, name: '凯西', enName: 'abra', types: ['Psychic'],
    ability: 'synchronize', abilityName: '同步',
    baseStats: { hp: 25, atk: 20, def: 15, spa: 105, spd: 55, spe: 90 },
    moves: ['Teleport'],
    spriteId: '063'
  },
  {
    id: 64, name: '勇基拉', enName: 'kadabra', types: ['Psychic'],
    ability: 'synchronize', abilityName: '同步',
    baseStats: { hp: 40, atk: 35, def: 30, spa: 120, spd: 70, spe: 105 },
    moves: ['FutureSight', 'RolePlay', 'Psychic', 'Trick'],
    spriteId: '064'
  },
  {
    id: 65, name: '胡地', enName: 'alakazam', types: ['Psychic'],
    ability: 'synchronize', abilityName: '同步',
    baseStats: { hp: 55, atk: 50, def: 45, spa: 135, spd: 95, spe: 120 },
    moves: ['FutureSight', 'CalmMind', 'Psychic', 'Trick'],
    spriteId: '065'
  },
  {
    id: 66, name: '腕力', enName: 'machop', types: ['Fighting'],
    ability: 'guts', abilityName: '毅力',
    baseStats: { hp: 70, atk: 80, def: 50, spa: 35, spd: 35, spe: 35 },
    moves: ['Submission', 'CrossChop', 'ScaryFace', 'DynamicPunch'],
    spriteId: '066'
  },
  {
    id: 67, name: '豪力', enName: 'machoke', types: ['Fighting'],
    ability: 'guts', abilityName: '毅力',
    baseStats: { hp: 80, atk: 100, def: 70, spa: 50, spd: 60, spe: 45 },
    moves: ['Submission', 'CrossChop', 'ScaryFace', 'DynamicPunch'],
    spriteId: '067'
  },
  {
    id: 68, name: '怪力', enName: 'machamp', types: ['Fighting'],
    ability: 'guts', abilityName: '毅力',
    baseStats: { hp: 90, atk: 130, def: 80, spa: 65, spd: 85, spe: 55 },
    moves: ['Submission', 'CrossChop', 'ScaryFace', 'DynamicPunch'],
    spriteId: '068'
  },
  {
    id: 69, name: '喇叭芽', enName: 'bellsprout', types: ['Grass', 'Poison'],
    ability: 'chlorophyll', abilityName: '叶绿素',
    baseStats: { hp: 50, atk: 75, def: 35, spa: 70, spd: 30, spe: 40 },
    moves: ['Acid', 'SweetScent', 'RazorLeaf', 'Slam'],
    spriteId: '069'
  },
  {
    id: 70, name: '口呆花', enName: 'weepinbell', types: ['Grass', 'Poison'],
    ability: 'chlorophyll', abilityName: '叶绿素',
    baseStats: { hp: 65, atk: 90, def: 50, spa: 85, spd: 45, spe: 55 },
    moves: ['Acid', 'SweetScent', 'RazorLeaf', 'Slam'],
    spriteId: '070'
  },
  {
    id: 71, name: '大食花', enName: 'victreebel', types: ['Grass', 'Poison'],
    ability: 'chlorophyll', abilityName: '叶绿素',
    baseStats: { hp: 80, atk: 105, def: 65, spa: 100, spd: 70, spe: 70 },
    moves: ['SweetScent', 'Stockpile', 'SpitUp', 'Swallow'],
    spriteId: '071'
  },
  {
    id: 72, name: '玛瑙水母', enName: 'tentacool', types: ['Water', 'Poison'],
    ability: 'clear-body', abilityName: '恒净之躯',
    baseStats: { hp: 40, atk: 40, def: 35, spa: 50, spd: 100, spe: 70 },
    moves: ['Wrap', 'Barrier', 'Screech', 'HydroPump'],
    spriteId: '072'
  },
  {
    id: 73, name: '毒刺水母', enName: 'tentacruel', types: ['Water', 'Poison'],
    ability: 'clear-body', abilityName: '恒净之躯',
    baseStats: { hp: 80, atk: 70, def: 65, spa: 80, spd: 120, spe: 100 },
    moves: ['Wrap', 'Barrier', 'Screech', 'HydroPump'],
    spriteId: '073'
  },
  {
    id: 74, name: '小拳石', enName: 'geodude', types: ['Rock', 'Ground'],
    ability: 'rock-head', abilityName: '坚硬脑袋',
    baseStats: { hp: 40, atk: 80, def: 100, spa: 30, spd: 30, spe: 20 },
    moves: ['RockBlast', 'Earthquake', 'Explosion', 'DoubleEdge'],
    spriteId: '074'
  },
  {
    id: 75, name: '隆隆石', enName: 'graveler', types: ['Rock', 'Ground'],
    ability: 'rock-head', abilityName: '坚硬脑袋',
    baseStats: { hp: 55, atk: 95, def: 115, spa: 45, spd: 45, spe: 35 },
    moves: ['RockBlast', 'Earthquake', 'Explosion', 'DoubleEdge'],
    spriteId: '075'
  },
  {
    id: 76, name: '隆隆岩', enName: 'golem', types: ['Rock', 'Ground'],
    ability: 'rock-head', abilityName: '坚硬脑袋',
    baseStats: { hp: 80, atk: 120, def: 130, spa: 55, spd: 65, spe: 45 },
    moves: ['RockBlast', 'Earthquake', 'Explosion', 'DoubleEdge'],
    spriteId: '076'
  },
  {
    id: 77, name: '小火马', enName: 'ponyta', types: ['Fire'],
    ability: 'run-away', abilityName: '逃跑',
    baseStats: { hp: 50, atk: 85, def: 55, spa: 65, spd: 65, spe: 90 },
    moves: ['TakeDown', 'Agility', 'Bounce', 'FireBlast'],
    spriteId: '077'
  },
  {
    id: 78, name: '烈焰马', enName: 'rapidash', types: ['Fire'],
    ability: 'run-away', abilityName: '逃跑',
    baseStats: { hp: 65, atk: 100, def: 70, spa: 80, spd: 80, spe: 105 },
    moves: ['Agility', 'FuryAttack', 'Bounce', 'FireBlast'],
    spriteId: '078'
  },
  {
    id: 79, name: '呆呆兽', enName: 'slowpoke', types: ['Water', 'Psychic'],
    ability: 'oblivious', abilityName: '迟钝',
    baseStats: { hp: 90, atk: 65, def: 65, spa: 40, spd: 40, spe: 15 },
    moves: ['Headbutt', 'Amnesia', 'Psychic', 'PsychUp'],
    spriteId: '079'
  },
  {
    id: 80, name: '呆壳兽', enName: 'slowbro', types: ['Water', 'Psychic'],
    ability: 'oblivious', abilityName: '迟钝',
    baseStats: { hp: 95, atk: 75, def: 110, spa: 100, spd: 80, spe: 30 },
    moves: ['Amnesia', 'Withdraw', 'Psychic', 'PsychUp'],
    spriteId: '080'
  },
  {
    id: 81, name: '小磁怪', enName: 'magnemite', types: ['Electric', 'Steel'],
    ability: 'magnet-pull', abilityName: '磁力',
    baseStats: { hp: 25, atk: 35, def: 70, spa: 95, spd: 55, spe: 45 },
    moves: ['LockOn', 'Swift', 'Screech', 'ZapCannon'],
    spriteId: '081'
  },
  {
    id: 82, name: '三合一磁怪', enName: 'magneton', types: ['Electric', 'Steel'],
    ability: 'magnet-pull', abilityName: '磁力',
    baseStats: { hp: 50, atk: 60, def: 95, spa: 120, spd: 70, spe: 70 },
    moves: ['LockOn', 'TriAttack', 'Screech', 'ZapCannon'],
    spriteId: '082'
  },
  {
    id: 83, name: '大葱鸭', enName: 'farfetchd', types: ['Normal', 'Flying'],
    ability: 'keen-eye', abilityName: '锐利目光',
    baseStats: { hp: 52, atk: 90, def: 55, spa: 58, spd: 62, spe: 60 },
    moves: ['SwordsDance', 'Agility', 'Slash', 'FalseSwipe'],
    spriteId: '083'
  },
  {
    id: 84, name: '嘟嘟', enName: 'doduo', types: ['Normal', 'Flying'],
    ability: 'run-away', abilityName: '逃跑',
    baseStats: { hp: 35, atk: 85, def: 45, spa: 35, spd: 35, spe: 75 },
    moves: ['Rage', 'Uproar', 'DrillPeck', 'Agility'],
    spriteId: '084'
  },
  {
    id: 85, name: '嘟嘟利', enName: 'dodrio', types: ['Normal', 'Flying'],
    ability: 'run-away', abilityName: '逃跑',
    baseStats: { hp: 60, atk: 110, def: 70, spa: 60, spd: 60, spe: 110 },
    moves: ['Rage', 'Uproar', 'DrillPeck', 'Agility'],
    spriteId: '085'
  },
  {
    id: 86, name: '小海狮', enName: 'seel', types: ['Water'],
    ability: 'thick-fat', abilityName: '厚脂肪',
    baseStats: { hp: 65, atk: 45, def: 55, spa: 45, spd: 70, spe: 45 },
    moves: ['Rest', 'TakeDown', 'IceBeam', 'Safeguard'],
    spriteId: '086'
  },
  {
    id: 87, name: '白海狮', enName: 'dewgong', types: ['Water', 'Ice'],
    ability: 'thick-fat', abilityName: '厚脂肪',
    baseStats: { hp: 90, atk: 70, def: 80, spa: 70, spd: 95, spe: 70 },
    moves: ['SheerCold', 'TakeDown', 'IceBeam', 'Safeguard'],
    spriteId: '087'
  },
  {
    id: 88, name: '臭泥', enName: 'grimer', types: ['Poison'],
    ability: 'stench', abilityName: 'stench',
    baseStats: { hp: 80, atk: 80, def: 50, spa: 40, spd: 50, spe: 25 },
    moves: ['Screech', 'AcidArmor', 'SludgeBomb', 'Memento'],
    spriteId: '088'
  },
  {
    id: 89, name: '臭臭泥', enName: 'muk', types: ['Poison'],
    ability: 'stench', abilityName: 'stench',
    baseStats: { hp: 105, atk: 105, def: 75, spa: 65, spd: 100, spe: 50 },
    moves: ['Screech', 'AcidArmor', 'SludgeBomb', 'Memento'],
    spriteId: '089'
  },
  {
    id: 90, name: '大舌贝', enName: 'shellder', types: ['Water'],
    ability: 'shell-armor', abilityName: '贝壳盔甲',
    baseStats: { hp: 30, atk: 65, def: 100, spa: 45, spd: 25, spe: 40 },
    moves: ['Protect', 'Leer', 'Clamp', 'IceBeam'],
    spriteId: '090'
  },
  {
    id: 91, name: '刺甲贝', enName: 'cloyster', types: ['Water', 'Ice'],
    ability: 'shell-armor', abilityName: '贝壳盔甲',
    baseStats: { hp: 50, atk: 95, def: 180, spa: 85, spd: 45, spe: 70 },
    moves: ['HydroPump', 'IceBeam', 'SpikeCannon', 'Protect'],
    spriteId: '091'
  },
  {
    id: 92, name: '鬼斯', enName: 'gastly', types: ['Ghost', 'Poison'],
    ability: 'levitate', abilityName: 'levitate',
    baseStats: { hp: 30, atk: 35, def: 30, spa: 100, spd: 35, spe: 80 },
    moves: ['DestinyBond', 'ShadowBall', 'Nightmare', 'MeanLook'],
    spriteId: '092'
  },
  {
    id: 93, name: '鬼斯通', enName: 'haunter', types: ['Ghost', 'Poison'],
    ability: 'levitate', abilityName: 'levitate',
    baseStats: { hp: 45, atk: 50, def: 45, spa: 115, spd: 55, spe: 95 },
    moves: ['DestinyBond', 'ShadowBall', 'Nightmare', 'MeanLook'],
    spriteId: '093'
  },
  {
    id: 94, name: '耿鬼', enName: 'gengar', types: ['Ghost', 'Poison'],
    ability: 'cursed-body', abilityName: '诅咒之躯',
    baseStats: { hp: 60, atk: 65, def: 60, spa: 130, spd: 75, spe: 110 },
    moves: ['DestinyBond', 'ShadowBall', 'Nightmare', 'MeanLook'],
    spriteId: '094'
  },
  {
    id: 95, name: '大岩蛇', enName: 'onix', types: ['Rock', 'Ground'],
    ability: 'rock-head', abilityName: '坚硬脑袋',
    baseStats: { hp: 35, atk: 45, def: 160, spa: 30, spd: 45, spe: 70 },
    moves: ['Slam', 'IronTail', 'SandTomb', 'DoubleEdge'],
    spriteId: '095'
  },
  {
    id: 96, name: '催眠貘', enName: 'drowzee', types: ['Psychic'],
    ability: 'insomnia', abilityName: '不眠',
    baseStats: { hp: 60, atk: 48, def: 45, spa: 43, spd: 90, spe: 42 },
    moves: ['Psychic', 'PsychUp', 'Swagger', 'FutureSight'],
    spriteId: '096'
  },
  {
    id: 97, name: '引梦貘人', enName: 'hypno', types: ['Psychic'],
    ability: 'insomnia', abilityName: '不眠',
    baseStats: { hp: 85, atk: 73, def: 70, spa: 73, spd: 115, spe: 67 },
    moves: ['Psychic', 'PsychUp', 'Swagger', 'FutureSight'],
    spriteId: '097'
  },
  {
    id: 98, name: '大钳蟹', enName: 'krabby', types: ['Water'],
    ability: 'hyper-cutter', abilityName: '怪力剪刀',
    baseStats: { hp: 30, atk: 105, def: 90, spa: 25, spd: 25, spe: 50 },
    moves: ['Guillotine', 'Protect', 'Crabhammer', 'Flail'],
    spriteId: '098'
  },
  {
    id: 99, name: '巨钳蟹', enName: 'kingler', types: ['Water'],
    ability: 'hyper-cutter', abilityName: '怪力剪刀',
    baseStats: { hp: 55, atk: 130, def: 115, spa: 50, spd: 50, spe: 75 },
    moves: ['Guillotine', 'Protect', 'Crabhammer', 'Flail'],
    spriteId: '099'
  },
  {
    id: 100, name: '霹雳电球', enName: 'voltorb', types: ['Electric'],
    ability: 'soundproof', abilityName: '隔音',
    baseStats: { hp: 40, atk: 30, def: 50, spa: 55, spd: 55, spe: 100 },
    moves: ['LightScreen', 'Swift', 'Explosion', 'MirrorCoat'],
    spriteId: '100'
  },
  {
    id: 101, name: '顽皮雷弹', enName: 'electrode', types: ['Electric'],
    ability: 'soundproof', abilityName: '隔音',
    baseStats: { hp: 60, atk: 50, def: 70, spa: 80, spd: 80, spe: 150 },
    moves: ['LightScreen', 'Swift', 'Explosion', 'MirrorCoat'],
    spriteId: '101'
  },
  {
    id: 102, name: '蛋蛋', enName: 'exeggcute', types: ['Grass', 'Psychic'],
    ability: 'chlorophyll', abilityName: '叶绿素',
    baseStats: { hp: 60, atk: 40, def: 80, spa: 60, spd: 45, spe: 40 },
    moves: ['StunSpore', 'PoisonPowder', 'SleepPowder', 'SolarBeam'],
    spriteId: '102'
  },
  {
    id: 103, name: '椰蛋树', enName: 'exeggutor', types: ['Grass', 'Psychic'],
    ability: 'chlorophyll', abilityName: '叶绿素',
    baseStats: { hp: 95, atk: 95, def: 85, spa: 125, spd: 75, spe: 55 },
    moves: ['Hypnosis', 'Barrage', 'Stomp', 'EggBomb'],
    spriteId: '103'
  },
  {
    id: 104, name: '卡拉卡拉', enName: 'cubone', types: ['Ground'],
    ability: 'rock-head', abilityName: '坚硬脑袋',
    baseStats: { hp: 50, atk: 50, def: 95, spa: 40, spd: 50, spe: 35 },
    moves: ['FalseSwipe', 'Thrash', 'BoneRush', 'DoubleEdge'],
    spriteId: '104'
  },
  {
    id: 105, name: '嘎啦嘎啦', enName: 'marowak', types: ['Ground'],
    ability: 'rock-head', abilityName: '坚硬脑袋',
    baseStats: { hp: 60, atk: 80, def: 110, spa: 50, spd: 80, spe: 45 },
    moves: ['FalseSwipe', 'Thrash', 'BoneRush', 'DoubleEdge'],
    spriteId: '105'
  },
  {
    id: 106, name: '飞腿郎', enName: 'hitmonlee', types: ['Fighting'],
    ability: 'limber', abilityName: '柔软',
    baseStats: { hp: 50, atk: 120, def: 53, spa: 35, spd: 110, spe: 87 },
    moves: ['Foresight', 'Endure', 'MegaKick', 'Reversal'],
    spriteId: '106'
  },
  {
    id: 107, name: '快拳郎', enName: 'hitmonchan', types: ['Fighting'],
    ability: 'keen-eye', abilityName: '锐利目光',
    baseStats: { hp: 50, atk: 105, def: 79, spa: 35, spd: 110, spe: 76 },
    moves: ['SkyUppercut', 'MegaPunch', 'Detect', 'Counter'],
    spriteId: '107'
  },
  {
    id: 108, name: '大舌头', enName: 'lickitung', types: ['Normal'],
    ability: 'own-tempo', abilityName: '我行我素',
    baseStats: { hp: 90, atk: 55, def: 75, spa: 60, spd: 75, spe: 30 },
    moves: ['Disable', 'Slam', 'Screech', 'Refresh'],
    spriteId: '108'
  },
  {
    id: 109, name: '瓦斯弹', enName: 'koffing', types: ['Poison'],
    ability: 'levitate', abilityName: 'levitate',
    baseStats: { hp: 40, atk: 65, def: 95, spa: 60, spd: 45, spe: 35 },
    moves: ['Haze', 'Explosion', 'DestinyBond', 'Memento'],
    spriteId: '109'
  },
  {
    id: 110, name: '双弹瓦斯', enName: 'weezing', types: ['Poison'],
    ability: 'levitate', abilityName: 'levitate',
    baseStats: { hp: 65, atk: 90, def: 120, spa: 85, spd: 70, spe: 60 },
    moves: ['Haze', 'Explosion', 'DestinyBond', 'Memento'],
    spriteId: '110'
  },
  {
    id: 111, name: '独角犀牛', enName: 'rhyhorn', types: ['Ground', 'Rock'],
    ability: 'lightning-rod', abilityName: '避雷针',
    baseStats: { hp: 80, atk: 85, def: 95, spa: 30, spd: 30, spe: 25 },
    moves: ['HornDrill', 'TakeDown', 'Earthquake', 'Megahorn'],
    spriteId: '111'
  },
  {
    id: 112, name: '钻角犀兽', enName: 'rhydon', types: ['Ground', 'Rock'],
    ability: 'lightning-rod', abilityName: '避雷针',
    baseStats: { hp: 105, atk: 130, def: 120, spa: 45, spd: 45, spe: 40 },
    moves: ['HornDrill', 'TakeDown', 'Earthquake', 'Megahorn'],
    spriteId: '112'
  },
  {
    id: 113, name: '吉利蛋', enName: 'chansey', types: ['Normal'],
    ability: 'natural-cure', abilityName: '自然回复',
    baseStats: { hp: 250, atk: 5, def: 5, spa: 35, spd: 105, spe: 50 },
    moves: ['EggBomb', 'DefenseCurl', 'LightScreen', 'DoubleEdge'],
    spriteId: '113'
  },
  {
    id: 114, name: '蔓藤怪', enName: 'tangela', types: ['Grass'],
    ability: 'chlorophyll', abilityName: '叶绿素',
    baseStats: { hp: 65, atk: 55, def: 115, spa: 100, spd: 40, spe: 60 },
    moves: ['MegaDrain', 'StunSpore', 'Slam', 'Tickle'],
    spriteId: '114'
  },
  {
    id: 115, name: '袋兽', enName: 'kangaskhan', types: ['Normal'],
    ability: 'early-bird', abilityName: '早起',
    baseStats: { hp: 105, atk: 95, def: 80, spa: 40, spd: 80, spe: 90 },
    moves: ['Rage', 'Endure', 'DizzyPunch', 'Reversal'],
    spriteId: '115'
  },
  {
    id: 116, name: '墨海马', enName: 'horsea', types: ['Water'],
    ability: 'swift-swim', abilityName: '悠游自如',
    baseStats: { hp: 30, atk: 40, def: 70, spa: 70, spd: 25, spe: 60 },
    moves: ['Twister', 'Agility', 'HydroPump', 'DragonDance'],
    spriteId: '116'
  },
  {
    id: 117, name: '海刺龙', enName: 'seadra', types: ['Water'],
    ability: 'poison-point', abilityName: '毒刺',
    baseStats: { hp: 55, atk: 65, def: 95, spa: 95, spd: 45, spe: 85 },
    moves: ['Twister', 'Agility', 'HydroPump', 'DragonDance'],
    spriteId: '117'
  },
  {
    id: 118, name: '角金鱼', enName: 'goldeen', types: ['Water'],
    ability: 'swift-swim', abilityName: '悠游自如',
    baseStats: { hp: 45, atk: 67, def: 60, spa: 35, spd: 50, spe: 63 },
    moves: ['Waterfall', 'HornDrill', 'Agility', 'Megahorn'],
    spriteId: '118'
  },
  {
    id: 119, name: '金鱼王', enName: 'seaking', types: ['Water'],
    ability: 'swift-swim', abilityName: '悠游自如',
    baseStats: { hp: 80, atk: 92, def: 65, spa: 65, spd: 80, spe: 68 },
    moves: ['Waterfall', 'HornDrill', 'Agility', 'Megahorn'],
    spriteId: '119'
  },
  {
    id: 120, name: '海星星', enName: 'staryu', types: ['Water'],
    ability: 'illuminate', abilityName: 'illuminate',
    baseStats: { hp: 30, atk: 45, def: 55, spa: 70, spd: 55, spe: 85 },
    moves: ['Minimize', 'LightScreen', 'CosmicPower', 'HydroPump'],
    spriteId: '120'
  },
  {
    id: 121, name: '宝石海星', enName: 'starmie', types: ['Water', 'Psychic'],
    ability: 'illuminate', abilityName: 'illuminate',
    baseStats: { hp: 60, atk: 75, def: 85, spa: 100, spd: 85, spe: 115 },
    moves: ['Recover', 'Swift', 'RapidSpin', 'ConfuseRay'],
    spriteId: '121'
  },
  {
    id: 122, name: '魔墙人偶', enName: 'mr-mime', types: ['Psychic', 'Fairy'],
    ability: 'soundproof', abilityName: '隔音',
    baseStats: { hp: 40, atk: 45, def: 65, spa: 100, spd: 120, spe: 90 },
    moves: ['RolePlay', 'Psychic', 'BatonPass', 'Safeguard'],
    spriteId: '122'
  },
  {
    id: 123, name: '飞天螳螂', enName: 'scyther', types: ['Bug', 'Flying'],
    ability: 'swarm', abilityName: '虫之预感',
    baseStats: { hp: 70, atk: 110, def: 80, spa: 55, spd: 80, spe: 105 },
    moves: ['Slash', 'SwordsDance', 'DoubleTeam', 'FuryCutter'],
    spriteId: '123'
  },
  {
    id: 124, name: '迷唇姐', enName: 'jynx', types: ['Ice', 'Psychic'],
    ability: 'oblivious', abilityName: '迟钝',
    baseStats: { hp: 65, atk: 50, def: 35, spa: 115, spd: 95, spe: 95 },
    moves: ['FakeTears', 'BodySlam', 'PerishSong', 'Blizzard'],
    spriteId: '124'
  },
  {
    id: 125, name: '电击兽', enName: 'electabuzz', types: ['Electric'],
    ability: 'static', abilityName: '静电',
    baseStats: { hp: 65, atk: 83, def: 57, spa: 95, spd: 85, spe: 105 },
    moves: ['Swift', 'Screech', 'Thunderbolt', 'Thunder'],
    spriteId: '125'
  },
  {
    id: 126, name: '鸭嘴火兽', enName: 'magmar', types: ['Fire'],
    ability: 'flame-body', abilityName: '火焰之躯',
    baseStats: { hp: 65, atk: 95, def: 57, spa: 100, spd: 85, spe: 93 },
    moves: ['SunnyDay', 'Flamethrower', 'ConfuseRay', 'FireBlast'],
    spriteId: '126'
  },
  {
    id: 127, name: '凯罗斯', enName: 'pinsir', types: ['Bug'],
    ability: 'hyper-cutter', abilityName: '怪力剪刀',
    baseStats: { hp: 65, atk: 125, def: 100, spa: 55, spd: 70, spe: 85 },
    moves: ['BrickBreak', 'Guillotine', 'Submission', 'SwordsDance'],
    spriteId: '127'
  },
  {
    id: 128, name: '肯泰罗', enName: 'tauros', types: ['Normal'],
    ability: 'intimidate', abilityName: '威吓',
    baseStats: { hp: 75, atk: 100, def: 95, spa: 40, spd: 70, spe: 110 },
    moves: ['Swagger', 'Rest', 'Thrash', 'TakeDown'],
    spriteId: '128'
  },
  {
    id: 129, name: '鲤鱼王', enName: 'magikarp', types: ['Water'],
    ability: 'swift-swim', abilityName: '悠游自如',
    baseStats: { hp: 20, atk: 10, def: 55, spa: 15, spd: 20, spe: 80 },
    moves: ['Splash', 'Tackle', 'Flail'],
    spriteId: '129'
  },
  {
    id: 130, name: '暴鲤龙', enName: 'gyarados', types: ['Water', 'Flying'],
    ability: 'intimidate', abilityName: '威吓',
    baseStats: { hp: 95, atk: 125, def: 79, spa: 60, spd: 100, spe: 81 },
    moves: ['HydroPump', 'RainDance', 'DragonDance', 'HyperBeam'],
    spriteId: '130'
  },
  {
    id: 131, name: '拉普拉斯', enName: 'lapras', types: ['Water', 'Ice'],
    ability: 'water-absorb', abilityName: '蓄水',
    baseStats: { hp: 130, atk: 85, def: 80, spa: 85, spd: 95, spe: 60 },
    moves: ['RainDance', 'Safeguard', 'HydroPump', 'SheerCold'],
    spriteId: '131'
  },
  {
    id: 132, name: '百变怪', enName: 'ditto', types: ['Normal'],
    ability: 'limber', abilityName: '柔软',
    baseStats: { hp: 48, atk: 48, def: 48, spa: 48, spd: 48, spe: 48 },
    moves: ['Transform'],
    spriteId: '132'
  },
  {
    id: 133, name: '伊布', enName: 'eevee', types: ['Normal'],
    ability: 'run-away', abilityName: '逃跑',
    baseStats: { hp: 55, atk: 55, def: 50, spa: 45, spd: 65, spe: 55 },
    moves: ['QuickAttack', 'Bite', 'BatonPass', 'TakeDown'],
    spriteId: '133'
  },
  {
    id: 134, name: '水伊布', enName: 'vaporeon', types: ['Water'],
    ability: 'water-absorb', abilityName: '蓄水',
    baseStats: { hp: 130, atk: 65, def: 60, spa: 110, spd: 95, spe: 65 },
    moves: ['AuroraBeam', 'Haze', 'AcidArmor', 'HydroPump'],
    spriteId: '134'
  },
  {
    id: 135, name: '雷伊布', enName: 'jolteon', types: ['Electric'],
    ability: 'volt-absorb', abilityName: 'volt-absorb',
    baseStats: { hp: 65, atk: 65, def: 60, spa: 110, spd: 95, spe: 130 },
    moves: ['PinMissile', 'ThunderWave', 'Agility', 'Thunder'],
    spriteId: '135'
  },
  {
    id: 136, name: '火伊布', enName: 'flareon', types: ['Fire'],
    ability: 'flash-fire', abilityName: '引火',
    baseStats: { hp: 65, atk: 130, def: 60, spa: 95, spd: 110, spe: 65 },
    moves: ['FireSpin', 'Smog', 'Leer', 'Flamethrower'],
    spriteId: '136'
  },
  {
    id: 137, name: '多边兽', enName: 'porygon', types: ['Normal'],
    ability: 'trace', abilityName: '复制',
    baseStats: { hp: 65, atk: 60, def: 70, spa: 85, spd: 75, spe: 40 },
    moves: ['LockOn', 'TriAttack', 'Recycle', 'ZapCannon'],
    spriteId: '137'
  },
  {
    id: 138, name: '菊石兽', enName: 'omanyte', types: ['Rock', 'Water'],
    ability: 'swift-swim', abilityName: '悠游自如',
    baseStats: { hp: 35, atk: 40, def: 100, spa: 90, spd: 55, spe: 35 },
    moves: ['Protect', 'Tickle', 'AncientPower', 'HydroPump'],
    spriteId: '138'
  },
  {
    id: 139, name: '多刺菊石兽', enName: 'omastar', types: ['Rock', 'Water'],
    ability: 'swift-swim', abilityName: '悠游自如',
    baseStats: { hp: 70, atk: 60, def: 125, spa: 115, spd: 70, spe: 55 },
    moves: ['SpikeCannon', 'Tickle', 'AncientPower', 'HydroPump'],
    spriteId: '139'
  },
  {
    id: 140, name: '化石盔', enName: 'kabuto', types: ['Rock', 'Water'],
    ability: 'swift-swim', abilityName: '悠游自如',
    baseStats: { hp: 30, atk: 80, def: 90, spa: 55, spd: 45, spe: 55 },
    moves: ['Endure', 'MetalSound', 'MegaDrain', 'AncientPower'],
    spriteId: '140'
  },
  {
    id: 141, name: '镰刀盔', enName: 'kabutops', types: ['Rock', 'Water'],
    ability: 'swift-swim', abilityName: '悠游自如',
    baseStats: { hp: 60, atk: 115, def: 105, spa: 65, spd: 70, spe: 80 },
    moves: ['Slash', 'MetalSound', 'MegaDrain', 'AncientPower'],
    spriteId: '141'
  },
  {
    id: 142, name: '化石翼龙', enName: 'aerodactyl', types: ['Rock', 'Flying'],
    ability: 'rock-head', abilityName: '坚硬脑袋',
    baseStats: { hp: 80, atk: 105, def: 65, spa: 60, spd: 75, spe: 130 },
    moves: ['AncientPower', 'ScaryFace', 'TakeDown', 'HyperBeam'],
    spriteId: '142'
  },
  {
    id: 143, name: '卡比兽', enName: 'snorlax', types: ['Normal'],
    ability: 'immunity', abilityName: 'immunity',
    baseStats: { hp: 160, atk: 110, def: 65, spa: 65, spd: 110, spe: 30 },
    moves: ['Block', 'Covet', 'Rollout', 'HyperBeam'],
    spriteId: '143'
  },
  {
    id: 144, name: '急冻鸟', enName: 'articuno', types: ['Ice', 'Flying'],
    ability: 'pressure', abilityName: '压迫感',
    baseStats: { hp: 90, atk: 85, def: 100, spa: 95, spd: 125, spe: 85 },
    moves: ['IceBeam', 'Reflect', 'Blizzard', 'SheerCold'],
    spriteId: '144'
  },
  {
    id: 145, name: '闪电鸟', enName: 'zapdos', types: ['Electric', 'Flying'],
    ability: 'pressure', abilityName: '压迫感',
    baseStats: { hp: 90, atk: 90, def: 85, spa: 125, spd: 90, spe: 100 },
    moves: ['DrillPeck', 'Charge', 'LightScreen', 'Thunder'],
    spriteId: '145'
  },
  {
    id: 146, name: '火焰鸟', enName: 'moltres', types: ['Fire', 'Flying'],
    ability: 'pressure', abilityName: '压迫感',
    baseStats: { hp: 90, atk: 100, def: 90, spa: 125, spd: 85, spe: 90 },
    moves: ['Flamethrower', 'Safeguard', 'HeatWave', 'SkyAttack'],
    spriteId: '146'
  },
  {
    id: 147, name: '迷你龙', enName: 'dratini', types: ['Dragon'],
    ability: 'shed-skin', abilityName: '蜕皮',
    baseStats: { hp: 41, atk: 64, def: 45, spa: 50, spd: 50, spe: 50 },
    moves: ['Agility', 'Safeguard', 'Outrage', 'HyperBeam'],
    spriteId: '147'
  },
  {
    id: 148, name: '哈克龙', enName: 'dragonair', types: ['Dragon'],
    ability: 'shed-skin', abilityName: '蜕皮',
    baseStats: { hp: 61, atk: 84, def: 65, spa: 70, spd: 70, spe: 70 },
    moves: ['Agility', 'Safeguard', 'Outrage', 'HyperBeam'],
    spriteId: '148'
  },
  {
    id: 149, name: '快龙', enName: 'dragonite', types: ['Dragon', 'Flying'],
    ability: 'inner-focus', abilityName: '精神力',
    baseStats: { hp: 91, atk: 134, def: 95, spa: 100, spd: 100, spe: 80 },
    moves: ['Safeguard', 'WingAttack', 'Outrage', 'HyperBeam'],
    spriteId: '149'
  },
  {
    id: 150, name: '超梦', enName: 'mewtwo', types: ['Psychic'],
    ability: 'pressure', abilityName: '压迫感',
    baseStats: { hp: 106, atk: 110, def: 90, spa: 154, spd: 90, spe: 130 },
    moves: ['Psychic', 'PsychUp', 'FutureSight', 'Amnesia'],
    spriteId: '150'
  },
  {
    id: 151, name: '梦幻', enName: 'mew', types: ['Psychic'],
    ability: 'synchronize', abilityName: '同步',
    baseStats: { hp: 100, atk: 100, def: 100, spa: 100, spd: 100, spe: 100 },
    moves: ['MegaPunch', 'Metronome', 'Psychic', 'AncientPower'],
    spriteId: '151'
  },
];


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

// === 进化链数据（FRLG原版进化等级门槛）===
// key: 当前精灵ID, value: { to: 进化目标ID, expLevel: 需要达到的经验等级 }
// 经验等级 = 累积经验点数（每场战斗获得的exp之和）
// 未列出的精灵表示不可进化（已最终形态或无进化）
const EVOLUTION_DATA = {
  // 御三家
  1:  { to: 2,  expLevel: 16 },   // 妙蛙种子→妙蛙草
  2:  { to: 3,  expLevel: 32 },   // 妙蛙草→妙蛙花
  4:  { to: 5,  expLevel: 16 },   // 小火龙→火恐龙
  5:  { to: 6,  expLevel: 36 },   // 火恐龙→喷火龙
  7:  { to: 8,  expLevel: 16 },   // 杰尼龟→卡咪龟
  8:  { to: 9,  expLevel: 36 },   // 卡咪龟→水箭龟
  // 虫系
  10: { to: 11, expLevel: 7 },    // 绿毛虫→铁甲蛹
  11: { to: 12, expLevel: 10 },   // 铁甲蛹→巴大蝶
  13: { to: 14, expLevel: 7 },    // 独角虫→铁壳蛹
  14: { to: 15, expLevel: 10 },   // 铁壳蛹→大针蜂
  // 双尾
  16: { to: 17, expLevel: 18 },   // 波波→比比鸟
  17: { to: 18, expLevel: 36 },   // 比比鸟→大比鸟
  // 小拉达不进化
  19: { to: 20, expLevel: 20 },   // 小拉达→拉达
  // 列尾
  21: { to: 22, expLevel: 20 },   // 烈雀→大嘴雀
  // 阿柏
  23: { to: 24, expLevel: 22 },   // 阿柏蛇→阿柏怪
  // 皮卡丘
  25: { to: 26, expLevel: 22 },   // 皮卡丘→雷丘（雷之石简化为等级）
  // 穿山鼠
  27: { to: 28, expLevel: 22 },   // 穿山鼠→穿山王
  // 尼多
  29: { to: 30, expLevel: 16 },   // 尼多兰→尼多娜
  30: { to: 31, expLevel: 36 },   // 尼多娜→尼多后（月之石简化为等级）
  32: { to: 33, expLevel: 16 },   // 尼多朗→尼多力诺
  33: { to: 34, expLevel: 36 },   // 尼多力诺→尼多王（月之石简化为等级）
  // 皮皮
  35: { to: 36, expLevel: 28 },   // 皮皮→皮可西（月之石简化为等级）
  // 六尾
  37: { to: 38, expLevel: 28 },   // 六尾→九尾（火之石简化为等级）
  // 胖丁
  39: { to: 40, expLevel: 28 },   // 胖丁→胖可丁（月之石简化为等级）
  // 超音蝠
  41: { to: 42, expLevel: 22 },   // 超音蝠→大嘴蝠
  // 大嘴蝠→叉字蝠（Gen2，不在151中，不进化）
  // 喵喵
  52: { to: 53, expLevel: 28 },   // 喵喵→猫老大
  // 猴怪
  56: { to: 57, expLevel: 28 },   // 猴怪→火暴猴
  // 卡蒂狗
  58: { to: 59, expLevel: 28 },   // 卡蒂狗→风速狗（火之石简化为等级）
  // 蚊香蝌蚪
  60: { to: 61, expLevel: 25 },   // 蚊香蝌蚪→蚊香君
  61: { to: 62, expLevel: 36 },   // 蚊香君→蚊香泳士（水之石简化为等级）
  // 凯西
  63: { to: 64, expLevel: 16 },   // 凯西→勇基拉
  64: { to: 65, expLevel: 38 },   // 勇基拉→胡地（通信简化为等级）
  // 腕力
  66: { to: 67, expLevel: 28 },   // 腕力→豪力
  67: { to: 68, expLevel: 38 },   // 豪力→怪力（通信简化为等级）
  // 喇叭芽
  69: { to: 70, expLevel: 21 },   // 喇叭芽→口呆花
  70: { to: 71, expLevel: 34 },   // 口呆花→大食花（叶之石简化为等级）
  // 小拳石
  74: { to: 75, expLevel: 25 },   // 小拳石→隆隆石
  75: { to: 76, expLevel: 42 },   // 隆隆石→隆隆岩（通信简化为等级）
  // 小火马
  77: { to: 78, expLevel: 40 },   // 小火马→烈焰马
  // 呆呆兽→呆壳兽（水之石简化为等级）
  79: { to: 80, expLevel: 37 },   // 呆呆兽→呆壳兽
  // 小磁怪→三合一磁怪（Lv30进化，无进化石）
  81: { to: 82, expLevel: 30 },   // 小磁怪→三合一磁怪
  // 大舌贝
  90: { to: 91, expLevel: 30 },   // 大舌贝→刺甲贝（水之石简化为等级）
  // 鬼斯
  92: { to: 93, expLevel: 25 },   // 鬼斯→鬼斯通
  93: { to: 94, expLevel: 38 },   // 鬼斯通→耿鬼（通信简化为等级）
  // 大岩蛇→大钢蛇（Gen2，不在151中，不进化）
  // 素利普
  96: { to: 97, expLevel: 26 },   // 素利普→引梦貘人
  // 大舌头不进化
  // 海星星
  120: { to: 121, expLevel: 28 }, // 海星星→宝石海星（水之石简化为等级）
  // 鲤鱼王→暴鲤龙（Lv20进化）
  129: { to: 130, expLevel: 20 }, // 鲤鱼王→暴鲤龙
  // 魔墙人偶不进化
  // 蝌蚪
  98: { to: 99, expLevel: 25 },   // 蝌蚪→霸王蛙
  // 海豹
  86: { to: 87, expLevel: 34 },   // 海豹→白海狮
  // 臭泥
  88: { to: 89, expLevel: 38 },   // 臭泥→臭臭泥
  // 大舌贝已列
  // 瓦斯弹
  109: { to: 110, expLevel: 35 }, // 瓦斯弹→双弹瓦斯
  // 铁甲犀牛
  111: { to: 112, expLevel: 42 }, // 钻角犀兽→钻甲犀牛
  // 蔓藤怪不进化（Gen2添加进化）
  // 嘎啦嘎啦不进化（Gen2添加进化）
  // 迷你龙
  147: { to: 148, expLevel: 30 }, // 迷你龙→哈克龙
  148: { to: 149, expLevel: 55 }, // 哈克龙→快龙
};

window.PokemonData = {
  POKEMON_DATA, LEVEL, IV, EV,
  createPokemon, getStatStageMult, getAccStageMult,
  calcMaxHP, calcStat,
  EVOLUTION_DATA
};
