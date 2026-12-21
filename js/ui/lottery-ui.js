// === 抽奖系统 ===
// 精灵训练师挑战胜利后，从NPC队伍中抽取一只精灵加入图鉴
// 流程：展示5只精灵 → 装入精灵球 → 玩家选球 → 球抖动 → 开球揭晓（中奖跳出+资料卡）

// 兼容某些环境下 window.SelectUI 未同步到全局词法作用域的情况
if (window.SelectUI && typeof SelectUI === 'undefined') {
  var SelectUI = window.SelectUI;
}

var LotteryUI = {
  PITY_KEY: 'lottery_pity_count',
  HISTORY_KEY: 'lottery_history',
  PITY_THRESHOLD: 8,
  BASE_WIN_RATE: 1 / 3.5,   // 提升至约29%
  MIN_WIN_RATE: 1 / 14,    // 提升至约7%

  getPityCount() {
    return parseInt(localStorage.getItem(this.PITY_KEY) || '0', 10);
  },
  incrementPityCount() {
    const c = this.getPityCount() + 1;
    localStorage.setItem(this.PITY_KEY, String(c));
    // 上传保底次数到云端
    if (window.TeamSync && window.TeamSync.uploadPityCount) {
      window.TeamSync.uploadPityCount(c);
    }
    return c;
  },
  resetPityCount() {
    localStorage.setItem(this.PITY_KEY, '0');
    // 上传保底次数到云端（isReset=true 强制覆盖云端为0）
    if (window.TeamSync && window.TeamSync.uploadPityCount) {
      window.TeamSync.uploadPityCount(0, true);
    }
  },

  // === 中奖历史记录 ===
  getHistory() {
    try { return JSON.parse(localStorage.getItem(this.HISTORY_KEY) || '[]'); }
    catch { return []; }
  },

  addHistory(record) {
    const history = this.getHistory();
    history.unshift(record); // 最新的在前
    if (history.length > 100) history.length = 100; // 最多保留100条
    localStorage.setItem(this.HISTORY_KEY, JSON.stringify(history));
    // 上传到云端
    if (window.TeamSync && window.TeamSync.uploadLotteryHistory) {
      window.TeamSync.uploadLotteryHistory(history);
    }
  },
  getTotalStats(p) {
    const s = p.baseStats;
    return s.hp + s.atk + s.def + s.spa + s.spd + s.spe;
  },
  getWinRate(p) {
    const total = this.getTotalStats(p);
    const MIN_STATS = 195, MAX_STATS = 680;
    const ratio = Math.max(0, Math.min(1, (total - MIN_STATS) / (MAX_STATS - MIN_STATS)));
    const logRate = (1 - ratio) * Math.log(this.BASE_WIN_RATE) + ratio * Math.log(this.MIN_WIN_RATE);
    return Math.exp(logRate);
  },

  draw(npcTeam, playerNum) {
    const availableTeam = npcTeam.filter(p => {
      if (!window.SelectUI) return true;
      return window.SelectUI.getPokemonOwner(p.id) === 0;
    });
    if (availableTeam.length === 0) {
      return { won: false, pokemon: null, reason: 'all_owned' };
    }
    const pityCount = this.getPityCount();
    const isGuaranteed = pityCount >= this.PITY_THRESHOLD;
    if (isGuaranteed) {
      const sorted = [...availableTeam].sort((a, b) => this.getTotalStats(a) - this.getTotalStats(b));
      const pool = sorted.slice(0, Math.min(3, sorted.length));
      const winner = pool[Math.floor(Math.random() * pool.length)];
      return { won: true, pokemon: winner, guaranteed: true };
    }
    if (Math.random() > this.BASE_WIN_RATE) {
      this.incrementPityCount();
      return { won: false, pokemon: null };
    }
    const weighted = availableTeam.map(p => ({ pokemon: p, weight: this.getWinRate(p) }));
    const totalWeight = weighted.reduce((sum, w) => sum + w.weight, 0);
    let r = Math.random() * totalWeight;
    for (const w of weighted) {
      r -= w.weight;
      if (r <= 0) return { won: true, pokemon: w.pokemon, guaranteed: false };
    }
    return { won: true, pokemon: weighted[weighted.length - 1].pokemon, guaranteed: false };
  },

  // === 显示抽奖页面 ===
  show(npcTeam, trainer, playerNum, onComplete) {
    const drawResult = this.draw(npcTeam, playerNum);
    this._currentTeam = npcTeam;
    this._currentTrainer = trainer;
    this._currentPlayerNum = playerNum;
    this._drawResult = drawResult;
    this._onComplete = onComplete;
    this._phase = 'intro'; // intro -> balls -> done

    // 隐藏其他屏幕
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const between = document.getElementById('between-screen');
    if (between) between.style.display = 'none';
    const battle = document.getElementById('battle-scene');
    if (battle) battle.style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';

    let overlay = document.getElementById('lottery-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'lottery-overlay';
      overlay.className = 'lottery-overlay';
      document.getElementById('app').appendChild(overlay);
    }
    overlay.style.display = '';
    this._renderIntro();
  },

  // === 第一阶段：展示5只精灵，然后装入精灵球 ===
  _renderIntro() {
    const overlay = document.getElementById('lottery-overlay');
    const drawResult = this._drawResult;
    const npcTeam = this._currentTeam;

    // 准备5个精灵球奖品（排除已拥有的精灵）
    const availableTeam = npcTeam.filter(p => {
      if (!window.SelectUI) return true;
      return window.SelectUI.getPokemonOwner(p.id) === 0;
    });
    let ballPrizes = [];
    if (drawResult.won && drawResult.pokemon) {
      const winnerId = drawResult.pokemon.id;
      const others = availableTeam.filter(p => p.id !== winnerId);
      const shuffled = [...others].sort(() => Math.random() - 0.5);
      const filler = shuffled.slice(0, 4);
      ballPrizes = [drawResult.pokemon, ...filler];
      ballPrizes.sort(() => Math.random() - 0.5);
    } else {
      const shuffled = [...availableTeam].sort(() => Math.random() - 0.5);
      ballPrizes = shuffled.slice(0, Math.min(5, shuffled.length));
      while (ballPrizes.length < 5) {
        ballPrizes.push(availableTeam[Math.floor(Math.random() * availableTeam.length)]);
      }
    }
    this._ballPrizes = ballPrizes;
    this._winningBallIndex = drawResult.won
      ? ballPrizes.findIndex(p => p.id === drawResult.pokemon.id)
      : -1;

    const trainer = this._currentTrainer;
    const trainerSprite = window.GameData ? window.GameData.getNpcSprite(trainer.sprite) : '';
    const pityCount = this.getPityCount();
    const remaining = Math.max(0, this.PITY_THRESHOLD - pityCount);

    overlay.innerHTML = `
      <div class="lottery-container">
        <div class="lottery-header">
          <div class="lottery-trainer-portrait" style="background-image: url('${trainerSprite}')"></div>
          <h1 class="lottery-title">击败了 ${trainer.name}！</h1>
          <p class="lottery-subtitle">${trainer.name} 的精灵被装入了精灵球，选一个试试运气吧</p>
        </div>
        <div class="lottery-pity-info">
          ${drawResult.won && drawResult.guaranteed
            ? '<span class="pity-guaranteed">✨ 保底中奖！</span>'
            : `<span class="pity-count">距保底中奖还需 ${remaining} 次</span>`}
        </div>
        <!-- 阶段1: 展示精灵 + 装入精灵球 -->
        <div class="lottery-intro-stage" id="lottery-intro-stage">
          <div class="intro-pokemon-row">
            ${ballPrizes.map((p, i) => `
              <div class="intro-slot" data-index="${i}" style="animation-delay:${i*0.15}s">
                <div class="intro-pokemon" data-index="${i}" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
                <div class="intro-ball" data-index="${i}">
                  <div class="ball-top-mini"></div>
                  <div class="ball-bottom-mini"></div>
                  <div class="ball-band-mini"></div>
                  <div class="ball-button-mini"></div>
                  <div class="ball-shine-mini"></div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
        <!-- 阶段2: 精灵球选择（初始隐藏） -->
        <div class="lottery-balls" id="lottery-balls" style="display:none">
          ${ballPrizes.map((p, i) => `
            <div class="lottery-ball-wrapper" data-index="${i}">
              <div class="lottery-ball" data-index="${i}">
                <div class="ball-top"></div>
                <div class="ball-bottom"></div>
                <div class="ball-band"></div>
                <div class="ball-button"></div>
                <div class="ball-shine"></div>
              </div>
              <div class="ball-prize hidden" data-index="${i}">
                <div class="ball-prize-sprite" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
                <div class="ball-prize-name">${p.name}</div>
              </div>
            </div>
          `).join('')}
        </div>
        <div class="lottery-message" id="lottery-message"></div>
        <div class="lottery-actions" id="lottery-actions"></div>
      </div>
    `;

    overlay.classList.add('active');

    // 1.5秒后开始装球动画
    setTimeout(() => this._packIntoBalls(), 1500);
  },

  // 装入精灵球动画
  _packIntoBalls() {
    if (this._phase !== 'intro') return;
    const introStage = document.getElementById('lottery-intro-stage');
    if (!introStage) return;
    const slots = introStage.querySelectorAll('.intro-slot');

    // 依次：每个槽位的精灵球先出现，然后精灵飞入球中
    slots.forEach((slot, i) => {
      const ball = slot.querySelector('.intro-ball');
      const pokemon = slot.querySelector('.intro-pokemon');
      // 球出现（延迟 i*250ms）
      setTimeout(() => { ball.classList.add('show'); }, i * 250);
      // 精灵飞入球（球出现后200ms开始）
      setTimeout(() => {
        pokemon.classList.add('fly-into-ball');
        // 球弹一下表示接住了
        setTimeout(() => { ball.classList.add('ball-ready'); }, 400);
      }, i * 250 + 200);
    });

    // 所有精灵装完后，过渡到选择阶段
    const totalTime = slots.length * 250 + 800;
    setTimeout(() => this._transitionToBalls(), totalTime);
  },

  // 从展示精灵过渡到精灵球选择 + 洗牌
  _ballPositions: [], // _ballPositions[visualPos] = ballIndex
  _BALL_GAP: 116,     // 100px球宽 + 16px间距

  _transitionToBalls() {
    if (this._phase !== 'intro') return;
    this._phase = 'shuffling';

    const overlay = document.getElementById('lottery-overlay');
    const introStage = document.getElementById('lottery-intro-stage');
    const ballsEl = document.getElementById('lottery-balls');
    if (!introStage || !ballsEl) return;

    // 隐藏展示区域，显示精灵球
    introStage.style.display = 'none';
    ballsEl.style.display = 'flex';

    const ballWrappers = Array.from(ballsEl.querySelectorAll('.lottery-ball-wrapper'));
    const count = ballWrappers.length;

    // 初始化位置映射
    this._ballPositions = Array.from({ length: count }, (_, i) => i);

    // 精灵球依次弹入
    ballWrappers.forEach((wrapper, i) => {
      wrapper.classList.add('shuffling');
      setTimeout(() => { wrapper.classList.add('ball-pop-in'); }, i * 120);
    });

    // 弹入完成后开始洗牌
    const popInTotal = count * 120 + 400;
    setTimeout(() => this._startShuffle(ballWrappers, count), popInTotal);
  },

  // 精灵球互换洗牌
  _startShuffle(ballWrappers, count) {
    const SWAP_COUNT = 10;
    const SWAP_DURATION = 350;

    for (let step = 0; step < SWAP_COUNT; step++) {
      setTimeout(() => {
        const posA = Math.floor(Math.random() * count);
        let posB = Math.floor(Math.random() * count);
        while (posB === posA) posB = Math.floor(Math.random() * count);

        const tmp = this._ballPositions[posA];
        this._ballPositions[posA] = this._ballPositions[posB];
        this._ballPositions[posB] = tmp;

        this._applyBallPositions(ballWrappers);
      }, step * SWAP_DURATION);
    }

    const totalTime = SWAP_COUNT * SWAP_DURATION + 400;
    setTimeout(() => {
      ballWrappers.forEach(w => w.classList.remove('shuffling'));
      this._phase = 'balls';
      // 绑定点击
      ballWrappers.forEach((wrapper) => {
        wrapper.querySelector('.lottery-ball').addEventListener('click', () => {
          const ballIndex = parseInt(wrapper.dataset.index);
          this._onBallClick(ballIndex);
        });
      });
    }, totalTime);
  },

  // 根据当前位置数组设置每个球的 translateX
  _applyBallPositions(ballWrappers) {
    for (let visualPos = 0; visualPos < this._ballPositions.length; visualPos++) {
      const ballIdx = this._ballPositions[visualPos];
      const wrapper = ballWrappers[ballIdx];
      const offset = (visualPos - ballIdx) * this._BALL_GAP;
      wrapper.style.transform = 'translateX(' + offset + 'px)';
    }
  },

  // 精灵球点击
  _onBallClick(ballIndex) {
    if (this._phase !== 'balls') return;
    this._phase = 'done';

    const overlay = document.getElementById('lottery-overlay');
    const ballWrappers = Array.from(overlay.querySelectorAll('.lottery-ball-wrapper'));
    const messageEl = document.getElementById('lottery-message');
    const actionsEl = document.getElementById('lottery-actions');

    const clickedBall = ballWrappers[ballIndex];
    // 中奖判定：draw 已决定中奖/不中奖，选球只是揭晓方式
    // 如果 draw 判定中奖，玩家选的球就是中奖球（无论选哪个）
    const isWin = this._drawResult.won;
    // 中奖时，用 draw 决定的精灵作为奖品（不依赖选了哪个球）
    const clickedPrize = isWin ? this._drawResult.pokemon : this._ballPrizes[ballIndex];

    // 球抖动
    clickedBall.querySelector('.lottery-ball').classList.add('ball-shaking');
    setTimeout(() => {
      // 球打开
      clickedBall.querySelector('.lottery-ball').classList.add('ball-opened');

      if (isWin) {
        // === 中奖：金光闪光 + 烟花 + 精灵跳出 + 资料卡 ===
        clickedBall.classList.add('ball-win');
        this._showWinFlash();
        this._launchFireworks();
        this._showWinResult(clickedBall, clickedPrize, messageEl, actionsEl);
        this._bindWonPokemon(clickedPrize);
        // 延迟揭晓其余球（不显示立绘）
        setTimeout(() => this._revealOtherBalls(ballIndex), 1200);
      } else {
        // === 未中奖：不展示精灵立绘，只显示文字 ===
        messageEl.innerHTML = `
          <div class="lottery-lose-message">
            <h2>很遗憾，没有中奖</h2>
            <p class="lose-subtitle">再来一次试试运气吧</p>
          </div>
        `;
        // 延迟打开其他球（不显示立绘）
        setTimeout(() => this._revealOtherBalls(ballIndex), 600);

        actionsEl.innerHTML = `<button class="lottery-continue-btn" id="lottery-continue-btn">继续 ▶</button>`;
        document.getElementById('lottery-continue-btn').addEventListener('click', () => {
          this._close();
        });
      }
    }, 800);
  },

  // 中奖：精灵跳出 + 资料卡
  _showWinResult(ballWrapper, pokemon, messageEl, actionsEl) {
    // 在球的位置上方生成跳出的精灵
    const sprite = document.createElement('div');
    sprite.className = 'win-pokemon-jump';
    sprite.style.backgroundImage = `url('assets/sprites/front/${pokemon.spriteId}.png')`;
    ballWrapper.appendChild(sprite);

    // 触发跳出动画
    requestAnimationFrame(() => {
      sprite.classList.add('jump-out');
    });

    // 播放叫声
    if (window.AudioManager && window.AudioManager.playCry) {
      try { window.AudioManager.playCry(pokemon.spriteId); } catch {}
    }

    // 显示资料卡
    const total = this.getTotalStats(pokemon);
    const s = pokemon.baseStats;
    const types = pokemon.types.map(t => {
      const typeColors = {
        Normal:'#a8a878', Fire:'#f08030', Water:'#6890f0', Electric:'#f8d030',
        Grass:'#78c850', Ice:'#98d8d8', Fighting:'#c03028', Poison:'#a040a0',
        Ground:'#e0c068', Flying:'#a890f0', Psychic:'#f85888', Bug:'#a8b820',
        Rock:'#b8a038', Ghost:'#705898', Dragon:'#7038f8',
      };
      const c = typeColors[t] || '#888';
      return `<span class="pokemon-type-badge" style="background:${c}">${t}</span>`;
    }).join(' ');

    messageEl.innerHTML = `
      <div class="lottery-win-card">
        <div class="win-card-header">
          <h2>🎉 恭喜获得！</h2>
        </div>
        <div class="win-card-body">
          <div class="win-card-name">${pokemon.name}</div>
          <div class="win-card-types">${types}</div>
          <div class="win-card-stats">
            <div class="stat-row"><span class="stat-label">HP</span><div class="stat-bar"><div class="stat-fill" style="width:${Math.min(100,s.hp/2.55*1)}%;background:#78c850"></div></div><span class="stat-val">${s.hp}</span></div>
            <div class="stat-row"><span class="stat-label">攻击</span><div class="stat-bar"><div class="stat-fill" style="width:${Math.min(100,s.atk/1.85*1)}%;background:#f08030"></div></div><span class="stat-val">${s.atk}</span></div>
            <div class="stat-row"><span class="stat-label">防御</span><div class="stat-bar"><div class="stat-fill" style="width:${Math.min(100,s.def/2.3*1)}%;background:#f8d030"></div></div><span class="stat-val">${s.def}</span></div>
            <div class="stat-row"><span class="stat-label">特攻</span><div class="stat-bar"><div class="stat-fill" style="width:${Math.min(100,s.spa/1.55*1)}%;background:#6890f0"></div></div><span class="stat-val">${s.spa}</span></div>
            <div class="stat-row"><span class="stat-label">特防</span><div class="stat-bar"><div class="stat-fill" style="width:${Math.min(100,s.spd/1.55*1)}%;background:#f85888"></div></div><span class="stat-val">${s.spd}</span></div>
            <div class="stat-row"><span class="stat-label">速度</span><div class="stat-bar"><div class="stat-fill" style="width:${Math.min(100,s.spe/2*1)}%;background:#f8d030"></div></div><span class="stat-val">${s.spe}</span></div>
          </div>
          <div class="win-card-total">总能力值: <b>${total}</b></div>
          <div class="win-card-bind">已绑定到 玩家${this._currentPlayerNum}</div>
        </div>
      </div>
    `;

    actionsEl.innerHTML = `<button class="lottery-continue-btn" id="lottery-continue-btn">收下精灵 ▶</button>`;
    document.getElementById('lottery-continue-btn').addEventListener('click', () => {
      this._close();
    });
  },

  // 揭晓其他精灵球（只打开球，不显示立绘）
  _revealOtherBalls(excludeBallIndex) {
    const overlay = document.getElementById('lottery-overlay');
    const balls = overlay.querySelectorAll('.lottery-ball-wrapper');
    balls.forEach((wrapper, i) => {
      if (i === excludeBallIndex) return;
      setTimeout(() => {
        const ball = wrapper.querySelector('.lottery-ball');
        ball.classList.add('ball-opened');
        // 不再显示 .ball-prize 立绘
      }, i * 150);
    });
  },

  // 绑定中奖精灵
  async _bindWonPokemon(pokemon) {
    this.resetPityCount();
    // 记录中奖历史
    this.addHistory({
      time: Date.now(),
      pokemonId: pokemon.id,
      pokemonName: pokemon.name,
      spriteId: pokemon.spriteId,
      trainerName: this._currentTrainer ? this._currentTrainer.name : '未知',
      playerNum: this._currentPlayerNum,
      guaranteed: !!this._drawResult && this._drawResult.guaranteed,
    });
    // 先从云端同步最新归属数据，避免覆盖其他设备的修改
    if (window.TeamSync && window.TeamSync.downloadOwnership) {
      try {
        const result = await window.TeamSync.downloadOwnership();
        if (result.success && result.ownershipData) {
          const localRaw = localStorage.getItem('pokemon_ownership') || '{}';
          const localData = JSON.parse(localRaw);
          // 合并：云端数据为基准，本地新增覆盖
          const merged = { ...result.ownershipData, ...localData };
          localStorage.setItem('pokemon_ownership', JSON.stringify(merged));
        }
      } catch {}
    }
    if (window.SelectUI) {
      window.SelectUI.setPokemonOwner(pokemon.id, this._currentPlayerNum);
    }
  },

  // 全屏闪光
  _showWinFlash() {
    const flash = document.createElement('div');
    flash.className = 'win-flash-overlay';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 1500);
  },

  // 烟花爆炸效果
  _fireworkCanvas: null,
  _fireworkCtx: null,
  _fireworkParticles: [],
  _fireworkRunning: false,
  _fireworkAnimating: false,

  _launchFireworks() {
    if (!this._fireworkCanvas) {
      this._fireworkCanvas = document.createElement('canvas');
      this._fireworkCanvas.className = 'fireworks-canvas';
      this._fireworkCtx = this._fireworkCanvas.getContext('2d');
    }
    this._fireworkCanvas.width = window.innerWidth;
    this._fireworkCanvas.height = window.innerHeight;
    document.body.appendChild(this._fireworkCanvas);
    this._fireworkParticles = [];
    this._fireworkRunning = true;

    const colors = ['#ffd700', '#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b', '#eb4d4b', '#6ab04c', '#a29bfe', '#fd79a8'];
    const fireworkCount = 8;
    const interval = 400;

    for (let i = 0; i < fireworkCount; i++) {
      setTimeout(() => {
        const cx = window.innerWidth * (0.15 + Math.random() * 0.7);
        const cy = window.innerHeight * (0.15 + Math.random() * 0.4);
        const color = colors[Math.floor(Math.random() * colors.length)];
        const particleCount = 60 + Math.floor(Math.random() * 40);
        this._createExplosion(cx, cy, color, particleCount);
      }, i * interval);
    }

    if (!this._fireworkAnimating) {
      this._fireworkAnimating = true;
      this._animateFireworks();
    }

    const totalTime = fireworkCount * interval + 2000;
    setTimeout(() => { this._fireworkRunning = false; }, totalTime);
  },

  _createExplosion(cx, cy, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 2 + Math.random() * 4;
      this._fireworkParticles.push({
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: color,
        size: 2 + Math.random() * 3,
        life: 1.0,
        decay: 0.01 + Math.random() * 0.02,
      });
    }
  },

  _animateFireworks() {
    if (!this._fireworkCanvas) { this._fireworkAnimating = false; return; }

    const ctx = this._fireworkCtx;
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(0, 0, this._fireworkCanvas.width, this._fireworkCanvas.height);
    ctx.globalCompositeOperation = 'lighter';

    for (let i = this._fireworkParticles.length - 1; i >= 0; i--) {
      const p = this._fireworkParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.vx *= 0.99;
      p.life -= p.decay;

      if (p.life <= 0) {
        this._fireworkParticles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = p.life * 0.3;
      ctx.beginPath();
      ctx.arc(p.x - p.vx, p.y - p.vy, p.size * p.life * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;

    const self = this;
    if (this._fireworkParticles.length > 0 || this._fireworkRunning) {
      requestAnimationFrame(() => self._animateFireworks());
    } else {
      this._fireworkAnimating = false;
      if (this._fireworkCanvas.parentNode) this._fireworkCanvas.remove();
    }
  },

  // 关闭
  _close() {
    const overlay = document.getElementById('lottery-overlay');
    // 停止烟花
    this._fireworkRunning = false;
    this._fireworkParticles = [];
    if (this._fireworkCanvas && this._fireworkCanvas.parentNode) this._fireworkCanvas.remove();
    // 清理闪光
    document.querySelectorAll('.win-flash-overlay').forEach(el => el.remove());

    // 立即彻底隐藏 overlay（避免遮挡 onComplete 渲染的页面）
    if (overlay) {
      overlay.classList.remove('active');
      overlay.innerHTML = '';
      overlay.style.display = 'none';
    }

    const cb = this._onComplete;
    this._onComplete = null;
    if (cb) {
      // 延迟一帧让 overlay 隐藏先生效
      requestAnimationFrame(() => cb());
    }
  },
};

window.LotteryUI = LotteryUI;
