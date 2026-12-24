// === 道具抽奖系统 ===
// 普通训练师挑战胜利后，抽奖获得道具
// 参考馆主抽奖的球抽奖机制，将小精灵替换为道具图标

var ItemLotteryUI = {
  // 抽奖状态
  _overlay: null,
  _ballPrizes: [],
  _winningBallIndex: -1,
  _onComplete: null,
  _difficulty: null,
  _playerNum: 1,
  _trainerName: '',
  _phase: 'idle',

  // 显示道具抽奖页面
  show(difficulty, trainerName, playerNum, onComplete) {
    this._difficulty = difficulty;
    this._trainerName = trainerName || '训练师';
    this._playerNum = playerNum || 1;
    this._onComplete = onComplete;
    this._phase = 'intro';

    // 抽取道具（可能为null=未掉落）
    const drawResult = window.ItemData.drawItem(difficulty);
    this._drawResult = drawResult;

    // 隐藏其他屏幕
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const between = document.getElementById('between-screen');
    if (between) between.style.display = 'none';
    const battle = document.getElementById('battle-scene');
    if (battle) battle.style.display = 'none';
    const resultOverlay = document.getElementById('result-overlay');
    if (resultOverlay) resultOverlay.style.display = 'none';

    // 创建/获取 overlay
    let overlay = document.getElementById('item-lottery-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'item-lottery-overlay';
      overlay.className = 'lottery-overlay';
      document.getElementById('app').appendChild(overlay);
    }
    overlay.innerHTML = '';
    overlay.style.display = 'flex';
    overlay.classList.add('active');
    this._overlay = overlay;

    // 构建5个球的道具：中奖球放道具，其余球放随机道具（展示用）
    const allItems = window.ItemData.ITEM_LIST || Object.values(window.ItemData.ITEMS);
    const ballPrizes = [];
    
    if (drawResult) {
      const winIndex = Math.floor(Math.random() * 5);
      for (let i = 0; i < 5; i++) {
        if (i === winIndex) {
          ballPrizes.push(drawResult);
        } else {
          // 其余球放随机道具（不一定是可掉落的）
          const randomItem = allItems[Math.floor(Math.random() * allItems.length)];
          ballPrizes.push(randomItem);
        }
      }
      this._winningBallIndex = winIndex;
    } else {
      // 未掉落，全部放随机道具
      for (let i = 0; i < 5; i++) {
        ballPrizes.push(allItems[Math.floor(Math.random() * allItems.length)]);
      }
      this._winningBallIndex = -1;
    }

    this._ballPrizes = ballPrizes;
    this._renderIntro(ballPrizes);
  },

  // 渲染展示阶段
  _renderIntro(ballPrizes) {
    const overlay = this._overlay;
    const difficultyLabels = { easy: '简单', normal: '普通', hard: '困难' };
    const diffLabel = difficultyLabels[this._difficulty] || this._difficulty;

    overlay.innerHTML = `
      <div class="lottery-container">
        <div class="lottery-header">
          <h1 class="lottery-title">击败了 ${this._trainerName}！</h1>
          <p class="lottery-subtitle">${diffLabel}训练师掉落道具，选一个精灵球试试运气吧</p>
        </div>
        <!-- 阶段1: 展示道具 + 装入精灵球 -->
        <div class="lottery-intro-stage" id="item-intro-stage">
          <div class="intro-pokemon-row">
            ${ballPrizes.map((item, i) => `
              <div class="intro-item-card" data-index="${i}">
                <div class="intro-item-icon" style="background-image: url('${item.icon}')"></div>
              </div>
            `).join('')}
          </div>
          <div class="intro-loading-text">点击任意处或等待自动进入抽奖</div>
        </div>
        <!-- 阶段2: 精灵球选择 -->
        <div class="lottery-balls-stage" id="item-balls-stage" style="display:none">
          <div class="lottery-balls">
            ${ballPrizes.map((item, i) => `
              <div class="lottery-ball-wrapper ball-pop-in" data-index="${i}" style="animation-delay: ${(i * 0.1).toFixed(1)}s">
                <div class="lottery-ball" onclick="window.ItemLotteryUI.selectBall(${i})">
                  <div class="ball-top"></div>
                  <div class="ball-bottom"></div>
                  <div class="ball-center"></div>
                  <div class="ball-button"></div>
                  ${this._winningBallIndex === i ? `<div class="ball-prize" style="background-image: url('${item.icon}')"></div>` : '<div class="ball-prize"></div>'}
                </div>
              </div>
            `).join('')}
          </div>
          <div class="lottery-message" id="item-message"></div>
          <div class="lottery-actions" id="item-actions"></div>
        </div>
      </div>
    `;

    // 延迟切换到球选择阶段
    this._introTimer = setTimeout(() => {
      this._enterBallsStage();
    }, 1500);

    // 点击跳过展示阶段
    overlay.addEventListener('click', (e) => {
      if (this._phase === 'intro') {
        e.stopPropagation();
        this._enterBallsStage();
      }
    }, { once: true });
  },

  // 进入精灵球选择阶段
  _enterBallsStage() {
    if (this._phase !== 'intro') return;
    if (this._introTimer) {
      clearTimeout(this._introTimer);
      this._introTimer = null;
    }
    const introStage = document.getElementById('item-intro-stage');
    const ballsStage = document.getElementById('item-balls-stage');
    if (introStage) introStage.style.display = 'none';
    if (ballsStage) ballsStage.style.display = 'block';
    this._phase = 'balls';
    console.log('[ItemLottery] 进入抽奖阶段');
  },

  // 选择一个球
  selectBall(index) {
    if (this._phase !== 'balls') return;

    // 禁止再选其他球
    this._phase = 'opening';
    const allBalls = this._overlay.querySelectorAll('.lottery-ball-wrapper');
    const clickedBall = allBalls[index];
    const ballPrizes = this._ballPrizes;
    const messageEl = document.getElementById('item-message');
    const actionsEl = document.getElementById('item-actions');

    // 判断是否中奖：drawItem 已决定是否掉落，选球只是揭晓方式
    // 如果有掉落（_drawResult 不为 null），无论选哪个球都中奖
    const isWin = !!this._drawResult;

    // 球抖动
    clickedBall.querySelector('.lottery-ball').classList.add('ball-shaking');
    setTimeout(() => {
      clickedBall.querySelector('.lottery-ball').classList.add('ball-opened');

      if (isWin) {
        // 中奖：展示道具图标 + 资料卡（用 drawResult 作为奖品，不依赖选了哪个球）
        const wonItem = this._drawResult;
        clickedBall.classList.add('ball-win');
        this._showWinFlash();
        this._showWinResult(clickedBall, wonItem, messageEl, actionsEl);
        this._grantWonItem(wonItem);
        setTimeout(() => this._revealOtherBalls(index), 1200);
      } else {
        // 未中奖
        messageEl.innerHTML = `
          <div class="lottery-lose-message">
            <h2>很遗憾，没有获得道具</h2>
            <p class="lose-subtitle">下次挑战再试试运气吧</p>
          </div>
        `;
        setTimeout(() => this._revealOtherBalls(index), 600);
        actionsEl.innerHTML = `<button class="lottery-continue-btn" id="item-lottery-continue-btn">继续 ▶</button>`;
        document.getElementById('item-lottery-continue-btn').addEventListener('click', () => {
          this._close();
        });
      }
    }, 600);
  },

  // 展示中奖结果
  _showWinResult(ballWrapper, item, messageEl, actionsEl) {
    messageEl.innerHTML = `
      <div class="lottery-win-message">
        <h2>🎉 获得 ${item.name}！</h2>
        <p class="win-item-desc">${item.desc}</p>
      </div>
    `;
    actionsEl.innerHTML = `<button class="lottery-continue-btn" id="item-lottery-continue-btn">继续 ▶</button>`;
    document.getElementById('item-lottery-continue-btn').addEventListener('click', () => {
      this._close();
    });
  },

  // 发放道具到玩家背包
  _grantWonItem(item) {
    if (window.GameData) {
      window.GameData.addItem(this._playerNum, item.id, 1);
      console.log(`[ItemLottery] 玩家${this._playerNum}获得道具: ${item.name} (${item.id})`);
    }
  },

  // 揭晓其他球
  _revealOtherBalls(excludeIndex) {
    const balls = this._overlay.querySelectorAll('.lottery-ball-wrapper');
    balls.forEach((wrapper, i) => {
      if (i === excludeIndex) return;
      setTimeout(() => {
        const ball = wrapper.querySelector('.lottery-ball');
        ball.classList.add('ball-opened');
      }, i * 150);
    });
  },

  // 闪光
  _showWinFlash() {
    const flash = document.createElement('div');
    flash.className = 'win-flash-overlay';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 1500);
  },

  // 关闭
  _close() {
    const overlay = document.getElementById('item-lottery-overlay');
    document.querySelectorAll('.win-flash-overlay').forEach(el => el.remove());
    if (overlay) {
      overlay.classList.remove('active');
      overlay.innerHTML = '';
      overlay.style.display = 'none';
    }
    this._phase = 'idle';
    const cb = this._onComplete;
    this._onComplete = null;
    if (cb) {
      // 延迟一帧确保 overlay 完全关闭后再继续后续流程
      requestAnimationFrame(() => {
        requestAnimationFrame(() => cb());
      });
    }
  },
};

window.ItemLotteryUI = ItemLotteryUI;
