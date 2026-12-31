// === 四天王击败奖励页面 ===
// 击败每位四天王后跳出，随机奖励大恢复药 / 复活药剂 / Mega进化徽记 之一

var EliteRewardUI = {
  _overlay: null,
  _onComplete: null,

  // 奖励池（等概率三选一）
  REWARD_IDS: ['large_potion', 'revive_elixir', 'mega_emblem'],

  show(trainerName, playerNum, onComplete) {
    this._onComplete = onComplete || null;
    const player = playerNum || 1;
    const items = this.REWARD_IDS
      .map(id => window.ItemData ? window.ItemData.getItem(id) : null)
      .filter(Boolean);
    if (items.length === 0) {
      this._close();
      return;
    }

    // 随机决定奖励（直接发放，不依赖任何点击选择）
    const winIndex = Math.floor(Math.random() * items.length);
    const wonItem = items[winIndex];
    if (window.GameData) {
      window.GameData.addItem(player, wonItem.id, 1);
      console.log(`[EliteReward] 玩家${player}击败${trainerName}获得道具: ${wonItem.name} (${wonItem.id})`);
    }

    // 隐藏其他屏幕
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    ['between-screen', 'battle-scene', 'result-overlay'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });

    let overlay = document.getElementById('elite-reward-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'elite-reward-overlay';
      overlay.className = 'lottery-overlay';
      document.getElementById('app').appendChild(overlay);
    }
    overlay.innerHTML = '';
    overlay.style.display = 'flex';
    overlay.classList.add('active');
    this._overlay = overlay;

    overlay.innerHTML = `
      <div class="lottery-container">
        <div class="lottery-header">
          <h1 class="lottery-title">击败了 ${trainerName}！</h1>
          <p class="lottery-subtitle">四天王奖励 · 随机获得一件道具</p>
        </div>
        <div style="display:flex;justify-content:center;gap:16px;margin:24px 0;flex-wrap:wrap">
          ${items.map((item, i) => {
            const isWin = i === winIndex;
            return `
              <div style="width:120px;padding:16px 10px;border-radius:14px;text-align:center;
                background:${isWin ? 'linear-gradient(135deg,#fff8d6,#ffe082)' : 'rgba(255,255,255,0.08)'};
                border:3px solid ${isWin ? '#ffd700' : 'rgba(255,255,255,0.18)'};
                box-shadow:${isWin ? '0 0 24px rgba(255,215,0,0.6)' : 'none'};
                transform:${isWin ? 'scale(1.08)' : 'scale(0.94)'};
                opacity:${isWin ? '1' : '0.45'}">
                <div style="height:64px;display:flex;align-items:center;justify-content:center">
                  <img src="${item.icon}" style="max-width:60px;max-height:60px;object-fit:contain" onerror="this.style.display='none'">
                </div>
                <div style="margin-top:8px;font-size:14px;font-weight:bold;color:${isWin ? '#5a3a00' : '#ddd'}">${item.name}</div>
                ${isWin ? '<div style="margin-top:4px;font-size:12px;color:#c68600;font-weight:bold">✓ 已获得</div>' : ''}
              </div>
            `;
          }).join('')}
        </div>
        <div class="lottery-win-message" style="margin-bottom:18px">
          <h2>🎉 获得 ${wonItem.name}！</h2>
          <p class="win-item-desc">${wonItem.desc}</p>
        </div>
        <button class="lottery-continue-btn" id="elite-reward-continue-btn">继续 ▶</button>
      </div>
    `;

    document.getElementById('elite-reward-continue-btn').addEventListener('click', () => this._close());
  },

  _close() {
    const overlay = document.getElementById('elite-reward-overlay');
    if (overlay) {
      overlay.classList.remove('active');
      overlay.innerHTML = '';
      overlay.style.display = 'none';
    }
    this._overlay = null;
    const cb = this._onComplete;
    this._onComplete = null;
    if (cb) {
      requestAnimationFrame(() => requestAnimationFrame(() => cb()));
    }
  },
};

window.EliteRewardUI = EliteRewardUI;
