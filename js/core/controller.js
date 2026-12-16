// === 战斗控制器 ===
// 协调战斗引擎和动画播放器

// 兼容某些环境下 window.SelectUI 未同步到全局词法作用域的情况
if (window.SelectUI && typeof SelectUI === 'undefined') {
  var SelectUI = window.SelectUI;
}

var BattleController = {
  currentEvents: null,
  animator: null,
  
  init() {
    window.BattleUI.init();
    this.animator = window.Animator;
    this.animator.onComplete = () => this.onAnimationComplete();
    this.animator.onLog = (text) => this.appendLog(text);
    
    // 速度按钮
    document.querySelectorAll('.speed-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const speed = parseInt(e.target.dataset.speed);
        this.animator.setSpeed(speed);
        document.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
      });
    });
    
    // 跳过按钮
    document.getElementById('skip-btn').addEventListener('click', () => {
      this.animator.skip();
    });
  },
  
  startBattle(p1, p2, weather) {
    // 重置结算标记（防止上一轮的重复调用遗留）
    this._battleEnded = false;
    this._animCompleted = false;
    if (window.BattleUI) window.BattleUI._resultShown = false;
    // 按需预加载参战精灵的精灵表
    if (window.SpriteAnimator && window.SpriteAnimator.preloadSheets) {
      const ids = [];
      if (p1 && p1.spriteId) ids.push(p1.spriteId);
      if (p2 && p2.spriteId) ids.push(p2.spriteId);
      window.SpriteAnimator.preloadSheets(ids);
    }

    // 演算战斗
    const events = window.BattleEngine.simulateBattle(p1, p2, weather);
    this.currentEvents = events;
    
    // 播放动画
    this.animator.play(events);
  },
  
  onAnimationComplete() {
    // 找到battle_end事件
    const endEvent = this.currentEvents.find(e => e.type === 'battle_end');
    if (!endEvent) return;

    // 防重复：同一场战斗的动画完成回调只处理一次
    if (this._animCompleted) return;
    this._animCompleted = true;

    const winner = endEvent.winner;
    
    // 停止战斗BGM，播放胜利BGM
    if (window.AudioManager) {
      window.AudioManager.stopBGM();
      if (window.AudioManager.startVictoryBGM) {
        setTimeout(() => window.AudioManager.startVictoryBGM(), 500);
      }
    }
    
    // 停止战斗精灵的 idle 动画（胜者特写动画在 showResult 中单独启动）
    if (window.SpriteAnimator) {
      if (window.BattleUI.p1Sprite) window.SpriteAnimator.stopElementAnimation(window.BattleUI.p1Sprite);
      if (window.BattleUI.p2Sprite) window.SpriteAnimator.stopElementAnimation(window.BattleUI.p2Sprite);
    }
    
    // 显示结算画面（含胜者正面特写 + 手动继续按钮）
    window.BattleUI.showResult(winner);
    
    // 30秒后自动继续（手动点击按钮时清除计时器）
    this._resultTimer = setTimeout(() => {
      this.proceedAfterBattle(winner);
    }, 30000);
  },

  // 战斗结束后的流程分流
  proceedAfterBattle(winner) {
    clearTimeout(this._resultTimer);
    // 防重复调用：同一轮战斗结算只处理一次
    if (this._battleEnded) return;
    this._battleEnded = true;

    const gs = window.gameState;
    // 锦标赛模式
    if (gs && gs.isTournament && window.TournamentUI) {
      window.TournamentUI.onBattleEnd(winner);
      return;
    }
    // 挑战模式
    if (gs && gs.isChallengeMode && window.ChallengeUI) {
      window.ChallengeUI.onChallengeBattleEnd(winner);
      return;
    }
    // PvP模式
    if (window.SelectUI) {
      window.SelectUI.onBattleEnd(winner);
    }
  },
  
  appendLog(text) {
    const logEl = document.getElementById('battle-log-content');
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = text;
    logEl.appendChild(entry);
    logEl.scrollTop = logEl.scrollHeight;
  }
};

window.BattleController = BattleController;
