// 模拟多场连续战斗流程，验证换人逻辑
global.window = {};

require('../js/data/typechart.js');
require('../js/data/moves.js');
require('../js/data/pokemon.js');
require('../js/core/damage.js');
require('../js/core/ai.js');
require('../js/core/battle.js');

const PD = global.window.PokemonData;
const BE = global.window.BattleEngine;

// P1: 3只, P2: 3只
const p1Team = [PD.createPokemon(1), PD.createPokemon(7), PD.createPokemon(4)];
const p2Team = [PD.createPokemon(37), PD.createPokemon(81), PD.createPokemon(90)];

console.log('P1队伍:', p1Team.map(p => `${p.name}(HP:${p.currentHP})`).join(', '));
console.log('P2队伍:', p2Team.map(p => `${p.name}(HP:${p.currentHP})`).join(', '));

let round = 1;
let p1Alive = p1Team;
let p2Alive = p2Team;

while (true) {
  const p1Next = p1Alive.find(p => p.currentHP > 0);
  const p2Next = p2Alive.find(p => p.currentHP > 0);
  
  if (!p1Next || !p2Next) {
    console.log(`\n=== 结束: P1全灭=${!p1Next}, P2全灭=${!p2Next} ===`);
    break;
  }
  
  console.log(`\n=== 第${round}场: P1:${p1Next.name}(HP:${p1Next.currentHP}) vs P2:${p2Next.name}(HP:${p2Next.currentHP}) ===`);
  
  const events = BE.simulateBattle(p1Next, p2Next, null);
  const endEvent = events.find(e => e.type === 'battle_end');
  
  console.log(`胜者: ${endEvent.winner}`);
  console.log(`P1 HP: ${p1Next.currentHP}/${p1Next.stats.maxHP}, P2 HP: ${p2Next.currentHP}/${p2Next.stats.maxHP}`);
  
  // 检查onBattleEnd逻辑
  const p1AllFainted = p1Alive.every(p => p.currentHP <= 0);
  const p2AllFainted = p2Alive.every(p => p.currentHP <= 0);
  console.log(`P1全灭? ${p1AllFainted}, P2全灭? ${p2AllFainted}`);
  
  if (p1AllFainted || p2AllFainted) {
    console.log('→ 应进入最终结果');
    break;
  }
  
  console.log('→ 应进入场间选派');
  round++;
}
