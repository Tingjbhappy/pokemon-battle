// === 抽奖系统 ===
// 精灵训练师挑战胜利后，从NPC队伍中抽取一只精灵加入图鉴

const LotteryUI = {
  // localStorage key: 累计未中奖次数（全局，所有精英NPC共用）
  PITY_KEY: 'lottery_pity_count',
  // 保底次数：累计10次未中奖，下次必中
  PITY_THRESHOLD: 10,
  // 整体中奖概率：1/10 = 10%
  BASE_WIN_RATE: 1 / 10,
  // 最难精灵概率：1/50 = 2%
  MIN_WIN_RATE: 1 / 50,

  // 获取累计未中奖次数
  getPityCount() {
    return parseInt(localStorage.getItem(this.PITY_KEY) || '0', 10);
  },

  // 累计未中奖次数+1
  incrementPityCount() {
    const count = this.getPityCount() + 1;
    localStorage.setItem(this.PITY_KEY, String(count));
    return count;
  },

  // 重置保底计数（中奖后调用）
  resetPityCount() {
    localStorage.setItem(this.PITY_KEY, '0');
  },

  // 计算精灵总能力值
  getTotalStats(pokemon) {
    const s = pokemon.baseStats;
    return s.hp + s.atk + s.def + s.spa + s.spd + s.spe;
  },

  // 根据精灵总能力值计算中奖概率
  // 总能力值范围约 195~680
  // 能力值越高 → 概率越低
  // 最低能力值精灵 → BASE_WIN_RATE(1/10)
  // 最高能力值精灵 → MIN_WIN_RATE(1/50)
  getWinRate(pokemon) {
    const total = this.getTotalStats(pokemon);
    const MIN_STATS = 195;   // 最低总能力值（参考）
    const MAX_STATS = 680;   // 最高总能力值（参考）
    const ratio = Math.max(0, Math.min(1, (total - MIN_STATS) / (MAX_STATS - MIN_STATS)));
    // 线性插值：ratio=0 → BASE_WIN_RATE, ratio=1 → MIN_WIN_RATE
    // 但用对数插值让中间区域更平滑
    const logRate = (1 - ratio) * Math.log(this.BASE_WIN_RATE) + ratio * Math.log(this.MIN_WIN_RATE);
    return Math.exp(logRate);
  },

  // 判断本次抽奖是否中奖（考虑保底）
  // 返回 { won: boolean, pokemon: data|null }
  draw(npcTeam, playerNum) {
    // 过滤掉玩家已拥有的精灵
    const availableTeam = npcTeam.filter(p => {
      if (!window.SelectUI) return true;
      return SelectUI.getPokemonOwner(p.id) === 0;
    });

    if (availableTeam.length === 0) {
      return { won: false, pokemon: null, reason: 'all_owned' };
    }

    // 检查保底
    const pityCount = this.getPityCount();
    const isGuaranteed = pityCount >= this.PITY_THRESHOLD;

    if (isGuaranteed) {
      // 保底中奖：从可用精灵中选一只（优先选总能力值最低的，降低保底收益）
      const sorted = [...availableTeam].sort((a, b) => this.getTotalStats(a) - this.getTotalStats(b));
      // 在能力值较低的3只中随机选一只
      const pool = sorted.slice(0, Math.min(3, sorted.length));
      const winner = pool[Math.floor(Math.random() * pool.length)];
      return { won: true, pokemon: winner, guaranteed: true };
    }

    // 正常抽奖：先决定是否中奖
    // 整体中奖概率 = BASE_WIN_RATE (1/10)
    if (Math.random() > this.BASE_WIN_RATE) {
      // 未中奖
      this.incrementPityCount();
      return { won: false, pokemon: null };
    }

    // 中奖了，决定抽中哪只精灵（按各精灵的 winRate 加权）
    const weighted = availableTeam.map(p => ({
      pokemon: p,
      weight: this.getWinRate(p),
    }));
    const totalWeight = weighted.reduce((sum, w) => sum + w.weight, 0);
    let r = Math.random() * totalWeight;
    for (const w of weighted) {
      r -= w.weight;
      if (r <= 0) {
        return { won: true, pokemon: w.pokemon, guaranteed: false };
      }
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
    this._ballsRevealed = false;

    // 隐藏其他屏幕
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const between = document.getElementById('between-screen');
    if (between) between.style.display = 'none';
    const battle = document.getElementById('battle-scene');
    if (battle) battle.style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';

    // 创建抽奖页面
    let overlay = document.getElementById('lottery-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'lottery-overlay';
      overlay.className = 'lottery-overlay';
      document.getElementById('app').appendChild(overlay);
    }

    this._renderLotteryScreen(drawResult, trainer);
  },

  // 渲染抽奖页面
  _renderLotteryScreen(drawResult, trainer) {
    const overlay = document.getElementById('lottery-overlay');
    const pityCount = this.getPityCount();
    const remaining = Math.max(0, this.PITY_THRESHOLD - pityCount);

    // 准备5个精灵球的奖品分配
    // 如果中奖：中奖精灵放在随机一个球里，其余4个球放NPC队伍中其他精灵
    // 如果未中奖：5个球里放NPC队伍的精灵（但不包含"中奖精灵"，因为没有）
    const npcTeam = this._currentTeam;
    let ballPrizes = [];

    if (drawResult.won && drawResult.pokemon) {
      // 中奖：中奖精灵 + 其余4个从NPC队伍随机选（不重复）
      const winnerId = drawResult.pokemon.id;
      const others = npcTeam.filter(p => p.id !== winnerId);
      // 随机选4个（如果队伍不足6只，可能只有5只，那就全用）
      const shuffled = [...others].sort(() => Math.random() - 0.5);
      const filler = shuffled.slice(0, 4);
      ballPrizes = [drawResult.pokemon, ...filler];
      // 打乱顺序
      ballPrizes.sort(() => Math.random() - 0.5);
    } else {
      // 未中奖：5个球放NPC队伍精灵（随机选5只或全部）
      const shuffled = [...npcTeam].sort(() => Math.random() - 0.5);
      ballPrizes = shuffled.slice(0, Math.min(5, shuffled.length));
      // 补齐到5个（如果不足5只，循环填充）
      while (ballPrizes.length < 5) {
        ballPrizes.push(npcTeam[Math.floor(Math.random() * npcTeam.length)]);
      }
    }

    this._ballPrizes = ballPrizes;
    this._winningBallIndex = drawResult.won
      ? ballPrizes.findIndex(p => p.id === drawResult.pokemon.id)
      : -1;

    const trainerSprite = window.GameData ? window.GameData.getNpcSprite(trainer.sprite) : '';

    overlay.innerHTML = `
      <div class="lottery-container">
        <div class="lottery-header">
          <div class="lottery-trainer-portrait" style="background-image: url('${trainerSprite}')"></div>
          <h1 class="lottery-title">击败了 ${trainer.name}！</h1>
          <p class="lottery-subtitle">从精灵球中选一个，看看能获得什么宝可梦吧</p>
        </div>
        <div class="lottery-pity-info">
          ${drawResult.won && drawResult.guaranteed
            ? '<span class="pity-guaranteed">✨ 保底中奖！</span>'
            : `<span class="pity-count">距保底中奖还需 ${remaining} 次</span>`}
        </div>
        <div class="lottery-balls" id="lottery-balls">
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

    // 绑定精灵球点击事件
    overlay.querySelectorAll('.lottery-ball').forEach(ball => {
      ball.addEventListener('click', () => {
        this._onBallClick(parseInt(ball.dataset.index));
      });
    });
  },

  // 精灵球点击事件
  _onBallClick(index) {
    if (this._ballsRevealed) return;
    this._ballsRevealed = true;

    const overlay = document.getElementById('lottery-overlay');
    const balls = overlay.querySelectorAll('.lottery-ball-wrapper');
    const messageEl = document.getElementById('lottery-message');
    const actionsEl = document.getElementById('lottery-actions');

    const clickedBall = balls[index];
    const clickedPrize = this._ballPrizes[index];
    const isWin = this._drawResult.won && index === this._winningBallIndex;

    // 点击的球先抖动再打开
    clickedBall.querySelector('.lottery-ball').classList.add('ball-shaking');
    setTimeout(() => {
      clickedBall.querySelector('.lottery-ball').classList.add('ball-opened');
      clickedBall.querySelector('.ball-prize').classList.remove('hidden');
      clickedBall.querySelector('.ball-prize').classList.add('reveal');

      if (isWin) {
        // 中奖！
        clickedBall.classList.add('ball-win');
        messageEl.innerHTML = `
          <div class="lottery-win-message">
            <h2>🎉 恭喜获得 ${clickedPrize.name}！</h2>
            <p class="win-subtitle">已绑定到 玩家${this._currentPlayerNum}</p>
          </div>
        `;
        // 绑定精灵并上传云端
        this._bindWonPokemon(clickedPrize);

        // 显示其余4个球
        setTimeout(() => this._revealOtherBalls(index), 800);

        actionsEl.innerHTML = `<button class="lottery-continue-btn" id="lottery-continue-btn">继续 ▶</button>`;
        document.getElementById('lottery-continue-btn').addEventListener('click', () => {
          this._close();
        });
      } else {
        // 未中奖
        messageEl.innerHTML = `
          <div class="lottery-lose-message">
            <h2>很遗憾，没有中奖</h2>
            <p class="lose-subtitle">${clickedPrize.name} 不是奖品精灵</p>
          </div>
        `;
        // 揭晓其余所有球
        setTimeout(() => this._revealOtherBalls(-1), 600);

        actionsEl.innerHTML = `<button class="lottery-continue-btn" id="lottery-continue-btn">继续 ▶</button>`;
        document.getElementById('lottery-continue-btn').addEventListener('click', () => {
          this._close();
        });
      }
    }, 600);
  },

  // 揭晓其他精灵球
  _revealOtherBalls(excludeIndex) {
    const overlay = document.getElementById('lottery-overlay');
    const balls = overlay.querySelectorAll('.lottery-ball-wrapper');

    balls.forEach((wrapper, i) => {
      if (i === excludeIndex) return;
      setTimeout(() => {
        const ball = wrapper.querySelector('.lottery-ball');
        ball.classList.add('ball-opened');
        const prize = wrapper.querySelector('.ball-prize');
        prize.classList.remove('hidden');
        prize.classList.add('reveal');
      }, i * 150);
    });
  },

  // 绑定中奖精灵到玩家
  _bindWonPokemon(pokemon) {
    // 重置保底计数
    this.resetPityCount();

    // 绑定到玩家
    if (window.SelectUI) {
      SelectUI.setPokemonOwner(pokemon.id, this._currentPlayerNum);
    }

    // 上传到云端
    const raw = localStorage.getItem('pokemon_ownership');
    let ownershipData = {};
    if (raw) { try { ownershipData = JSON.parse(raw); } catch {} }
    if (window.TeamSync && TeamSync.uploadOwnership) {
      TeamSync.uploadOwnership(ownershipData).then(result => {
        if (result && result.success) {
          console.log('[Lottery] 精灵归属已上传云端:', pokemon.name);
        } else {
          console.warn('[Lottery] 精灵归属云端同步失败');
        }
      });
    }

    // 播放获得音效
    if (window.AudioManager && AudioManager.playCry) {
      const spriteId = pokemon.spriteId;
      try { AudioManager.playCry(spriteId); } catch {}
    }
  },

  // 关闭抽奖页面
  _close() {
    const overlay = document.getElementById('lottery-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      setTimeout(() => {
        overlay.innerHTML = '';
        overlay.style.display = 'none';
      }, 300);
    }

    if (this._onComplete) {
      this._onComplete();
    }
  },
};

window.LotteryUI = LotteryUI;
