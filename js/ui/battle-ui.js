// === 战斗UI渲染器 ===
// 负责所有DOM操作: 精灵显示/HP条/对话框/动画效果

var BattleUI = {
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
    
    // 根据对手训练师属性选择战斗地形背景
    this.randomizeTerrain();
    
    // 启动战斗BGM
    if (window.AudioManager) {
      window.AudioManager.init();
      if (window.AudioManager.playTrack) {
        window.AudioManager.playTrack('wild');
      } else {
        window.AudioManager.startBGM();
      }
    }
  },
  
  // === 根据对手训练师属性选择地形背景 ===
  randomizeTerrain() {
    // 属性 → 背景映射表
    const typeTerrainMap = {
      'Grass':     ['fgbg-grass', 'fgbg-green'],
      'Bug':       ['fgbg-grass', 'fgbg-green'],
      'Water':     ['fgbg-water', 'fgbg-pool'],
      'Fire':      ['fgbg-sand'],
      'Rock':      ['fgbg-beige'],
      'Ground':    ['fgbg-beige', 'fgbg-sand'],
      'Electric':  ['fgbg-lightblue'],
      'Psychic':   ['fgbg-purple'],
      'Poison':    ['fgbg-purple'],
      'Ghost':     ['fgbg-plain'],
      'Dark':      ['fgbg-plain'],
      'Ice':       ['fgbg-white'],
      'Fighting':  ['fgbg-plain'],
      'Flying':    ['fgbg-lightblue', 'fgbg-white'],
      'Dragon':    ['fgbg-purple', 'fgbg-sand'],
      'Steel':     ['fgbg-lightblue', 'fgbg-plain'],
      'Fairy':     ['fgbg-green', 'fgbg-lightblue'],
      'Normal':    null,  // null = 随机
    };

    // 获取所有背景列表（用于无属性时随机）
    const allTerrains = [
      'fgbg-plain', 'fgbg-grass', 'fgbg-water', 'fgbg-sand', 'fgbg-pool',
      'fgbg-lightblue', 'fgbg-beige', 'fgbg-purple', 'fgbg-green', 'fgbg-white',
    ];

    // 尝试从挑战模式获取对手训练师的偏好属性
    let typePref = null;
    if (window.ChallengeMode && ChallengeMode.challengeState) {
      const npc = ChallengeMode.getCurrentNPC();
      if (npc && npc.trainer && npc.trainer.typePref) {
        typePref = npc.trainer.typePref;
      }
    }
    // 锦标赛模式：同样按对手属性偏好选择地形
    if (!typePref && window.TournamentMode && window.TournamentMode.state) {
      const tmNpc = window.TournamentMode.getCurrentNPC();
      if (tmNpc && tmNpc.trainer && tmNpc.trainer.typePref) {
        typePref = tmNpc.trainer.typePref;
      }
    }

    let terrain;
    if (typePref && typeTerrainMap[typePref]) {
      // 有明确属性偏好 → 从对应背景中随机选一个
      const candidates = typeTerrainMap[typePref];
      terrain = candidates[Math.floor(Math.random() * candidates.length)];
    } else {
      // 无属性偏好（Normal/null）→ 从全部背景中随机选
      terrain = allTerrains[Math.floor(Math.random() * allTerrains.length)];
    }

    // 背景设在 .battle-field 上（与精灵共用坐标系），同时保留在 #battle-scene 上供外部读取
    this.battleScene.setAttribute('data-terrain', terrain);
    if (this.battleField) this.battleField.setAttribute('data-terrain', terrain);

    // 检测图片是否可加载，失败则回退到渐变背景
    const testImg = new Image();
    testImg.onload = () => {
      this.battleScene.classList.remove('fallback-bg');
      if (this.battleField) this.battleField.classList.remove('fallback-bg');
    };
    testImg.onerror = () => {
      this.battleScene.removeAttribute('data-terrain');
      if (this.battleField) this.battleField.removeAttribute('data-terrain');
      this.battleScene.classList.add('fallback-bg');
      if (this.battleField) this.battleField.classList.add('fallback-bg');
    };
    testImg.src = `assets/bg/${terrain.replace(/-/g, '_')}.png`;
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
    if (window.AudioManager) window.AudioManager.playCry(p.id);
    
    // 停止该精灵上可能残留的动画
    if (window.SpriteAnimator) window.SpriteAnimator.stopElementAnimation(sprite);
    
    // 清除残留的 background 和 transform 内联样式（保留 transform-style）
    // 注意：只清除 "transform:" 开头的，不清除 "transform-style:"
    sprite.style.backgroundImage = '';
    sprite.style.backgroundPosition = '';
    sprite.style.backgroundSize = '';
    sprite.style.transform = '';
    
    // 多方向精灵表：P1 在左下朝右用方向3，P2 在右上朝下用方向0
    const direction = isP1 ? 3 : 0;

    // 设置精灵图：优先使用精灵表动画，回退到原有静态精灵图
    const SPRITE_SCALE = 5; // 战斗精灵缩放比例（略微缩小）
    // Mega形态精灵使用megaSpriteId（不使用精灵表动画）
    const isMega = p.isMega && p.megaSpriteId;
    const effectiveSpriteId = isMega ? p.megaSpriteId : p.spriteId;
    if (!isMega && window.SpriteAnimator && window.SpriteAnimator.hasSpriteData(p.spriteId)) {
      // 使用精灵表：先设置 idle 首帧，等滑入动画完成后启动循环
      window.SpriteAnimator.setStaticSprite(sprite, p.spriteId, direction, SPRITE_SCALE);
    } else {
      // 回退到原有精灵图（mega精灵使用megaSpriteId）
      sprite.style.backgroundImage = `url('assets/sprites/${isP1 ? 'back' : 'front'}/${effectiveSpriteId}.png')`;
      sprite.style.backgroundPosition = 'center';
      sprite.style.backgroundSize = 'contain';
      sprite.style.backgroundRepeat = 'no-repeat';
    }

    sprite.style.opacity = '0';
    sprite.style.display = 'block';
    nameEl.textContent = p.name;
    levelEl.textContent = `Lv${p.level}`;
    hpBar.style.width = (p.currentHP / p.maxHP * 100) + '%';
    hpText.textContent = `${p.currentHP}/${p.maxHP}`;
    this.updateHPColor(hpBar, p.currentHP / p.maxHP);

    // 滑入动画（多方向图已自带朝向，无需 rotateZ 或 scaleX 镜像）
    // 滑入动画：位移叠加在 CSS 变量的基础居中位移之上，避免覆盖锚定位置
    const slideInTransform = `translate(var(--base-x, -50%), var(--base-y, -100%))`;
    const slideOutTransform = isP1
      ? `translate(calc(var(--base-x, -50%) - 80px), var(--base-y, -100%))`
      : `translate(calc(var(--base-x, -50%) + 80px), var(--base-y, -100%))`;

    // 初始位置（滑入前）
    sprite.style.transform = slideOutTransform;

    setTimeout(() => {
      sprite.style.transition = 'opacity 0.5s, transform 0.5s';
      sprite.style.opacity = '1';
      sprite.style.transform = slideInTransform;

      // 滑入完成后启动 idle 待机动画
      if (window.SpriteAnimator && window.SpriteAnimator.hasSpriteData(p.spriteId)) {
        setTimeout(() => {
          window.SpriteAnimator.startLoop(sprite, p.spriteId, 'idle', SPRITE_SCALE, 1, direction);
        }, 500);
      }
    }, 100);
  },
  
  showDialogue(text) {
    this.dialogue.textContent = text;
    this.dialogue.classList.add('show');
  },
  
  playMoveAnimation(moveName, side, target, moveType) {
    // 播放技能音效
    if (window.AudioManager) window.AudioManager.playSfx(moveType);
    
    // 攻击精灵播放 attack 动画
    const attackerEl = side === 'P1' ? this.p1Sprite : this.p2Sprite;
    const attackerPokemon = side === 'P1' ? window.gameState.activeP1 : window.gameState.activeP2;
    
    if (window.SpriteAnimator && attackerPokemon && window.SpriteAnimator.hasSpriteData(attackerPokemon.spriteId)) {
      // 停止 idle 动画，播放 attack 动画（保持各自的朝向方向）
      const direction = side === 'P1' ? 3 : 0;
      window.SpriteAnimator.stopElementAnimation(attackerEl);
      window.SpriteAnimator.playOnce(attackerEl, attackerPokemon.spriteId, 'attack', 5, 1, () => {
        // attack 动画结束后恢复 idle
        window.SpriteAnimator.startLoop(attackerEl, attackerPokemon.spriteId, 'idle', 5, 1, direction);
      }, direction);
    } else {
      // 回退：CSS 前冲动画
      attackerEl.classList.add('attack-lunge');
      setTimeout(() => attackerEl.classList.remove('attack-lunge'), 400);
    }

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
    const targetPokemon = side === 'P1' ? window.gameState.activeP1 : window.gameState.activeP2;
    
    // 优先使用精灵表 hurt 动画
    if (window.SpriteAnimator && targetPokemon && window.SpriteAnimator.hasSpriteData(targetPokemon.spriteId)) {
      const direction = side === 'P1' ? 3 : 0;
      window.SpriteAnimator.stopElementAnimation(target);
      window.SpriteAnimator.playOnce(target, targetPokemon.spriteId, 'hurt', 5, 1.5, () => {
        // hurt 动画结束后恢复 idle
        window.SpriteAnimator.startLoop(target, targetPokemon.spriteId, 'idle', 5, 1, direction);
      }, direction);
    }
    
    // 同时保留原有的闪烁效果（叠加在精灵表动画上）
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
    if (window.AudioManager) window.AudioManager.playHit();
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
    const targetPokemon = side === 'P1' ? window.gameState.activeP1 : window.gameState.activeP2;
    
    // 停止 idle 动画
    if (window.SpriteAnimator) window.SpriteAnimator.stopElementAnimation(target);
    
    // 优先使用精灵表 faint 动画
    if (window.SpriteAnimator && targetPokemon && window.SpriteAnimator.hasSpriteData(targetPokemon.spriteId)) {
      const direction = side === 'P1' ? 3 : 0;
      window.SpriteAnimator.playOnce(target, targetPokemon.spriteId, 'faint', 5, 1, () => {
        target.style.display = 'none';
        target.style.transform = '';
        target.style.opacity = '1';
      }, direction);
    } else {
      // 回退：CSS 倒下动画
      target.classList.add('faint-animation');
      setTimeout(() => {
        target.style.display = 'none';
        target.classList.remove('faint-animation');
        target.style.transform = '';
        target.style.opacity = '1';
      }, 800);
    }
  },
  
  showResult(winner) {
    // 防重复：同一场战斗的结算画面只显示一次
    if (this._resultShown) return;
    this._resultShown = true;

    const overlay = document.getElementById('result-overlay');
    const resultText = document.getElementById('result-text');

    // 获取双方活跃精灵
    const p1Pokemon = window.gameState.activeP1;
    const p2Pokemon = window.gameState.activeP2;
    
    // 表情立绘：胜者随机展示正向情绪，败者随机展示负面情绪
    const winnerMoods = ['happy', 'joyous', 'inspired', 'determined'];
    const loserMoods = ['sad', 'sigh', 'angry', 'surprised'];
    const moodLabels = { happy: '开心', joyous: '欢乐', inspired: '灵感', determined: '坚定', sad: '悲伤', sigh: '叹气', angry: '愤怒', surprised: '惊讶', normal: '普通' };
    
    // 构建结算画面
    let winnerHtml = '';
    let loserHtml = '';
    let winnerPokemon = null;
    let loserPokemon = null;
    
    if (winner === 'draw') {
      resultText.textContent = '平局！';
    } else {
      const winnerName = winner === 'P1' ? window.gameState.p1Name : window.gameState.p2Name;
      const loserName = winner === 'P1' ? window.gameState.p2Name : window.gameState.p1Name;
      resultText.textContent = `${winnerName} 获胜！`;
      
      winnerPokemon = winner === 'P1' ? p1Pokemon : p2Pokemon;
      loserPokemon = winner === 'P1' ? p2Pokemon : p1Pokemon;
      
      // 胜者正面特写：使用精灵表 idle 动画 + 表情立绘
      // 随机选取一个正向情绪，CSS fallback 链确保图片不存在时回退
      let winnerMood = 'normal';
      let winnerMoodPath = '';
      if (winnerPokemon) {
        winnerMood = winnerMoods[Math.floor(Math.random() * winnerMoods.length)];
        winnerMoodPath = `assets/portraits-mood/${winnerMood}/${winnerPokemon.spriteId}.png`;
        const normalPath = `assets/portraits/${winnerPokemon.spriteId}.png`;
        const spritePath = `assets/sprites/front/${winnerPokemon.spriteId}.png`;
        winnerHtml = `
          <div class="result-pokemon result-winner">
            <div class="result-winner-sprite" id="result-winner-sprite" data-sprite-id="${winnerPokemon.spriteId}"></div>
            <div class="result-portrait" id="winner-portrait" style="background-image: url('${winnerMoodPath}'), url('${normalPath}'), url('${spritePath}')"></div>
            <div class="result-pokemon-name">${winnerPokemon.name}</div>
            <div class="result-mood-tag result-mood-happy" id="winner-mood-tag">${moodLabels[winnerMood]}</div>
          </div>`;
      }
      
      // 败者缩小为灰暗小图
      // 随机选取一个负面情绪，CSS fallback 链确保图片不存在时回退
      let loserMood = 'normal';
      let loserMoodPath = '';
      if (loserPokemon) {
        loserMood = loserMoods[Math.floor(Math.random() * loserMoods.length)];
        loserMoodPath = `assets/portraits-mood/${loserMood}/${loserPokemon.spriteId}.png`;
        const normalPath = `assets/portraits/${loserPokemon.spriteId}.png`;
        const spritePath = `assets/sprites/front/${loserPokemon.spriteId}.png`;
        loserHtml = `
          <div class="result-pokemon result-loser">
            <div class="result-portrait" id="loser-portrait" style="background-image: url('${loserMoodPath}'), url('${normalPath}'), url('${spritePath}')"></div>
            <div class="result-pokemon-name">${loserPokemon.name}</div>
            <div class="result-mood-tag result-mood-sad" id="loser-mood-tag">${moodLabels[loserMood]}</div>
          </div>`;
      }
    }
    
    // 构建结算画面内容（在 result-text 下方插入立绘展示）
    let portraitSection = document.getElementById('result-portrait-section');
    if (!portraitSection) {
      portraitSection = document.createElement('div');
      portraitSection.id = 'result-portrait-section';
      portraitSection.className = 'result-portrait-section';
      overlay.insertBefore(portraitSection, resultText.nextSibling);
    }
    portraitSection.innerHTML = `${winnerHtml}${loserHtml}`;
    
    // 添加手动继续按钮（清除30秒计时器，立即继续）
    let continueBtn = document.getElementById('result-continue-btn');
    if (!continueBtn) {
      continueBtn = document.createElement('button');
      continueBtn.id = 'result-continue-btn';
      continueBtn.className = 'result-continue-btn';
      overlay.appendChild(continueBtn);
    }
    continueBtn.textContent = '点击继续 ▶';
    continueBtn.onclick = () => {
      if (window.BattleController._resultTimer) {
        clearTimeout(window.BattleController._resultTimer);
        window.BattleController._resultTimer = null;
      }
      window.BattleController.proceedAfterBattle(winner);
    };
    
    overlay.style.display = 'flex';
    overlay.classList.add('show');
    
    // 启动胜者精灵表 idle 动画（正面特写）
    if (winnerPokemon && window.SpriteAnimator && window.SpriteAnimator.hasSpriteData(winnerPokemon.spriteId)) {
      const winnerSpriteEl = document.getElementById('result-winner-sprite');
      if (winnerSpriteEl) {
        // 延迟启动，等待 DOM 渲染完成
        setTimeout(() => {
          window.SpriteAnimator.startLoop(winnerSpriteEl, winnerPokemon.spriteId, 'idle', 6, 1);
        }, 600);
      }
    }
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
