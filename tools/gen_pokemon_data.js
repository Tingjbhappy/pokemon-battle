// 生成 pokemon.js 和 moves.js
const fs = require('fs');

const raw = JSON.parse(fs.readFileSync('tools/gen1_raw.json','utf8'));
const movesRaw = JSON.parse(fs.readFileSync('tools/gen1_moves_raw.json','utf8'));
const moveDetails = JSON.parse(fs.readFileSync('tools/gen1_moves_detail.json','utf8'));
const cnNames = JSON.parse(fs.readFileSync('tools/gen1_cn_names.json','utf8'));

// 特性中文名映射(常见)
const abilityCN = {
  'overgrow': '茂盛', 'blaze': '猛火', 'torrent': '激流', 'shield-dust': '鳞粉',
  'shed-skin': '蜕皮', 'compound-eyes': '复眼', 'run-away': '逃跑', 'guts': '毅力',
  'hustle': '拼命', 'swarm': '虫之预感', 'keen-eye': '锐利目光', 'tangled-feet': '蹒跚',
  'big-pecks': '胸甲', 'intimidate': '威吓', 'hyper-cutter': '怪力剪刀', 'flash-fire': '引火',
  'damp': '湿气', 'water-absorb': '蓄水', 'shell-armor': '贝壳盔甲', 'liquid-ooze': '黏液',
  'stick-hold': '吸盘', 'chlorophyll': '叶绿素', 'rain-dish': '雨盘', 'swift-swim': '悠游自如',
  'static': '静电', 'lightning-rod': '避雷针', 'trace': '复制', 'synchronize': '同步',
  'clear-body': '恒净之躯', 'natural-cure': '自然回复', 'poison-point': '毒刺', 'rivalry': '斗争心',
  'steady': '我行我素', 'sturdy': '结实', 'magnet-pull': '磁力', 'sand-stream': '扬沙',
  'pressure': '压迫感', 'thick-fat': '厚脂肪', 'inner-focus': '精神力', 'early-bird': '早起',
  'flame-body': '火焰之躯', 'own-tempo': '我行我素', 'oblivious': '迟钝', 'cloud-nine': '天气锁',
  'dazzling': '迷人躯', 'tangling-hair': '卷发', 'pickup': '捡拾', 'huge-power': '大力士',
  'cute-charm': '迷人之躯', 'serene-grace': '天之恩惠', 'wonder-skin': '奇迹皮肤',
  'insomnia': '不眠', 'super-luck': '超幸运', 'forewarn': '预知梦', 'competitive': '好胜',
  'marvel-scale': '神奇鳞片', 'hydration': '湿润之躯', 'leaf-guard': '叶片防守',
  'snow-cloak': '雪隐', 'ice-body': '冰冻之躯', ' anticip ate': ' anticip ate'.trim(),
  'anticipate': '预知危险', 'forewarn': '预知梦', 'soundproof': '隔音',
  'vital-spirit': '精神力', 'white-smoke': '白烟', 'speed-boost': '加速',
  'battle-armor': '战斗盔甲', 'rock-head': '坚硬脑袋', 'sturdy': '结实',
  'sand-veil': '沙隐', 'water-veil': '水之膜', 'arena-trap': '沙地狱',
  'drought': '日照', 'air-lock': '天气锁', 'forecast': '天气预报',
  'limber': '柔软', 'effect-spore': '孢子', 'technician': '技术高手',
  'rain-dish': '雨盘', 'gluttony': '贪吃鬼', 'anger-point': '愤怒穴位',
  'unburden': '轻装', 'heatproof': '耐热', 'simple': '单纯', 'dry-skin': '干燥肌肤',
  'solar-power': '太阳之力', 'quick-feet': '速击', 'normalize': '一般皮肤',
  'scrappy': '胆量', 'storm-drain': '引水', 'motor-drive': '马达',
  'solid-rock': '坚硬岩石', 'snow-warning': '降雪', 'honey-gather': '采蜜',
  'frisk': '查看', 'reckless': '舍身', 'multitype': '多属性', 'flower-gift': '花之礼',
  'bad-dreams': '噩梦', 'download': '下载', 'iron-fist': '铁拳', 'unaware': '天真',
  'klutz': '笨拙', 'no-guard': '无防御', 'slow-start': '慢启动',
  'frisk': '查看', 'multitype': '多属性', 'adaptability': '适应力',
  'skill-link': '连续攻击', 'hydration': '湿润之躯', 'solar-power': '太阳之力',
  'quick-feet': '速击', 'normaliz e': '一般皮肤'.replace(' ',''),
  'filter': '过滤', 'slow-start': '慢启动', 'rattled': '胆怯',
  'justified': '正义之心', 'rivalry': '斗争心', 'weak-armor': '碎甲',
  'heavy-metal': '重金属', 'light-metal': '轻金属', 'multiscale': '多重鳞片',
  'toxic-boost': '毒暴走', 'flare-boost': '热暴走', 'harvest': '收获',
  'telepathy': '心电感应', 'moody': '心情不定', 'overcoat': '防尘',
  'poison-touch': '毒手', 'regenerator': '再生力', 'big-pecks': '胸甲',
  'sand-rush': '拨沙', 'wonder-skin': '奇迹皮肤', 'analytic': '分析',
  'illusion': '幻觉', 'imposter': '变身者', 'infiltrator': '穿透',
  'mummy': '木乃伊', 'moxie': '自信过度', 'justified': '正义之心',
  'rattled': '胆怯', 'defiant': '不服输', 'defeatist': '败北',
  'cursed-body': '诅咒之躯', 'healer': '治愈之心', 'friend-guard': '友谊守护',
  'weak-armor': '碎甲', 'heavy-metal': '重金属', 'light-metal': '轻金属',
  'multiscale': '多重鳞片', 'contrary': '反向', 'defeatist': '败北',
  'unnerve': '紧张感', 'harvest': '收获', 'telepathy': '心电感应',
  'moody': '心情不定', 'overcoat': '防尘', 'poison-touch': '毒手',
  'regenerator': '再生力', 'sand-rush': '拨沙', 'wonder-skin': '奇迹皮肤',
  'analytic': '分析', 'illusion': '幻觉', 'imposter': '变身者',
  'infiltrator': '穿透', 'mummy': '木乃伊', 'moxie': '自信过度',
  'wonder-guard': '神奇守护', 'forecast': '天气预报', 'trace': '复制',
  'synchronize': '同步', 'clear-body': '恒净之躯', 'natural-cure': '自然回复',
  'compound-eyes': '复眼', 'damp': '湿气', 'shell-armor': '贝壳盔甲',
  'liquid-ooze': '黏液', 'stick-hold': '吸盘', 'chlorophyll': '叶绿素',
  'rain-dish': '雨盘', 'swift-swim': '悠游自如', 'static': '静电',
  'lightning-rod': '避雷针', 'sand-veil': '沙隐', 'water-veil': '水之膜',
  'arena-trap': '沙地狱', 'drought': '日照', 'air-lock': '天气锁',
  'limber': '柔软', 'effect-spore': '孢子', 'technician': '技术高手',
  'gluttony': '贪吃鬼', 'anger-point': '愤怒穴位', 'unburden': '轻装',
  'heatproof': '耐热', 'simple': '单纯', 'dry-skin': '干燥肌肤',
  'solar-power': '太阳之力', 'quick-feet': '速击', 'scrappy': '胆量',
  'storm-drain': '引水', 'motor-drive': '马达', 'solid-rock': '坚硬岩石',
  'snow-warning': '降雪', 'honey-gather': '采蜜', 'frisk': '查看',
  'reckless': '舍身', 'multitype': '多属性', 'flower-gift': '花之礼',
  'bad-dreams': '噩梦', 'download': '下载', 'iron-fist': '铁拳',
  'unaware': '天真', 'klutz': '笨拙', 'no-guard': '无防御',
  'slow-start': '慢启动', 'filter': '过滤', 'slow-start': '慢启动',
  'rattled': '胆怯', 'justified': '正义之心', 'rivalry': '斗争心',
  'weak-armor': '碎甲', 'heavy-metal': '重金属', 'light-metal': '轻金属',
  'multiscale': '多重鳞片', 'toxic-boost': '毒暴走', 'flare-boost': '热暴走',
  'harvest': '收获', 'telepathy': '心电感应', 'moody': '心情不定',
  'overcoat': '防尘', 'poison-touch': '毒手', 'regenerator': '再生力',
  'big-pecks': '胸甲', 'sand-rush': '拨沙', 'wonder-skin': '奇迹皮肤',
  'analytic': '分析', 'illusion': '幻觉', 'imposter': '变身者',
  'infiltrator': '穿透', 'mummy': '木乃伊', 'moxie': '自信过度',
  'pressure': '压迫感', 'thick-fat': '厚脂肪', 'inner-focus': '精神力',
  'early-bird': '早起', 'flame-body': '火焰之躯', 'own-tempo': '我行我素',
  'oblivious': '迟钝', 'cloud-nine': '天气锁', 'pickup': '捡拾',
  'huge-power': '大力士', 'cute-charm': '迷人之躯', 'serene-grace': '天之恩惠',
  'insomnia': '不眠', 'super-luck': '超幸运', 'forewarn': '预知梦',
  'competitive': '好胜', 'marvel-scale': '神奇鳞片', 'hydration': '湿润之躯',
  'leaf-guard': '叶片防守', 'snow-cloak': '雪隐', 'ice-body': '冰冻之躯',
  'anticipate': '预知危险', 'soundproof': '隔音', 'vital-spirit': '精神力',
  'white-smoke': '白烟', 'speed-boost': '加速', 'battle-armor': '战斗盔甲',
  'rock-head': '坚硬脑袋'
};

// 格式化技能ID: dash-case → PascalCase
function toMoveId(name) {
  return name.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');
}

// 生成 pokemon.js
function genPokemonJS() {
  let lines = [];
  lines.push('// === 宝可梦数据 (Gen 1 - 151只, Lv70) ===');
  lines.push('// 种族值来源: PokeAPI');
  lines.push('// 配招: 取该宝可梦在FRLG中Lv70时通过升级能学会的最后4个技能');
  lines.push('// 个体值默认满值(31), 努力值不设(简化)');
  lines.push('');
  lines.push('const LEVEL = 70;');
  lines.push('const IV = 31;');
  lines.push('const EV = 0;');
  lines.push('');
  lines.push('function calcMaxHP(baseHP) {');
  lines.push('  return Math.floor((2 * baseHP + IV) * LEVEL / 100) + LEVEL + 10;');
  lines.push('}');
  lines.push('');
  lines.push('function calcStat(baseStat) {');
  lines.push('  return Math.floor((2 * baseStat + IV) * LEVEL / 100) + 5;');
  lines.push('}');
  lines.push('');
  lines.push('const POKEMON_DATA = [');
  
  for (const p of raw) {
    const cnName = cnNames[p.id] || p.name;
    const types = p.types.map(t => `'${t}'`).join(', ');
    const ability = p.abilities[0] || 'none';
    const abilityName = abilityCN[ability] || ability;
    const stats = p.baseStats;
    const spriteId = String(p.id).padStart(3, '0');
    
    // 获取配招
    const moveData = movesRaw.find(m => m.id === p.id);
    const moveIds = (moveData && moveData.moves) ? moveData.moves.map(toMoveId) : ['Tackle'];
    
    lines.push('  {');
    lines.push(`    id: ${p.id}, name: '${cnName}', enName: '${p.name}', types: [${types}],`);
    lines.push(`    ability: '${ability}', abilityName: '${abilityName}',`);
    lines.push(`    baseStats: { hp: ${stats.hp}, atk: ${stats.atk}, def: ${stats.def}, spa: ${stats.spa}, spd: ${stats.spd}, spe: ${stats.spe} },`);
    lines.push(`    moves: [${moveIds.map(m => `'${m}'`).join(', ')}],`);
    lines.push(`    spriteId: '${spriteId}'`);
    lines.push('  },');
  }
  
  lines.push('];');
  lines.push('');
  // 保留原有的 createPokemon 函数和辅助函数
  lines.push(fs.readFileSync('js/data/pokemon.js', 'utf8').split('const POKEMON_DATA = [')[1].split('// 构建运行时宝可梦对象')[1]);
  
  fs.writeFileSync('js/data/pokemon_new.js', lines.join('\n'));
  console.log('Generated pokemon_new.js with', raw.length, 'pokemon');
}

// 生成 moves.js
function genMovesJS() {
  let lines = [];
  lines.push('// === 技能数据表 (Gen 3, 火红/叶绿) ===');
  lines.push('// 共188个技能, 覆盖第一世代151只宝可梦的升级配招');
  lines.push('// 种族值来源: PokeAPI');
  lines.push('');
  lines.push('const MOVES = {');
  
  for (const [name, m] of Object.entries(moveDetails)) {
    lines.push(`  ${m.id}: {`);
    lines.push(`    id: '${m.id}', name: '${m.name}', type: '${m.type}', category: '${m.category}',`);
    lines.push(`    power: ${m.power}, accuracy: ${m.accuracy}, pp: ${m.pp}, priority: ${m.priority}, effect: '${m.effect}'`);
    lines.push('  },');
  }
  
  lines.push('};');
  lines.push('');
  lines.push('window.Moves = MOVES;');
  
  fs.writeFileSync('js/data/moves_new.js', lines.join('\n'));
  console.log('Generated moves_new.js with', Object.keys(moveDetails).length, 'moves');
}

genPokemonJS();
genMovesJS();
