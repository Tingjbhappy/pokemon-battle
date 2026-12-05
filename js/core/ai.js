// === AI出招决策模块 (复杂完整版) ===
// 策略: 评估每个可用技能的综合得分, 选最优
// 评估维度:
//   1. 期望伤害 (威力×命中×克制×STAB×状态加成)
//   2. 效果附加值 (灼伤/中毒/麻痹/冰冻/睡眠/混乱等)
//   3. 自身增益 (能力等级提升/回复)
//   4. 对方削弱 (能力等级下降)
//   5. 特殊策略 (HP低时优先回复, 对方高威胁时优先异常)

function aiChooseMove(attacker, defender, weather) {
  const usableMoves = attacker.moves.filter(m => m.currentPP > 0 && m.id !== attacker.disableMove);
  
  // 如果没有可用技能(PP全耗尽), 使用挣扎
  if (usableMoves.length === 0) {
    return {
      id: 'Struggle', name: '挣扎', type: 'Normal', category: 'Physical',
      power: 50, accuracy: 100, pp: 1, priority: 0, effect: 'recoil_percent:25',
      currentPP: 1, isStruggle: true
    };
  }
  
  const scored = usableMoves.map(move => {
    const score = evaluateMove(move, attacker, defender, weather);
    return { move, score: score.total, details: score };
  });
  
  // 按总分降序
  scored.sort((a, b) => b.score - a.score);
  
  // 在top 2中引入少量随机性(避免完全确定性)
  if (scored.length >= 2 && scored[0].score - scored[1].score < 20) {
    return Math.random() < 0.7 ? scored[0].move : scored[1].move;
  }
  
  return scored[0].move;
}

function evaluateMove(move, attacker, defender, weather) {
  const TC = window.TypeChart;
  const DMG = window.DamageCalc;
  let total = 0;
  
  // === 1. 伤害评分 ===
  if (move.category !== 'Status' && move.power > 0) {
    const dmgResult = DMG.calcDamage(attacker, defender, move, weather);
    const expectedDamage = dmgResult.damage * (move.accuracy / 100);
    
    // 伤害占对方HP的比例 (越高越好)
    const hpPercent = expectedDamage / defender.currentHP;
    total += hpPercent * 100; // 基础分: 伤害比例×100
    
    // 克制奖励
    if (dmgResult.effectiveness >= 2) total += 30;
    else if (dmgResult.effectiveness >= 1) total += 10;
    else if (dmgResult.effectiveness <= 0) total -= 200; // 免疫, 几乎不选
    else if (dmgResult.effectiveness < 1) total -= 15;
    
    // 一击必杀额外评估
    if (move.effect === 'ohko') {
      // 如果对方HP高且自己等级>=对方, OHKO价值极高
      if (defender.currentHP > defender.stats.maxHP * 0.5) {
        total += 80;
      }
    }
  }
  
  // === 2. 状态异常效果评分 ===
  const statusBonus = evaluateStatusEffect(move, defender);
  total += statusBonus;
  
  // === 3. 自身增益评分 ===
  total += evaluateSelfBuff(move, attacker);
  
  // === 4. 对方削弱评分 ===
  total += evaluateDebuff(move, defender, attacker);
  
  // === 5. 特殊策略 ===
  
  // 自身HP低于30%时, 回复技能价值大增
  if (move.effect === 'heal_half' || move.effect === 'heal_full_sleep') {
    const hpRatio = attacker.currentHP / attacker.stats.maxHP;
    if (hpRatio < 0.3) total += 60;
    else if (hpRatio < 0.5) total += 30;
    else total -= 10; // 满血时不用回复
  }
  
  // 被灼伤时物理攻击减半, 优先用特殊技能
  if (attacker.status === 'burn' && move.category === 'Physical') {
    total -= 20;
  }
  
  // 对方有高威胁(克制自己)时, 优先上异常
  const threatLevel = evaluateThreat(defender, attacker);
  if (threatLevel > 1.5 && move.category === 'Status') {
    total += 15;
  }
  
  // 两回合技能惩罚(蓄力期间可能被打)
  if (move.effect === 'two_turn') {
    total -= 15;
  }
  
  // 反弹惩罚
  if (move.effect === 'recoil_percent:25') total -= 5;
  if (move.effect === 'recoil_percent:33') total -= 8;
  
  // 大爆炸：自身必定倒下，仅在能击杀对方时才值得使用
  if (move.effect === 'explosion') {
    const expectedDmg = expectedDamageLabel(move, attacker, defender, weather);
    if (expectedDmg >= defender.currentHP) {
      // 能击杀对方时，视情况使用（仍有一定惩罚因为会损失后续回合）
      total -= 10;
    } else {
      // 不能击杀对方时，自杀代价极大
      total -= 60;
    }
  }
  
  // 多段攻击加成(可以破保护/撒菱)
  if (move.effect === 'multi_hit') total += 5;
  
  // 优先度技能加成(先手优势)
  if (move.priority > 0) total += 10;
  if (move.priority < 0) total -= 5;
  
  // PP少的高威力技能保留倾向(非紧急时稍微减分)
  if (move.pp <= 5 && move.currentPP <= 2) total -= 5;
  
  return { total, damage: expectedDamageLabel(move, attacker, defender, weather) };
}

function expectedDamageLabel(move, attacker, defender, weather) {
  if (move.category === 'Status' || move.power === 0) return 0;
  const DMG = window.DamageCalc;
  const r = DMG.calcDamage(attacker, defender, move, weather);
  return r.damage;
}

function evaluateStatusEffect(move, defender) {
  let bonus = 0;
  
  // 如果对方已经有异常状态, 状态技能价值降低
  const hasStatus = defender.status !== null && defender.status !== 'confuse';
  
  const eff = move.effect;
  
  if (eff === 'burn_chance:10' || eff === 'burn_chance:30') {
    if (!hasStatus) bonus += 8; // 灼伤降攻
  }
  if (eff === 'poison' || eff === 'poison_chance:30') {
    if (!hasStatus) bonus += 12; // 中毒持续伤害
  }
  if (eff === 'paralyze' || eff === 'paralyze_chance:10' || eff === 'paralyze_chance:100') {
    if (!hasStatus) bonus += 15; // 麻痹降速+可能跳过
  }
  if (eff === 'freeze_chance:10') {
    if (!hasStatus) bonus += 10; // 冰冻完全无法行动
  }
  if (eff === 'sleep') {
    if (!hasStatus) bonus += 18; // 睡眠完全无法行动
  }
  if (eff === 'confuse' || eff === 'stat_spa_up_confuse:1') {
    if (defender.confuseTurns === 0) bonus += 12; // 混乱自伤
  }
  if (eff === 'flinch_chance:30') {
    bonus += 5; // 畏缩(需要先手)
  }
  if (eff === 'tri_attack') {
    if (!hasStatus) bonus += 6; // 6.67%概率随机异常
  }
  
  return bonus;
}

function evaluateSelfBuff(move, attacker) {
  let bonus = 0;
  
  if (move.effect === 'stat_atk_up:1') {
    bonus += attacker.status === 'burn' ? 5 : 10;
  }
  if (move.effect === 'stat_def_up:1') bonus += 8;
  if (move.effect === 'stat_spa_up:1') bonus += 10;
  if (move.effect === 'stat_spd_up:1') bonus += 8;
  if (move.effect === 'stat_spe_up:2') bonus += 12; // 速度+2很关键
  if (move.effect === 'stat_evasion_up:X') bonus += 8;
  
  return bonus;
}

function evaluateDebuff(move, defender, attacker) {
  let bonus = 0;
  
  if (move.effect === 'stat_atk_down:1' || move.effect === 'stat_atk_down:2') {
    bonus += 8;
  }
  if (move.effect === 'stat_def_down:1' || move.effect === 'stat_def_down:2') {
    bonus += 10; // 降防后后续伤害更高
  }
  if (move.effect === 'stat_spa_down:X') bonus += 5;
  if (move.effect === 'stat_spd_down:X') bonus += 5;
  if (move.effect === 'stat_spe_down:1') bonus += 8; // 降速抢先手
  if (move.effect === 'stat_acc_down:1') bonus += 10;
  
  return bonus;
}

function evaluateThreat(defender, attacker) {
  // 计算对方对我方的最大克制伤害倍率
  const TC = window.TypeChart;
  let maxThreat = 0;
  for (const move of defender.moves) {
    const eff = TC.getEffectiveness(move.type, attacker.types);
    const threat = (move.power || 0) * eff * (move.accuracy / 100);
    if (threat > maxThreat) maxThreat = threat;
  }
  return maxThreat / 100; // 归一化
}

window.AI = { aiChooseMove };
