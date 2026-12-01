// === 动画编排器 ===
// 将战斗引擎产出的事件序列按时间线播放为动画
// 支持 1x/2x/4x 速度切换和跳过

class Animator {
  constructor() {
    this.speed = 1;
    this.playing = false;
    this.skipped = false;
    this.eventIndex = 0;
    this.events = [];
    this.onComplete = null;
    this.onLog = null;
    this.battleLog = [];
  }
  
  setSpeed(speed) {
    this.speed = speed;
  }
  
  skip() {
    this.skipped = true;
  }
  
  // 基准延迟(ms)按速度缩放
  delay(ms) {
    return this.skipped ? 0 : Math.max(50, ms / this.speed);
  }
  
  async wait(ms) {
    if (this.skipped) return;
    await new Promise(resolve => setTimeout(resolve, this.delay(ms)));
  }
  
  async play(events, onComplete) {
    this.events = events;
    this.eventIndex = 0;
    this.playing = true;
    this.skipped = false;
    if (onComplete) this.onComplete = onComplete;
    this.battleLog = [];
    
    try {
      for (let i = 0; i < events.length; i++) {
        if (this.skipped) {
          // 跳过: 只更新HP条和最终状态
          this.skipRemaining(events, i);
          break;
        }
        this.eventIndex = i;
        await this.execute(events[i]);
      }
    } catch(e) {
      console.error('[Animator] 播放异常:', e);
    } finally {
      this.playing = false;
      if (this.onComplete) this.onComplete();
    }
  }
  
  skipRemaining(events, fromIndex) {
    // 跳过时只处理HP更新和最终状态
    for (let i = fromIndex; i < events.length; i++) {
      const e = events[i];
      if (e.type === 'hp_update') {
        this.updateHPBar(e.side, e.current, e.max);
      }
      if (e.type === 'battle_end') {
        this.showResult(e.winner);
      }
      this.addLogEntry(e);
    }
  }
  
  async execute(event) {
    switch (event.type) {
      case 'battle_start':
        await this.showBattleStart(event);
        break;
      case 'send_out':
        await this.showSendOut(event);
        break;
      case 'status_exists':
        this.showStatusBadge(event.side, event.status);
        await this.wait(500);
        break;
      case 'turn_start':
        this.updateTurnCounter(event.turn);
        await this.wait(200);
        break;
      case 'move_announce':
        await this.showDialogue(`${this.getName(event.side)}使用了${event.move}！`, 1200);
        break;
      case 'move_animation':
        await this.playMoveAnimation(event.move, event.side, event.target, event.moveType);
        break;
      case 'hit':
        await this.playHitEffect(event.target || event.side, event.effectiveness);
        break;
      case 'hp_update':
        await this.animateHPBar(event.side, event.current, event.max);
        break;
      case 'miss':
        await this.showDialogue('没有打中！', 1000);
        break;
      case 'effectiveness':
        await this.showDialogue(event.text, 1000);
        break;
      case 'status_inflict':
        this.showStatusBadge(event.side, event.status);
        const statusName = { burn: '灼伤', poison: '中毒', paralyze: '麻痹', freeze: '冰冻', sleep: '睡眠', confuse: '混乱' };
        await this.showDialogue(`${this.getName(event.side)}陷入了${statusName[event.status]}状态！`, 1200);
        break;
      case 'status_damage':
        const dmgName = { burn: '灼伤', poison: '中毒' };
        await this.showDialogue(`${this.getName(event.side)}受到了${dmgName[event.status]}伤害！`, 1000);
        break;
      case 'status_cure':
        const cureName = { burn: '灼伤', poison: '中毒', paralyze: '麻痹', freeze: '冰冻', sleep: '睡眠', confuse: '混乱' };
        await this.showDialogue(`${this.getName(event.side)}的${cureName[event.status]}治好了！`, 1200);
        this.hideStatusBadge(event.side);
        break;
      case 'status_effect':
        if (event.status === 'freeze') {
          await this.showDialogue(`${this.getName(event.side)}被冻住了！`, 1000);
        } else if (event.status === 'sleep') {
          await this.showDialogue(`${this.getName(event.side)}在睡觉…`, 1000);
        } else if (event.status === 'paralyze') {
          await this.showDialogue(`${this.getName(event.side)}因麻痹无法行动！`, 1000);
        }
        break;
      case 'confuse_check':
        await this.showDialogue(`${this.getName(event.side)}混乱了！`, 800);
        break;
      case 'confusion_damage':
        await this.showDialogue('它打到了自己！', 1000);
        await this.playShake(event.side);
        break;
      case 'stat_change':
        const statNames = { atk: '攻击', def: '防御', spa: '特攻', spd: '特防', spe: '速度', acc: '命中', evasion: '闪避' };
        const dir = event.change > 0 ? '提高' : '下降';
        const mag = Math.abs(event.change);
        const magText = mag === 1 ? '' : mag === 2 ? '大幅' : '急剧';
        await this.showDialogue(`${this.getName(event.side)}的${statNames[event.stat]}${magText}${dir}了！`, 1000);
        break;
      case 'recoil':
        await this.showDialogue(`${this.getName(event.side)}受到了反弹伤害！`, 800);
        break;
      case 'heal':
        await this.showDialogue(`${this.getName(event.side)}回复了体力！`, 1000);
        this.playHealEffect(event.side);
        break;
      case 'two_turn_charge':
        await this.showDialogue(`${this.getName(event.side)}正在蓄力…`, 1000);
        break;
      case 'recharging':
        await this.showDialogue(`${this.getName(event.side)}正在休息…`, 1000);
        break;
      case 'weather_start':
        const weatherText = event.weather === 'rain' ? '开始下雨了！' : '阳光变得强烈了！';
        await this.showDialogue(weatherText, 1500);
        this.setWeatherBackground(event.weather);
        break;
      case 'weather_end':
        this.setWeatherBackground(null);
        break;
      case 'protect_success':
        await this.showDialogue(`${this.getName(event.side)}保护了自己！`, 1000);
        break;
      case 'protected':
        await this.showDialogue(`${this.getName(event.side)}被保护挡住了！`, 1000);
        break;
      case 'protect_fail':
        await this.showDialogue('保护失败了！', 800);
        break;
      case 'safeguard':
        await this.showDialogue(`${this.getName(event.side)}被神秘守护包围了！`, 1200);
        break;
      case 'lock_on':
        await this.showDialogue(`${this.getName(event.side)}锁定了目标！`, 1000);
        break;
      case 'trap':
        await this.showDialogue(`${this.getName(event.side)}被困住了！`, 1000);
        break;
      case 'trap_damage':
        await this.showDialogue(`${this.getName(event.side)}受到了困住伤害！`, 800);
        break;
      case 'flinch':
        await this.showDialogue(`${this.getName(event.side)}畏缩了！`, 800);
        break;
      case 'spikes_damage':
        await this.showDialogue(`${this.getName(event.side)}踩到了撒菱！`, 800);
        break;
      case 'ohko_hit':
        await this.showDialogue('一击必杀！', 1500);
        break;
      case 'multi_hit_total':
        await this.showDialogue(`命中了${event.hits}次！`, 800);
        break;
      case 'faint':
        await this.playFaint(event.side);
        await this.showDialogue(`${this.getName(event.side)}倒下了！`, 1500);
        break;
      case 'battle_end':
        this.showResult(event.winner);
        break;
    }
    
    this.addLogEntry(event);
  }
  
  addLogEntry(event) {
    const p1Name = window.gameState ? window.gameState.p1Name : 'P1';
    const p2Name = window.gameState ? window.gameState.p2Name : 'P2';
    const name = this.getName(event.side);
    let log = '';
    
    switch (event.type) {
      case 'turn_start': log = `--- 回合 ${event.turn} ---`; break;
      case 'move_announce': log = `${name} → ${event.move}`; break;
      case 'hit': log = `  命中: -${event.damage}HP`; break;
      case 'miss': log = `  没打中！`; break;
      case 'effectiveness': log = `  ${event.text}`; break;
      case 'status_inflict': log = `  ${name}陷入异常`; break;
      case 'status_damage': log = `  ${name}异常伤害: -${event.damage}HP`; break;
      case 'status_cure': log = `  ${name}异常解除`; break;
      case 'stat_change': log = `  ${name}能力变化`; break;
      case 'heal': log = `  ${name}回复+${event.amount}HP`; break;
      case 'recoil': log = `  ${name}反弹: -${event.damage}HP`; break;
      case 'faint': log = `${name}倒下了！`; break;
      case 'battle_end': log = `=== 战斗结束! 胜者: ${event.winner} ===`; break;
    }
    if (log) {
      this.battleLog.push(log);
      if (this.onLog) this.onLog(log);
    }
  }
  
  getName(side) {
    if (!window.gameState) return side;
    if (side === 'P1') return window.gameState.activeP1 ? window.gameState.activeP1.name : 'P1';
    if (side === 'P2') return window.gameState.activeP2 ? window.gameState.activeP2.name : 'P2';
    return side;
  }
  
  // === UI操作方法 (由battle-ui.js实现具体DOM操作) ===
  
  showBattleStart(event) { if (window.BattleUI) window.BattleUI.onBattleStart(event); return this.wait(500); }
  showSendOut(event) { if (window.BattleUI) window.BattleUI.onSendOut(event); return this.wait(800); }
  showDialogue(text, duration) { if (window.BattleUI) window.BattleUI.showDialogue(text); return this.wait(duration); }
  playMoveAnimation(move, side, target, moveType) { if (window.BattleUI) window.BattleUI.playMoveAnimation(move, side, target, moveType); return this.wait(700); }
  playHitEffect(side, effectiveness) { if (window.BattleUI) window.BattleUI.playHitEffect(side, effectiveness); return this.wait(400); }
  animateHPBar(side, current, max) { if (window.BattleUI) window.BattleUI.animateHPBar(side, current, max); return this.wait(600); }
  playShake(side) { if (window.BattleUI) window.BattleUI.playShake(side); return this.wait(400); }
  playFaint(side) { if (window.BattleUI) window.BattleUI.playFaint(side); return this.wait(800); }
  showResult(winner) { if (window.BattleUI) window.BattleUI.showResult(winner); }
  updateTurnCounter(turn) { if (window.BattleUI) window.BattleUI.updateTurnCounter(turn); }
  showStatusBadge(side, status) { if (window.BattleUI) window.BattleUI.showStatusBadge(side, status); }
  hideStatusBadge(side) { if (window.BattleUI) window.BattleUI.hideStatusBadge(side); }
  playHealEffect(side) { if (window.BattleUI) window.BattleUI.playHealEffect(side); }
  setWeatherBackground(weather) { if (window.BattleUI) window.BattleUI.setWeatherBackground(weather); }
  updateHPBar(side, current, max) { if (window.BattleUI) window.BattleUI.animateHPBar(side, current, max); }
}

window.Animator = new Animator();
