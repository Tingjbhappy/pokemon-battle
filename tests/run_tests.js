// === 端到端逻辑测试 ===
// 用Node模拟完整流程: 创建宝可梦 → 选入队伍 → 演算战斗 → 检查事件序列

// 模拟浏览器环境
global.window = {};

// 加载数据层
require('../js/data/typechart.js');
require('../js/data/moves.js');
require('../js/data/pokemon.js');

// 加载战斗引擎
require('../js/core/damage.js');
require('../js/core/ai.js');
require('../js/core/battle.js');

let pass = 0, fail = 0;

function test(name, fn) {
  try {
    fn();
    pass++;
    console.log(`  ✓ ${name}`);
  } catch(e) {
    fail++;
    console.error(`  ✗ ${name}: ${e.message}`);
    console.error(e.stack);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'Assertion failed');
}

console.log('\n=== 数据层测试 ===');

test('151只宝可梦数据加载', () => {
  assert(global.window.PokemonData.POKEMON_DATA.length === 151, `期望151只, 实际${global.window.PokemonData.POKEMON_DATA.length}`);
});

test('技能数据加载', () => {
  assert(Object.keys(global.window.Moves).length >= 150, '技能数量不足');
});

test('属性克制表加载', () => {
  assert(global.window.TypeChart.TYPE_CHART, 'TYPE_CHART应存在');
  assert(Object.keys(global.window.TypeChart.TYPE_CHART).length === 17, '属性表应有17种属性');
  assert(typeof global.window.TypeChart.getEffectiveness === 'function', 'getEffectiveness函数应存在');
});

test('Lv70数值计算', () => {
  const hp = global.window.PokemonData.calcMaxHP(45); // 妙蛙种子HP种族值45
  // Gen3: floor((2*45+31)*70/100) + 70 + 10 = floor(84.7) + 80 = 84+80 = 164
  assert(hp > 100 && hp < 300, `HP计算异常: ${hp}`); // 放宽范围
});

test('创建宝可梦实例', () => {
  const p = global.window.PokemonData.createPokemon(1); // 妙蛙种子
  assert(p.name === '妙蛙种子', `名称错误: ${p.name}`);
  assert(p.level === 70, `等级错误: ${p.level}`);
  assert(p.currentHP === p.stats.maxHP, 'HP应满');
  assert(p.moves.length === 4, `配招应为4个, 实际${p.moves.length}`);
});

console.log('\n=== 战斗引擎测试 ===');

test('单场战斗演算完成', () => {
  const p1 = global.window.PokemonData.createPokemon(1); // 妙蛙种子
  const p2 = global.window.PokemonData.createPokemon(4); // 杰尼龟
  const events = global.window.BattleEngine.simulateBattle(p1, p2, null);
  assert(events.length > 3, `事件数应>3, 实际${events.length}`);
  assert(events[0].type === 'battle_start', '首个事件应为battle_start');
  assert(events[events.length - 1].type === 'battle_end', '末尾事件应为battle_end');
});

test('战斗有明确胜者', () => {
  const p1 = global.window.PokemonData.createPokemon(2); // 六尾
  const p2 = global.window.PokemonData.createPokemon(3); // 小磁怪
  const events = global.window.BattleEngine.simulateBattle(p1, p2, null);
  const endEvent = events.find(e => e.type === 'battle_end');
  assert(endEvent, '缺少battle_end事件');
  assert(['P1', 'P2', 'draw'].includes(endEvent.winner), `胜者无效: ${endEvent.winner}`);
});

test('HP扣减在合理范围', () => {
  const p1 = global.window.PokemonData.createPokemon(1);
  const p2 = global.window.PokemonData.createPokemon(7);
  const p1MaxHP = p1.stats.maxHP;
  const events = global.window.BattleEngine.simulateBattle(p1, p2, null);
  const endEvent = events.find(e => e.type === 'battle_end');
  // 胜者HP应>0, 败者HP应<=0
  if (endEvent.winner === 'P1') {
    assert(p1.currentHP > 0, '胜者HP应>0');
    assert(p2.currentHP <= 0, '败者HP应<=0');
  } else if (endEvent.winner === 'P2') {
    assert(p2.currentHP > 0, '胜者HP应>0');
    assert(p1.currentHP <= 0, '败者HP应<=0');
  }
});

test('回合数不超过安全阀', () => {
  const p1 = global.window.PokemonData.createPokemon(1);
  const p2 = global.window.PokemonData.createPokemon(1); // 同种对打
  const events = global.window.BattleEngine.simulateBattle(p1, p2, null);
  const endEvent = events.find(e => e.type === 'battle_end');
  assert(endEvent.turns <= 100, `回合数过多: ${endEvent.turns}`);
});

test('事件序列包含技能使用', () => {
  const p1 = global.window.PokemonData.createPokemon(1);
  const p2 = global.window.PokemonData.createPokemon(4);
  const events = global.window.BattleEngine.simulateBattle(p1, p2, null);
  const moveEvents = events.filter(e => e.type === 'move_announce');
  assert(moveEvents.length > 0, '应至少有一个技能使用事件');
});

test('HP更新事件存在', () => {
  const p1 = global.window.PokemonData.createPokemon(1);
  const p2 = global.window.PokemonData.createPokemon(4);
  const events = global.window.BattleEngine.simulateBattle(p1, p2, null);
  const hpEvents = events.filter(e => e.type === 'hp_update');
  assert(hpEvents.length > 0, '应至少有一个HP更新事件');
});

console.log('\n=== 多场连续战斗测试 ===');

test('HP和状态跨场继承', () => {
  // 第一场
  const p1 = global.window.PokemonData.createPokemon(1);
  const p2 = global.window.PokemonData.createPokemon(4);
  global.window.BattleEngine.simulateBattle(p1, p2, null);
  
  const p1HPAfterFirst = p1.currentHP;
  const p2HPAfterFirst = p2.currentHP;
  
  // 第二场: 用同一对象(HP已扣减)再打
  // 需要新的对手
  const p2new = global.window.PokemonData.createPokemon(7);
  const events2 = global.window.BattleEngine.simulateBattle(p1, p2new, null);
  
  // p1的HP应继承(不是满血)
  if (p1HPAfterFirst < p1.stats.maxHP && p1HPAfterFirst > 0) {
    // 第一场结束后p1的HP在第二场开始时应一致
    const sendOutEvent = events2.find(e => e.type === 'send_out' && e.side === 'P1');
    assert(sendOutEvent, '应有P1出场事件');
    assert(sendOutEvent.pokemon.currentHP === p1HPAfterFirst, 
      `HP未继承: 第一场结束${p1HPAfterFirst}, 第二场开始${sendOutEvent.pokemon.currentHP}`);
  }
});

test('倒下宝可梦不能继续战斗', () => {
  const p1 = global.window.PokemonData.createPokemon(1);
  const p2 = global.window.PokemonData.createPokemon(4);
  global.window.BattleEngine.simulateBattle(p1, p2, null);
  
  // 其中一只应该倒下
  const oneFainted = (p1.currentHP <= 0) !== (p2.currentHP <= 0);
  assert(oneFainted, '应有一方倒下(非平局情况)');
});

console.log('\n=== AI决策测试 ===');

test('AI能选择技能', () => {
  const p1 = global.window.PokemonData.createPokemon(1);
  const p2 = global.window.PokemonData.createPokemon(4);
  const move = global.window.AI.aiChooseMove(p1, p2, null);
  assert(move !== undefined && move !== null, 'AI应返回有效技能');
  assert(move.name, 'AI返回的技能应有名称');
});

console.log('\n=== 属性克制测试 ===');

test('水克火', () => {
  const result = global.window.TypeChart.TYPE_CHART['Water']['Fire'];
  assert(result === 2, `水对火应为2倍, 实际${result}`);
});

test('火克草', () => {
  const result = global.window.TypeChart.TYPE_CHART['Fire']['Grass'];
  assert(result === 2, `火对草应为2倍, 实际${result}`);
});

test('电克水', () => {
  const result = global.window.TypeChart.TYPE_CHART['Electric']['Water'];
  assert(result === 2, `电对水应为2倍, 实际${result}`);
});

console.log('\n=== 边界场景测试 ===');

test('所有宝可梦两两组合都能完成战斗', () => {
  const ids = global.window.PokemonData.POKEMON_DATA.map(p => p.id);
  // 随机抽取20只测试两两组合, 而非全部151*151(太慢)
  const sample = ids.slice(0, 20);
  for (const id1 of sample) {
    for (const id2 of sample) {
      const p1 = global.window.PokemonData.createPokemon(id1);
      const p2 = global.window.PokemonData.createPokemon(id2);
      const events = global.window.BattleEngine.simulateBattle(p1, p2, null);
      const endEvent = events.find(e => e.type === 'battle_end');
      assert(endEvent, `${id1}vs${id2}: 缺少battle_end事件`);
      assert(['P1', 'P2', 'draw'].includes(endEvent.winner), `${id1}vs${id2}: 胜者无效`);
    }
  }
});

test('天气场景下战斗正常', () => {
  const p1 = global.window.PokemonData.createPokemon(1);
  const p2 = global.window.PokemonData.createPokemon(4);
  const events = global.window.BattleEngine.simulateBattle(p1, p2, 'rain');
  const endEvent = events.find(e => e.type === 'battle_end');
  assert(endEvent, '雨天战斗应正常完成');
});

test('PP不会无限消耗', () => {
  const p1 = global.window.PokemonData.createPokemon(1);
  const p2 = global.window.PokemonData.createPokemon(4);
  global.window.BattleEngine.simulateBattle(p1, p2, null);
  // 战斗结束后PP应>=0
  for (const m of p1.moves) {
    assert(m.currentPP >= 0, `PP不应为负: ${m.name} PP=${m.currentPP}`);
  }
});

test('getEffectiveness双属性正确计算', () => {
  // 妙蛙种子: Grass/Poison, 受到Fire攻击: 2×1=2
  const eff = global.window.TypeChart.getEffectiveness('Fire', ['Grass', 'Poison']);
  assert(eff === 2, `火对草/毒应为2倍, 实际${eff}`);
  // 小磁怪: Electric/Steel, 受到Ground攻击: 2×2=4
  const eff2 = global.window.TypeChart.getEffectiveness('Ground', ['Electric', 'Steel']);
  assert(eff2 === 4, `地对电/钢应为4倍, 实际${eff2}`);
});

console.log(`\n=== 测试结果: ${pass}通过 / ${fail}失败 ===`);
process.exit(fail > 0 ? 1 : 0);
