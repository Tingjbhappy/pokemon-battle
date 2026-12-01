// === 战斗UI渲染器 ===
// 负责所有DOM操作: 精灵显示/HP条/对话框/动画效果

const BattleUI = {
  init() {
    this.battleScene = document.getElementById('battle-scene');
    this.p2Sprite = document.getElementById('p2-sprite');
    this.p1Sprite = document.getElementById('p1-sprite');
    this.p2Name = document.getElementById('p2-name');
    this.p1Name = document.getElementById('p1-name');
    this.p2HPBar = document.getElementById('p2-hp-bar');
    this.p1HPBar = document.getElementById('p1-hp-bar');
    this.p2HPText = document.getElementById('p2-hp-text');
    this.p1HPText = document.getElementById('p1-hp-text');
    this.p2Level = document.getElementById('p2-level');
    this.p1Level = document.getElementById('p1-level');
    this.p2Status = document.getElementById('p2-status');
    this.p1Status = document.getElementById('p1-status');
    this.dialogue = document.getElementById('dialogue');
    this.turnCounter = document.getElementById('turn-counter');
    this.battleLog = document.getElementById('battle-log-content');
    this.battleField = document.getElementById('battle-field');
    this.effectLayer = document.getElementById('effect-layer');
  },
  
  onBattleStart(event) {
    this.battleScene.style.display = 'flex';
    this.battleLog.innerHTML = '';
    this.p2Status.innerHTML = '';
    this.p1Status.innerHTML = '';
    this.turnCounter.textContent = '回合 0';
    // 启动战斗BGM
    if (window.AudioManager) {
      AudioManager.init();
      AudioManager.startBGM();
    }
  },
  
  onSendOut(event) {
    const isP1 = event.side === 'P1';
    const sprite = isP1 ? this.p1Sprite : this.p2Sprite;
    const nameEl = isP1 ? this.p1Name : this.p2Name;
    const levelEl = isP1 ? this.p1Level : this.p2Level;
    const hpBar = isP1 ? this.p1HPBar : this.p2HPBar;
    const hpText = isP1 ? this.p1HPText : this.p2HPText;
    
    const p = event.pokemon;
    // 播放出场叫声
    if (window.AudioManager) AudioManager.playCry(p.id);
    // 设置精灵图
    sprite.style.backgroundImage = `url('assets/sprites/${isP1 ? 'back' : 'front'}/${p.spriteId}.png')`;
    sprite.style.opacity = '0';
    sprite.style.display = 'block';
    nameEl.textContent = p.name;
    levelEl.textContent = `Lv${p.level}`;
    hpBar.style.width = (p.currentHP / p.maxHP * 100) + '%';
    hpText.textContent = `${p.currentHP}/${p.maxHP}`;
    this.updateHPColor(hpBar, p.currentHP / p.maxHP);
    
    // 滑入动画
    setTimeout(() => {
      sprite.style.transition = 'opacity 0.5s, transform 0.5s';
      sprite.style.opacity = '1';
      if (isP1) {
        sprite.style.transform = 'translateX(0)';
      } else {
        sprite.style.transform = 'translateX(0)';
      }
    }, 100);
  },
  
  showDialogue(text) {
    this.dialogue.textContent = text;
    this.dialogue.classList.add('show');
  },
  
  playMoveAnimation(moveName, side, target, moveType) {
    // 播放技能音效
    if (window.AudioManager) AudioManager.playSfx(moveType);
    // 优先使用原版精灵图特效系统
    if (window.EffectPlayer && window.MoveToEffect) {
      const moveId = this.findMoveIdByName(moveName);
      if (moveId && window.MoveToEffect[moveId]) {
        window.EffectPlayer.play(moveId, side, target, this);
        return;
      }
    }

    // 回退: 使用属性默认特效
    const targetEl = target === 'P1' ? this.p1Sprite : this.p2Sprite;
    const attackerEl = side === 'P1' ? this.p1Sprite : this.p2Sprite;
    
    attackerEl.classList.add('attack-lunge');
    setTimeout(() => attackerEl.classList.remove('attack-lunge'), 400);
    
    const effect = document.createElement('div');
    effect.className = `move-effect effect-${(moveType || 'normal').toLowerCase()}`;
    targetEl.appendChild(effect);
    setTimeout(() => effect.remove(), 700);
  },
  
  findMoveIdByName(name) {
    if (!window.Moves) return null;
    for (const id in window.Moves) {
      if (window.Moves[id].name === name) return id;
    }
    return null;
  },
  
  playHitEffect(side, effectiveness) {
    const target = side === 'P1' ? this.p1Sprite : this.p2Sprite;
    target.classList.add('hit-shake');
    target.classList.add(effectiveness >= 2 ? 'hit-flash-super' : 'hit-flash');
    setTimeout(() => {
      target.classList.remove('hit-shake');
      target.classList.remove('hit-flash', 'hit-flash-super');
    }, 400);
  },
  
  animateHPBar(side, current, max) {
    const bar = side === 'P1' ? this.p1HPBar : this.p2HPBar;
    const text = side === 'P1' ? this.p1HPText : this.p2HPText;
    const ratio = current / max;
    bar.style.transition = 'width 0.5s ease-out';
    bar.style.width = (ratio * 100) + '%';
    text.textContent = `${Math.max(0, current)}/${max}`;
    this.updateHPColor(bar, ratio);
    // 命中音效
    if (window.AudioManager) AudioManager.playHit();
  },
  
  updateHPColor(bar, ratio) {
    if (ratio > 0.5) {
      bar.style.background = 'linear-gradient(to right, #4caf50, #66bb6a)';
    } else if (ratio > 0.2) {
      bar.style.background = 'linear-gradient(to right, #ff9800, #ffa726)';
    } else {
      bar.style.background = 'linear-gradient(to right, #f44336, #e57373)';
      bar.classList.add('hp-low');
    }
    if (ratio > 0.2) bar.classList.remove('hp-low');
  },
  
  playShake(side) {
    const target = side === 'P1' ? this.p1Sprite : this.p2Sprite;
    target.classList.add('hit-shake');
    setTimeout(() => target.classList.remove('hit-shake'), 400);
  },
  
  playFaint(side) {
    const target = side === 'P1' ? this.p1Sprite : this.p2Sprite;
    target.classList.add('faint-animation');
    setTimeout(() => {
      target.style.display = 'none';
      target.classList.remove('faint-animation');
      target.style.transform = '';
      target.style.opacity = '1';
    }, 800);
  },
  
  showResult(winner) {
    const overlay = document.getElementById('result-overlay');
    const resultText = document.getElementById('result-text');
    if (winner === 'draw') {
      resultText.textContent = '平局！';
    } else {
      const winnerName = winner === 'P1' ? window.gameState.p1Name : window.gameState.p2Name;
      resultText.textContent = `${winnerName} 获胜！`;
    }
    overlay.style.display = 'flex';
    overlay.classList.add('show');
  },
  
  updateTurnCounter(turn) {
    this.turnCounter.textContent = `回合 ${turn}`;
  },
  
  showStatusBadge(side, status) {
    const el = side === 'P1' ? this.p1Status : this.p2Status;
    const icons = {
      burn: '灼', poison: '毒', paralyze: '麻', freeze: '冻', sleep: '眠', confuse: '乱'
    };
    if (status === 'confuse') {
      // 混乱是额外状态, 不替换主状态
      if (!el.querySelector('.status-confuse')) {
        const badge = document.createElement('span');
        badge.className = 'status-badge status-confuse';
        badge.textContent = icons[status];
        el.appendChild(badge);
      }
    } else {
      el.innerHTML = '';
      const badge = document.createElement('span');
      badge.className = `status-badge status-${status}`;
      badge.textContent = icons[status] || status;
      el.appendChild(badge);
      // 如果有混乱, 重新加上
      // 简化: 混乱badge会随faint清除
    }
  },
  
  hideStatusBadge(side) {
    const el = side === 'P1' ? this.p1Status : this.p2Status;
    el.innerHTML = '';
  },
  
  playHealEffect(side) {
    const target = side === 'P1' ? this.p1Sprite : this.p2Sprite;
    const effect = document.createElement('div');
    effect.className = 'heal-effect';
    target.appendChild(effect);
    setTimeout(() => effect.remove(), 800);
  },
  
  setWeatherBackground(weather) {
    this.battleField.classList.remove('weather-rain', 'weather-sun');
    if (weather) {
      this.battleField.classList.add(`weather-${weather}`);
    }
  }
};

window.BattleUI = BattleUI;
