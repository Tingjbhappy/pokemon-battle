// === 战斗引擎 (Gen 3 规则自动演算) ===
// 输入: 两个宝可梦对象 (含HP继承/状态继承)
// 输出: 事件序列数组 (供Animator播放)
// 规则: 不允许主动换人, 一只打到底

const BATTLE = {
  weather: null,      // null | 'rain' | 'sun'
  weatherTurns: 0,
  events: [],
  turnCount: 0,
  maxTurns: 100       // 安全阀
};

function simulateBattle(p1, p2, weather) {
  // 重置引擎状态(保留宝可梦的HP和状态)
  BATTLE.weather = weather || null;
  BATTLE.weatherTurns = weather ? 5 : 0;
  BATTLE.events = [];
  BATTLE.turnCount = 0;
  
  // 重置战斗内临时状态(保留跨场继承的: currentHP, status, statusTurns, confuseTurns)
  resetBattleState(p1);
  resetBattleState(p2);
  
  // 开场事件
  BATTLE.events.push({ type: 'battle_start', p1: clonePokemonSummary(p1), p2: clonePokemonSummary(p2) });
  BATTLE.events.push({ type: 'send_out', side: 'P1', pokemon: clonePokemonSummary(p1) });
  BATTLE.events.push({ type: 'send_out', side: 'P2', pokemon: clonePokemonSummary(p2) });
  
  // 开场状态提示
  if (p1.status) {
    BATTLE.events.push({ type: 'status_exists', side: 'P1', status: p1.status });
  }
  if (p2.status) {
    BATTLE.events.push({ type: 'status_exists', side: 'P2', status: p2.status });
  }
  
  // 主循环
  while (p1.currentHP > 0 && p2.currentHP > 0 && BATTLE.turnCount < BATTLE.maxTurns) {
    BATTLE.turnCount++;
    processTurn(p1, p2);
  }
  
  // 判定胜负
  let winner;
  if (p1.currentHP <= 0 && p2.currentHP <= 0) {
    winner = 'draw';
  } else if (p1.currentHP <= 0) {
    winner = 'P2';
    BATTLE.events.push({ type: 'faint', side: 'P1' });
  } else {
    winner = 'P1';
    BATTLE.events.push({ type: 'faint', side: 'P2' });
  }
  
  BATTLE.events.push({ type: 'battle_end', winner, 
    p1: clonePokemonSummary(p1), p2: clonePokemonSummary(p2),
    turns: BATTLE.turnCount
  });
  
  return BATTLE.events;
}

function resetBattleState(p) {
  p.statStages = { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, evasion: 0 };
  p.flinched = false;
  p.protected = false;
  p.rechargeTurns = 0;
  p.twoTurnMove = null;
  p.lockedOn = false;
  p.trapped = 0;
  p.trappedBy = null;
  p.disableMove = null;
  p.disableTurns = 0;
  p.safeguardTurns = 0;
  p.lastMoveUsed = null;
  p.consecutiveProtect = 0;
}

function clonePokemonSummary(p) {
  return {
    name: p.name, enName: p.enName, types: p.types, level: p.level,
    currentHP: p.currentHP, maxHP: p.stats.maxHP,
    status: p.status, spriteId: p.spriteId,
    isMega: p.isMega || false,
    megaSpriteId: p.megaSpriteId || null,
    id: p.id
  };
}

function processTurn(p1, p2) {
  BATTLE.events.push({ type: 'turn_start', turn: BATTLE.turnCount });
  
  // 回合开始: 检查状态(冰冻/睡眠/麻痹可能无法行动)
  const p1CanAct = checkStatusStart(p1, 'P1');
  const p2CanAct = checkStatusStart(p2, 'P2');
  
  // 如果两者都无法行动, 跳过回合
  if (!p1CanAct && !p2CanAct) {
    BATTLE.events.push({ type: 'turn_end', turn: BATTLE.turnCount });
    return;
  }
  
  // 计算行动顺序
  const order = determineOrder(p1, p2, p1CanAct, p2CanAct);
  
  for (const { pokemon, side } of order) {
    const opponent = side === 'P1' ? p2 : p1;
    const opponentSide = side === 'P1' ? 'P2' : 'P1';
    
    // 检查是否已经倒下
    if (pokemon.currentHP <= 0 || opponent.currentHP <= 0) break;
    
    // 混乱自伤
    if (pokemon.confuseTurns > 0) {
      BATTLE.events.push({ type: 'confuse_check', side, confused: true });
      if (Math.random() < 0.5) {
        // 混乱自伤: 40威力无属性物理攻击, 使用自身攻击和防御
        const confusionDmg = Math.floor(Math.floor(2 * pokemon.level / 5 + 2) * 40 * pokemon.stats.atk / pokemon.stats.def / 50) + 2;
        pokemon.currentHP = Math.max(0, pokemon.currentHP - confusionDmg);
        BATTLE.events.push({ type: 'confusion_damage', side, damage: confusionDmg });
        BATTLE.events.push({ type: 'hp_update', side, current: pokemon.currentHP, max: pokemon.stats.maxHP });
        if (pokemon.currentHP === 0) {
          BATTLE.events.push({ type: 'faint', side });
          break;
        }
        continue;
      }
    }
    
    // 麻痹速度减半已在determineOrder中处理
    
    // 检查蓄力/充电状态
    if (pokemon.twoTurnMove) {
      // 完成两回合技能
      const move = window.Moves[pokemon.twoTurnMove];
      BATTLE.events.push({ type: 'move_announce', side, move: move.name });
      executeMove(pokemon, opponent, side, opponentSide, move);
      pokemon.twoTurnMove = null;
      if (opponent.currentHP <= 0) break;
      continue;
    }
    
    if (pokemon.rechargeTurns > 0) {
      BATTLE.events.push({ type: 'recharging', side });
      pokemon.rechargeTurns--;
      continue;
    }
    
    // 检查是否能行动(冰冻/睡眠可能在回合开始时恢复)
    if (pokemon.status === 'freeze' || pokemon.status === 'sleep') {
      // 已在checkStatusStart处理恢复逻辑, 如果还在此状态说明未恢复
      if (!pokemon.canActThisTurn) {
        continue;
      }
    }
    
    // AI选技能
    const move = window.AI.aiChooseMove(pokemon, opponent, BATTLE.weather);
    
    BATTLE.events.push({ type: 'move_announce', side, move: move.name });
    
    // 执行技能
    executeMove(pokemon, opponent, side, opponentSide, move);
    
    if (opponent.currentHP <= 0 || pokemon.currentHP <= 0) break;
  }
  
  // 回合末结算
  endOfTurnEffects(p1, 'P1', p2);
  if (p1.currentHP > 0 && p2.currentHP > 0) {
    endOfTurnEffects(p2, 'P2', p1);
  }
  
  // 天气回合减少
  if (BATTLE.weatherTurns > 0) {
    BATTLE.weatherTurns--;
    if (BATTLE.weatherTurns === 0) {
      BATTLE.events.push({ type: 'weather_end', weather: BATTLE.weather });
      BATTLE.weather = null;
    }
  }
  
  BATTLE.events.push({ type: 'turn_end', turn: BATTLE.turnCount });
}

function checkStatusStart(p, side) {
  p.canActThisTurn = true;
  
  // 冰冻
  if (p.status === 'freeze') {
    if (Math.random() < 0.2) {
      // 解冻
      p.status = null;
      p.statusTurns = 0;
      BATTLE.events.push({ type: 'status_cure', side, status: 'freeze' });
    } else {
      BATTLE.events.push({ type: 'status_effect', side, status: 'freeze', action: 'frozen' });
      p.canActThisTurn = false;
      return false;
    }
  }
  
  // 睡眠
  if (p.status === 'sleep') {
    if (p.statusTurns <= 0) {
      // 醒来
      p.status = null;
      p.statusTurns = 0;
      BATTLE.events.push({ type: 'status_cure', side, status: 'sleep' });
    } else {
      p.statusTurns--;
      BATTLE.events.push({ type: 'status_effect', side, status: 'sleep', action: 'asleep' });
      p.canActThisTurn = false;
      return false;
    }
  }
  
  // 麻痹(可能跳过)
  if (p.status === 'paralyze') {
    if (Math.random() < 0.25) {
      BATTLE.events.push({ type: 'status_effect', side, status: 'paralyze', action: 'paralyzed' });
      p.canActThisTurn = false;
      return false;
    }
  }
  
  return true;
}

function determineOrder(p1, p2, p1CanAct, p2CanAct) {
  const order = [];
  
  // 优先级判断: 两回合技能的蓄力回合先手完成
  // 简化: 如果有蓄力技能需要完成, 先完成
  if (p1CanAct && p1.twoTurnMove) {
    order.push({ pokemon: p1, side: 'P1' });
    if (p2CanAct && p2.twoTurnMove) {
      order.push({ pokemon: p2, side: 'P2' });
    } else if (p2CanAct) {
      order.push({ pokemon: p2, side: 'P2' });
    }
    return order;
  }
  if (p2CanAct && p2.twoTurnMove) {
    order.push({ pokemon: p2, side: 'P2' });
    if (p1CanAct) {
      order.push({ pokemon: p1, side: 'P1' });
    }
    return order;
  }
  
  if (!p1CanAct && !p2CanAct) return [];
  if (!p1CanAct) return [{ pokemon: p2, side: 'P2' }];
  if (!p2CanAct) return [{ pokemon: p1, side: 'P1' }];
  
  // AI选技能(需要先选技能来判断优先度)
  // 简化: 先用速度判断, 优先度技能需要在选技能后判断
  // 这里先选技能, 再排序
  // 但由于两回合技能蓄力时先手, 这里已经处理过了
  
  // 速度计算 (含麻痹减半)
  let p1Speed = p1.stats.spe * window.PokemonData.getStatStageMult(p1.statStages.spe);
  let p2Speed = p2.stats.spe * window.PokemonData.getStatStageMult(p2.statStages.spe);
  if (p1.status === 'paralyze') p1Speed = Math.floor(p1Speed / 2);
  if (p2.status === 'paralyze') p2Speed = Math.floor(p2Speed / 2);
  
  if (p1Speed > p2Speed) {
    order.push({ pokemon: p1, side: 'P1' });
    order.push({ pokemon: p2, side: 'P2' });
  } else if (p2Speed > p1Speed) {
    order.push({ pokemon: p2, side: 'P2' });
    order.push({ pokemon: p1, side: 'P1' });
  } else {
    // 同速随机
    if (Math.random() < 0.5) {
      order.push({ pokemon: p1, side: 'P1' });
      order.push({ pokemon: p2, side: 'P2' });
    } else {
      order.push({ pokemon: p2, side: 'P2' });
      order.push({ pokemon: p1, side: 'P1' });
    }
  }
  
  return order;
}

function executeMove(attacker, defender, side, opponentSide, move) {
  const TC = window.TypeChart;
  
  // 挣扎
  if (move.isStruggle) {
    const dmgResult = window.DamageCalc.calcDamage(attacker, defender, {
      type: 'Normal', category: 'Physical', power: 50
    }, BATTLE.weather);
    defender.currentHP = Math.max(0, defender.currentHP - dmgResult.damage);
    BATTLE.events.push({ type: 'move_animation', side, move: '挣扎', target: opponentSide, moveType: 'Normal' });
    BATTLE.events.push({ type: 'hit', side: opponentSide, damage: dmgResult.damage, effectiveness: dmgResult.effectiveness });
    BATTLE.events.push({ type: 'hp_update', side: opponentSide, current: defender.currentHP, max: defender.stats.maxHP });
    // 反弹
    const recoil = Math.ceil(dmgResult.damage * 0.25);
    attacker.currentHP = Math.max(0, attacker.currentHP - recoil);
    BATTLE.events.push({ type: 'recoil', side, damage: recoil });
    BATTLE.events.push({ type: 'hp_update', side, current: attacker.currentHP, max: attacker.stats.maxHP });
    attacker.lastMoveUsed = move.id;
    return;
  }
  
  // 消耗PP
  if (!move.isStruggle) {
    const moveData = attacker.moves.find(m => m.id === move.id);
    if (moveData) moveData.currentPP--;
  }
  attacker.lastMoveUsed = move.id;
  
  // 两回合技能: 第一回合蓄力
  if (move.effect === 'two_turn' && !attacker.twoTurnMove) {
    attacker.twoTurnMove = move.id;
    BATTLE.events.push({ type: 'two_turn_charge', side, move: move.name });
    // SkullBash蓄力时防御+1
    if (move.stat_def_up) {
      attacker.statStages.def = Math.min(6, attacker.statStages.def + 1);
      BATTLE.events.push({ type: 'stat_change', side, stat: 'def', change: 1 });
    }
    return;
  }
  
  // 保护技能
  if (move.effect === 'protect') {
    // 连续使用成功率下降
    const successChance = Math.pow(0.5, attacker.consecutiveProtect);
    if (Math.random() < successChance) {
      attacker.protected = true;
      attacker.consecutiveProtect++;
      BATTLE.events.push({ type: 'protect_success', side });
    } else {
      attacker.protected = false;
      attacker.consecutiveProtect = 0;
      BATTLE.events.push({ type: 'protect_fail', side });
    }
    return;
  }
  // 非保护技能重置连续保护
  attacker.consecutiveProtect = 0;
  
  // 天气技能
  if (move.effect === 'weather_rain') {
    BATTLE.weather = 'rain';
    BATTLE.weatherTurns = 5;
    BATTLE.events.push({ type: 'weather_start', weather: 'rain' });
    return;
  }
  if (move.effect === 'weather_sun') {
    BATTLE.weather = 'sun';
    BATTLE.weatherTurns = 5;
    BATTLE.events.push({ type: 'weather_start', weather: 'sun' });
    return;
  }
  
  // 神秘守护
  if (move.effect === 'safeguard') {
    attacker.safeguardTurns = 5;
    BATTLE.events.push({ type: 'safeguard', side });
    return;
  }
  
  // 锁定
  if (move.effect === 'lock_on') {
    attacker.lockedOn = true;
    BATTLE.events.push({ type: 'lock_on', side });
    return;
  }
  
  // 命中判定
  let accuracy = move.accuracy;
  // 命中等级修正
  accuracy = accuracy * window.PokemonData.getAccStageMult(attacker.statStages.acc) 
                          / window.PokemonData.getAccStageMult(defender.statStages.evasion);
  // 雨天雷电必中
  if (BATTLE.weather === 'rain' && move.type === 'Electric') accuracy = 100;
  // 锁定状态必中
  if (attacker.lockedOn) accuracy = 100;
  
  const hit = Math.random() * 100 < accuracy;
  
  // 对方保护检查
  if (defender.protected && move.category !== 'Status') {
    BATTLE.events.push({ type: 'move_animation', side, move: move.name, target: opponentSide, moveType: move.type });
    BATTLE.events.push({ type: 'protected', side: opponentSide });
    return;
  }
  // 状态技能也可以被保护挡住
  if (defender.protected) {
    BATTLE.events.push({ type: 'move_animation', side, move: move.name, target: opponentSide, moveType: move.type });
    BATTLE.events.push({ type: 'protected', side: opponentSide });
    return;
  }
  
  if (!hit) {
    BATTLE.events.push({ type: 'move_animation', side, move: move.name, target: opponentSide, moveType: move.type });
    BATTLE.events.push({ type: 'miss', side: opponentSide });
    // 锁定消耗
    if (attacker.lockedOn) attacker.lockedOn = false;
    return;
  }
  
  // 计算伤害
  const dmgResult = window.DamageCalc.calcDamage(attacker, defender, move, BATTLE.weather);
  
  // 一击必杀
  if (move.effect === 'ohko') {
    defender.currentHP = 0;
    BATTLE.events.push({ type: 'move_animation', side, move: move.name, target: opponentSide, moveType: move.type });
    BATTLE.events.push({ type: 'ohko_hit', side: opponentSide });
    BATTLE.events.push({ type: 'hp_update', side: opponentSide, current: 0, max: defender.stats.maxHP });
    return;
  }
  
  // 动画事件
  BATTLE.events.push({ type: 'move_animation', side, move: move.name, target: opponentSide, moveType: move.type });
  
  // 多段攻击
  if (move.effect === 'multi_hit') {
    const hits = [2, 2, 3, 3, 4, 5][Math.floor(Math.random() * 6)];
    let totalDamage = 0;
    for (let i = 0; i < hits; i++) {
      if (defender.currentHP <= 0) break;
      const r = window.DamageCalc.calcDamage(attacker, defender, move, BATTLE.weather);
      defender.currentHP = Math.max(0, defender.currentHP - r.damage);
      totalDamage += r.damage;
      BATTLE.events.push({ type: 'hit', side: opponentSide, damage: r.damage, effectiveness: r.effectiveness, hitNum: i + 1 });
    }
    BATTLE.events.push({ type: 'hp_update', side: opponentSide, current: defender.currentHP, max: defender.stats.maxHP });
    BATTLE.events.push({ type: 'multi_hit_total', side: opponentSide, totalDamage, hits });
  } else {
    // 单次伤害
    defender.currentHP = Math.max(0, defender.currentHP - dmgResult.damage);
    BATTLE.events.push({ type: 'hit', side: opponentSide, damage: dmgResult.damage, effectiveness: dmgResult.effectiveness });
    BATTLE.events.push({ type: 'hp_update', side: opponentSide, current: defender.currentHP, max: defender.stats.maxHP });
    
    // 效果提示
    if (dmgResult.effectiveness >= 2) {
      BATTLE.events.push({ type: 'effectiveness', side: opponentSide, text: '效果绝佳！' });
    } else if (dmgResult.effectiveness > 0 && dmgResult.effectiveness < 1) {
      BATTLE.events.push({ type: 'effectiveness', side: opponentSide, text: '效果不太好…' });
    } else if (dmgResult.effectiveness === 0) {
      BATTLE.events.push({ type: 'effectiveness', side: opponentSide, text: '没有效果…' });
    }
  }
  
  // 反弹伤害
  if (move.effect === 'recoil_percent:25' && dmgResult.damage > 0) {
    const recoil = Math.ceil(dmgResult.damage * 0.25);
    attacker.currentHP = Math.max(0, attacker.currentHP - recoil);
    BATTLE.events.push({ type: 'recoil', side, damage: recoil });
    BATTLE.events.push({ type: 'hp_update', side, current: attacker.currentHP, max: attacker.stats.maxHP });
  } else if (move.effect === 'recoil_percent:33' && dmgResult.damage > 0) {
    const recoil = Math.ceil(dmgResult.damage * 0.33);
    attacker.currentHP = Math.max(0, attacker.currentHP - recoil);
    BATTLE.events.push({ type: 'recoil', side, damage: recoil });
    BATTLE.events.push({ type: 'hp_update', side, current: attacker.currentHP, max: attacker.stats.maxHP });
  }
  
  // 大爆炸：使用后自身必定倒下（HP归零）
  if (move.effect === 'explosion') {
    const selfDmg = attacker.currentHP;
    attacker.currentHP = 0;
    BATTLE.events.push({ type: 'recoil', side, damage: selfDmg });
    BATTLE.events.push({ type: 'hp_update', side, current: 0, max: attacker.stats.maxHP });
  }
  
  // 攻击后需休息
  if (move.effect === 'recharge') {
    attacker.rechargeTurns = 1;
  }
  
  // 消耗锁定
  if (attacker.lockedOn) attacker.lockedOn = false;
  
  // 检查攻击者自身是否倒下（大爆炸等技能）
  if (attacker.currentHP <= 0) return;
  
  // 检查对方是否倒下
  if (defender.currentHP <= 0) return;
  
  // === 附加效果处理 ===
  applyMoveEffects(move, attacker, defender, side, opponentSide);
}

function applyMoveEffects(move, attacker, defender, side, opponentSide) {
  const eff = move.effect;
  
  // 灼伤
  const burnMatch = eff?.match(/burn_chance:(\d+)/);
  if (burnMatch && !defender.status && defender.safeguardTurns === 0) {
    if (Math.random() * 100 < parseInt(burnMatch[1])) {
      defender.status = 'burn';
      BATTLE.events.push({ type: 'status_inflict', side: opponentSide, status: 'burn' });
    }
  }
  
  // 中毒
  if (eff === 'poison' && !defender.status && defender.safeguardTurns === 0) {
    defender.status = 'poison';
    defender.statusTurns = -1; // 持续到治愈
    BATTLE.events.push({ type: 'status_inflict', side: opponentSide, status: 'poison' });
  }
  const poisonMatch = eff?.match(/poison_chance:(\d+)/);
  if (poisonMatch && !defender.status && defender.safeguardTurns === 0) {
    if (Math.random() * 100 < parseInt(poisonMatch[1])) {
      defender.status = 'poison';
      defender.statusTurns = -1;
      BATTLE.events.push({ type: 'status_inflict', side: opponentSide, status: 'poison' });
    }
  }
  
  // 麻痹
  if (eff === 'paralyze' && !defender.status && defender.safeguardTurns === 0) {
    defender.status = 'paralyze';
    BATTLE.events.push({ type: 'status_inflict', side: opponentSide, status: 'paralyze' });
  }
  const paralyzeMatch = eff?.match(/paralyze_chance:(\d+)/);
  if (paralyzeMatch && !defender.status && defender.safeguardTurns === 0) {
    if (Math.random() * 100 < parseInt(paralyzeMatch[1])) {
      defender.status = 'paralyze';
      BATTLE.events.push({ type: 'status_inflict', side: opponentSide, status: 'paralyze' });
    }
  }
  
  // 冰冻
  const freezeMatch = eff?.match(/freeze_chance:(\d+)/);
  if (freezeMatch && !defender.status && defender.safeguardTurns === 0) {
    if (Math.random() * 100 < parseInt(freezeMatch[1])) {
      defender.status = 'freeze';
      BATTLE.events.push({ type: 'status_inflict', side: opponentSide, status: 'freeze' });
    }
  }
  
  // 睡眠
  if (eff === 'sleep' && !defender.status && defender.safeguardTurns === 0) {
    defender.status = 'sleep';
    defender.statusTurns = 1 + Math.floor(Math.random() * 3); // 1-3回合
    BATTLE.events.push({ type: 'status_inflict', side: opponentSide, status: 'sleep' });
  }
  
  // 混乱
  if (eff === 'confuse' && defender.confuseTurns === 0) {
    defender.confuseTurns = 2 + Math.floor(Math.random() * 3); // 2-4回合
    BATTLE.events.push({ type: 'status_inflict', side: opponentSide, status: 'confuse' });
  }
  
  // 三重攻击(随机异常)
  if (eff === 'tri_attack' && !defender.status && defender.safeguardTurns === 0) {
    if (Math.random() * 100 < 6.67) {
      const statuses = ['burn', 'freeze', 'paralyze'];
      defender.status = statuses[Math.floor(Math.random() * 3)];
      BATTLE.events.push({ type: 'status_inflict', side: opponentSide, status: defender.status });
    }
  }
  
  // 畏缩(需要先手)
  const flinchMatch = eff?.match(/flinch_chance:(\d+)/);
  if (flinchMatch) {
    if (Math.random() * 100 < parseInt(flinchMatch[1])) {
      defender.flinched = true;
      BATTLE.events.push({ type: 'flinch', side: opponentSide });
    }
  }
  
  // 自身能力提升
  if (eff === 'stat_atk_up:1') {
    attacker.statStages.atk = Math.min(6, attacker.statStages.atk + 1);
    BATTLE.events.push({ type: 'stat_change', side, stat: 'atk', change: 1 });
  }
  if (eff === 'stat_def_up:1') {
    attacker.statStages.def = Math.min(6, attacker.statStages.def + 1);
    BATTLE.events.push({ type: 'stat_change', side, stat: 'def', change: 1 });
  }
  if (eff === 'stat_spa_up:1') {
    attacker.statStages.spa = Math.min(6, attacker.statStages.spa + 1);
    BATTLE.events.push({ type: 'stat_change', side, stat: 'spa', change: 1 });
  }
  if (eff === 'stat_spd_up:1') {
    attacker.statStages.spd = Math.min(6, attacker.statStages.spd + 1);
    BATTLE.events.push({ type: 'stat_change', side, stat: 'spd', change: 1 });
  }
  if (eff === 'stat_spe_up:2') {
    attacker.statStages.spe = Math.min(6, attacker.statStages.spe + 2);
    BATTLE.events.push({ type: 'stat_change', side, stat: 'spe', change: 2 });
  }
  
  // 对方能力下降
  if (eff === 'stat_def_down:1') {
    attacker.statStages; // 不对, 是对方
  }
  // 修正: 这些是对方
  if (eff === 'stat_atk_down:1') {
    defender.statStages.atk = Math.max(-6, defender.statStages.atk - 1);
    BATTLE.events.push({ type: 'stat_change', side: opponentSide, stat: 'atk', change: -1 });
  }
  if (eff === 'stat_atk_down:2') {
    defender.statStages.atk = Math.max(-6, defender.statStages.atk - 2);
    BATTLE.events.push({ type: 'stat_change', side: opponentSide, stat: 'atk', change: -2 });
  }
  if (eff === 'stat_def_down:1') {
    defender.statStages.def = Math.max(-6, defender.statStages.def - 1);
    BATTLE.events.push({ type: 'stat_change', side: opponentSide, stat: 'def', change: -1 });
  }
  if (eff === 'stat_def_down:2') {
    defender.statStages.def = Math.max(-6, defender.statStages.def - 2);
    BATTLE.events.push({ type: 'stat_change', side: opponentSide, stat: 'def', change: -2 });
  }
  if (eff === 'stat_spe_down:1') {
    defender.statStages.spe = Math.max(-6, defender.statStages.spe - 1);
    BATTLE.events.push({ type: 'stat_change', side: opponentSide, stat: 'spe', change: -1 });
  }
  if (eff === 'stat_acc_down:1') {
    defender.statStages.acc = Math.max(-6, defender.statStages.acc - 1);
    BATTLE.events.push({ type: 'stat_change', side: opponentSide, stat: 'acc', change: -1 });
  }
  if (eff === 'stat_spa_down:X') {
    defender.statStages.spa = Math.max(-6, defender.statStages.spa - 1);
    BATTLE.events.push({ type: 'stat_change', side: opponentSide, stat: 'spa', change: -1 });
  }
  if (eff === 'stat_spd_down:X') {
    defender.statStages.spd = Math.max(-6, defender.statStages.spd - 1);
    BATTLE.events.push({ type: 'stat_change', side: opponentSide, stat: 'spd', change: -1 });
  }
  
  // 咬碎20%概率降防
  if (eff === 'stat_def_down:1_chance:20') {
    if (Math.random() * 100 < 20) {
      defender.statStages.def = Math.max(-6, defender.statStages.def - 1);
      BATTLE.events.push({ type: 'stat_change', side: opponentSide, stat: 'def', change: -1 });
    }
  }
  
  // 奉承: 特攻+1 + 混乱
  if (eff === 'stat_spa_up_confuse:1') {
    defender.statStages.spa = Math.min(6, defender.statStages.spa + 1);
    BATTLE.events.push({ type: 'stat_change', side: opponentSide, stat: 'spa', change: 1 });
    if (defender.confuseTurns === 0) {
      defender.confuseTurns = 2 + Math.floor(Math.random() * 3);
      BATTLE.events.push({ type: 'status_inflict', side: opponentSide, status: 'confuse' });
    }
  }
  
  // 回复技能
  if (eff === 'heal_half') {
    const heal = Math.floor(attacker.stats.maxHP / 2);
    attacker.currentHP = Math.min(attacker.stats.maxHP, attacker.currentHP + heal);
    BATTLE.events.push({ type: 'heal', side, amount: heal });
    BATTLE.events.push({ type: 'hp_update', side, current: attacker.currentHP, max: attacker.stats.maxHP });
  }
  if (eff === 'heal_full_sleep') {
    attacker.currentHP = attacker.stats.maxHP;
    attacker.status = 'sleep';
    attacker.statusTurns = 2; // 睡2回合
    BATTLE.events.push({ type: 'heal', side, amount: attacker.stats.maxHP });
    BATTLE.events.push({ type: 'hp_update', side, current: attacker.currentHP, max: attacker.stats.maxHP });
    BATTLE.events.push({ type: 'status_inflict', side, status: 'sleep' });
  }
  
  // 撒菱
  if (eff === 'spikes') {
    // 简化: 直接对当前对方造成1/8伤害(原版是换人时生效)
    const spikeDmg = Math.floor(defender.stats.maxHP / 8);
    defender.currentHP = Math.max(0, defender.currentHP - spikeDmg);
    BATTLE.events.push({ type: 'spikes_damage', side: opponentSide, damage: spikeDmg });
    BATTLE.events.push({ type: 'hp_update', side: opponentSide, current: defender.currentHP, max: defender.stats.maxHP });
  }
  
  // 困住(火焰旋涡/夹击)
  if (eff === 'trap') {
    defender.trapped = 2 + Math.floor(Math.random() * 3); // 2-4回合
    defender.trappedBy = side;
    BATTLE.events.push({ type: 'trap', side: opponentSide });
  }
}

function endOfTurnEffects(p, side, opponent) {
  // 灼伤: 每回合扣1/8 HP
  if (p.status === 'burn' && p.currentHP > 0) {
    const dmg = Math.max(1, Math.floor(p.stats.maxHP / 8));
    p.currentHP = Math.max(0, p.currentHP - dmg);
    BATTLE.events.push({ type: 'status_damage', side, status: 'burn', damage: dmg });
    BATTLE.events.push({ type: 'hp_update', side, current: p.currentHP, max: p.stats.maxHP });
  }
  
  // 中毒: 每回合扣1/8 HP
  if (p.status === 'poison' && p.currentHP > 0) {
    const dmg = Math.max(1, Math.floor(p.stats.maxHP / 8));
    p.currentHP = Math.max(0, p.currentHP - dmg);
    BATTLE.events.push({ type: 'status_damage', side, status: 'poison', damage: dmg });
    BATTLE.events.push({ type: 'hp_update', side, current: p.currentHP, max: p.stats.maxHP });
  }
  
  // 困住伤害
  if (p.trapped > 0 && p.currentHP > 0) {
    const dmg = Math.max(1, Math.floor(p.stats.maxHP / 16));
    p.currentHP = Math.max(0, p.currentHP - dmg);
    BATTLE.events.push({ type: 'trap_damage', side, damage: dmg });
    BATTLE.events.push({ type: 'hp_update', side, current: p.currentHP, max: p.stats.maxHP });
    p.trapped--;
  }
  
  // 混乱回合减少
  if (p.confuseTurns > 0) {
    p.confuseTurns--;
    if (p.confuseTurns === 0) {
      BATTLE.events.push({ type: 'status_cure', side, status: 'confuse' });
    }
  }
  
  // 神秘守护回合减少
  if (p.safeguardTurns > 0) p.safeguardTurns--;
  
  // 封印回合减少
  if (p.disableTurns > 0) {
    p.disableTurns--;
    if (p.disableTurns === 0) p.disableMove = null;
  }
  
  // 清除畏缩(每回合末)
  p.flinched = false;
  // 清除保护(每回合末)
  p.protected = false;
}

window.BattleEngine = { simulateBattle };
