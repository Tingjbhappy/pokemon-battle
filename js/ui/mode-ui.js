// === 模式选择界面 ===

const ModeUI = {
  currentMode: null,
  challengePlayer: null,
  // 编辑队伍后返回的目标：'mode'（回模式选择）或 'showcase'（回队伍展示）
  editReturnTarget: 'mode',

  init() {
    this.modeScreen = document.getElementById('mode-screen');
    this.selectScreen = document.getElementById('select-screen');
    this.cards = document.querySelectorAll('.mode-card');
    this.backBtn = document.getElementById('mode-back-btn');

    this.cards.forEach(card => {
      card.addEventListener('click', () => {
        const mode = card.dataset.mode;
        if (card.classList.contains('mode-card-locked')) {
          card.animate(
            [{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }],
            { duration: 300 }
          );
          return;
        }
        this.selectMode(mode);
      });
    });

    if (this.backBtn) {
      this.backBtn.addEventListener('click', () => this.backToMode());
    }
  },

  selectMode(mode) {
    this.currentMode = mode;

    if (mode === 'dex') {
      // 图鉴/队伍编辑：先选玩家→选队伍→编辑
      this.editReturnTarget = 'mode';
      this.challengePlayer = null;
      this.dexSelectedPlayer = null;
      this.dexSelectedSlot = null;
      this.showDexEntry();
      return;
    }

    if (mode === 'pvp' || mode === 'trainer' || mode === 'elite') {
      // 战斗模式：先选玩家
      this.showPlayerSelect(mode);
      return;
    }
  },

  // === 图鉴模式入口：选玩家 → 选队伍 ===
  showDexEntry() {
    this.modeScreen.classList.remove('active');

    const entryScreen = document.getElementById('dex-entry-screen');
    entryScreen.classList.add('active');

    // 步骤1显示，步骤2隐藏
    document.getElementById('dex-step-player').classList.remove('dex-step-hidden');
    document.getElementById('dex-step-team').classList.add('dex-step-hidden');

    // 返回按钮
    const backBtn = document.getElementById('dex-entry-back-btn');
    backBtn.onclick = () => {
      entryScreen.classList.remove('active');
      this.modeScreen.classList.add('active');
    };

    // 选玩家1
    document.getElementById('dex-select-player-1').onclick = () => {
      this.dexSelectedPlayer = 1;
      this.showDexTeamSelect(1);
    };

    // 选玩家2
    document.getElementById('dex-select-player-2').onclick = () => {
      this.dexSelectedPlayer = 2;
      this.showDexTeamSelect(2);
    };
  },

  // 图鉴模式：选队伍步骤
  async showDexTeamSelect(playerNum) {
    document.getElementById('dex-step-player').classList.add('dex-step-hidden');
    document.getElementById('dex-step-team').classList.remove('dex-step-hidden');

    // 更新副标题
    const subtitle = document.querySelector('#dex-step-team .entry-subtitle');
    if (subtitle) subtitle.textContent = `玩家${playerNum} — 选择要编辑的队伍`;

    // 返回选玩家
    const teamBackBtn = document.getElementById('dex-team-back-btn');
    if (teamBackBtn) {
      teamBackBtn.onclick = () => {
        document.getElementById('dex-step-team').classList.add('dex-step-hidden');
        document.getElementById('dex-step-player').classList.remove('dex-step-hidden');
      };
    }

    const entryScreen = document.getElementById('dex-entry-screen');

    // 尝试从云端拉取该玩家所有队伍数据，更新本地缓存
    if (window.TeamSync) {
      for (let slot = 0; slot < 3; slot++) {
        try {
          const result = await TeamSync.download(playerNum, slot);
          if (result.success && Array.isArray(result.ids)) {
            localStorage.setItem(SelectUI.getPresetKey(playerNum, slot), JSON.stringify(result.ids));
          }
        } catch {}
      }
    }

    // 为每个队伍卡片显示已有精灵预览
    for (let slot = 0; slot < 3; slot++) {
      const key = SelectUI.getPresetKey(playerNum, slot);
      const raw = localStorage.getItem(key);
      let ids = [];
      if (raw) {
        try { ids = JSON.parse(raw); } catch {}
      }

      const previewEl = document.getElementById(`dex-team-preview-${slot}`);
      if (previewEl) {
        if (ids.length > 0) {
          previewEl.innerHTML = ids.slice(0, 5).map(id => {
            const data = window.PokemonData.POKEMON_DATA.find(d => d.id === id);
            return data
              ? `<div class="dex-preview-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>`
              : '';
          }).join('') + (ids.length > 5 ? `<span class="dex-preview-more">+${ids.length - 5}</span>` : '');
        } else {
          previewEl.innerHTML = '<span class="dex-preview-empty">空队伍</span>';
        }
      }

      const cardEl = document.getElementById(`dex-select-team-${slot}`);
      if (cardEl) {
        cardEl.onclick = () => {
          this.dexSelectedSlot = slot;
          if (entryScreen) entryScreen.classList.remove('active');
          // 加载该队伍到编辑界面
          this.enterDexEdit(playerNum, slot);
        };
      }
    }
  },

  // 进入图鉴编辑界面
  enterDexEdit(playerNum, slot) {
    this.editReturnTarget = 'mode';
    this.challengePlayer = playerNum;
    this.dexSelectedSlot = slot;
    this.enterSelectScreen('dex');
  },

  // 显示玩家选择页面（战斗模式入口）
  showPlayerSelect(mode) {
    this.modeScreen.classList.remove('active');

    let entryScreen = document.getElementById('challenge-entry-screen');
    if (!entryScreen) {
      entryScreen = document.createElement('div');
      entryScreen.id = 'challenge-entry-screen';
      entryScreen.className = 'screen active challenge-entry';
      document.getElementById('app').insertBefore(entryScreen, this.selectScreen);
    }

    const modeLabels = {
      pvp: '玩家对战',
      trainer: '挑战普通训练家',
      elite: '挑战四天王',
    };
    const modeLabel = modeLabels[mode] || '挑战';

    entryScreen.style.display = 'flex';
    entryScreen.innerHTML = `
      <div class="challenge-entry-content">
        <button class="back-btn" id="entry-back-btn">← 返回模式选择</button>
        <h1 class="entry-title">${modeLabel}</h1>
        <p class="entry-subtitle">选择你的身份</p>
        <div class="player-select-cards">
          <div class="player-select-card" id="select-player-1">
            <div class="player-select-sprite" style="background-image: url('assets/trainers/trainer-male.png?v=2')"></div>
            <h2>玩家1 · 超</h2>
            <p>宠物小精灵训练师</p>
          </div>
          <div class="player-select-card" id="select-player-2">
            <div class="player-select-sprite" style="background-image: url('assets/trainers/trainer-female.png?v=2')"></div>
            <h2>玩家2 · 图南</h2>
            <p>宠物小精灵训练师</p>
          </div>
        </div>
      </div>
    `;

    document.getElementById('entry-back-btn').addEventListener('click', () => {
      entryScreen.classList.remove('active');
      entryScreen.style.display = 'none';
      this.modeScreen.classList.add('active');
    });

    document.getElementById('select-player-1').addEventListener('click', () => {
      entryScreen.classList.remove('active');
      entryScreen.style.display = 'none';
      this.onPlayerSelected(mode, 1);
    });

    document.getElementById('select-player-2').addEventListener('click', () => {
      entryScreen.classList.remove('active');
      entryScreen.style.display = 'none';
      this.onPlayerSelected(mode, 2);
    });
  },

  // 玩家选择后 — 弹出"是否修改队伍"对话框
  onPlayerSelected(mode, playerNum) {
    this.challengePlayer = playerNum;
    this.currentMode = mode;

    // 预生成NPC（挑战模式）
    if (mode !== 'pvp' && window.ChallengeUI) {
      ChallengeUI.preGenerateNPCs(mode);
    }

    // 检查是否有已存储队伍
    const hasTeam = this.checkHasPreset(playerNum);

    if (hasTeam) {
      // 有预设队伍 — 弹出"是否修改队伍"对话框
      this.showModifyTeamDialog(mode, playerNum);
    } else {
      // 没有预设队伍 — 直接进入选机界面编辑
      this.editReturnTarget = 'showcase';
      this.enterSelectScreen(mode);
    }
  },

  // PvP模式：选完一个玩家后检查另一个玩家是否有队伍
  checkPvPOpponentReady() {
    const playerNum = this.challengePlayer;
    const oppNum = playerNum === 1 ? 2 : 1;
    const hasOppTeam = this.checkHasPreset(oppNum);

    if (hasOppTeam) {
      // 对方也有队伍 → 直接进队伍展示
      this.enterTeamShowcase();
    } else {
      // 对方没有队伍 → 提示选择对方
      if (window.SelectUI) {
        SelectUI.showToast(`玩家${oppNum}还未选择队伍，请先为其选择`);
      }
      // 切换到对方选玩家
      this.showPlayerSelect(this.currentMode);
    }
  },

  // 显示"是否修改队伍"对话框
  showModifyTeamDialog(mode, playerNum) {
    let dialog = document.getElementById('preset-choice-dialog');
    if (dialog) dialog.remove();

    // 获取该玩家所有预设
    const presets = [];
    for (let slot = 0; slot < 3; slot++) {
      const key = SelectUI.getPresetKey(playerNum, slot);
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          const ids = JSON.parse(raw);
          if (Array.isArray(ids) && ids.length > 0) {
            presets.push({ slot, ids });
          }
        } catch {}
      }
    }

    const modeLabels = {
      pvp: '玩家对战',
      trainer: '挑战普通训练家',
      elite: '挑战四天王',
    };
    const modeLabel = modeLabels[mode] || '';

    dialog = document.createElement('div');
    dialog.id = 'preset-choice-dialog';
    dialog.className = 'preset-choice-dialog';
    dialog.innerHTML = `
      <div class="preset-choice-content">
        <h2>玩家${playerNum} · ${modeLabel}</h2>
        <p class="dialog-question">是否需要修改队伍？</p>
        <div class="preset-choice-options">
          <button class="preset-choice-no" id="preset-choice-no-btn">否，使用现有队伍</button>
          ${presets.map(p => `
            <button class="preset-choice-yes" data-slot="${p.slot}">
              <span>使用预设${p.slot + 1}并修改</span>
              <div class="preset-choice-preview">
                ${p.ids.slice(0, 5).map(id => {
                  const data = window.PokemonData.POKEMON_DATA.find(d => d.id === id);
                  return data ? `<div class="preset-preview-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>` : '';
                }).join('')}
              </div>
            </button>
          `).join('')}
          <button class="preset-choice-edit" id="preset-choice-edit-btn">重新编辑队伍</button>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);
    requestAnimationFrame(() => dialog.classList.add('show'));

    // "否" — 直接进入队伍展示页面
    document.getElementById('preset-choice-no-btn').addEventListener('click', () => {
      this.closePresetDialog();
      if (presets.length > 0) {
        this.usePresetAndShowTeam(playerNum, presets[0]);
      } else {
        // 无预设可选，进入编辑
        this.editReturnTarget = 'showcase';
        this.enterSelectScreen(mode);
      }
    });

    // "使用预设N并修改" — 加载预设后进入选机界面，编辑完返回队伍展示
    presets.forEach(p => {
      const btn = dialog.querySelector(`[data-slot="${p.slot}"]`);
      if (btn) {
        btn.addEventListener('click', async () => {
          await SelectUI.applyPreset(playerNum, p.slot, p.ids, false);
          this.closePresetDialog();
          this.editReturnTarget = 'showcase';
          this.enterSelectScreen(mode);
        });
      }
    });

    // "重新编辑队伍" — 进入选机界面，编辑完返回队伍展示
    document.getElementById('preset-choice-edit-btn').addEventListener('click', () => {
      this.closePresetDialog();
      this.editReturnTarget = 'showcase';
      this.enterSelectScreen(mode);
    });
  },

  closePresetDialog() {
    const dialog = document.getElementById('preset-choice-dialog');
    if (dialog) {
      dialog.classList.remove('show');
      setTimeout(() => dialog.remove(), 300);
    }
  },

  // 使用预设队伍并直接进入队伍展示页面
  async usePresetAndShowTeam(playerNum, preset) {
    await SelectUI.applyPreset(playerNum, preset.slot, preset.ids, false);

    const mode = this.currentMode;
    if (mode === 'pvp') {
      this.checkPvPOpponentReady();
    } else {
      this.enterTeamShowcase();
    }
  },

  // 进入队伍展示页面
  enterTeamShowcase() {
    if (window.TeamShowcaseUI) {
      TeamShowcaseUI.show();
    }
  },

  // 进入选机界面（通用）
  enterSelectScreen(mode) {
    this.modeScreen.classList.remove('active');
    this.selectScreen.classList.add('active');
    this.backBtn.style.display = 'inline-block';
    this.configureSelectScreen(mode);

    if (window.AudioManager && AudioManager.bgmEnabled) {
      AudioManager.startSelectBGM();
    }
  },

  // 根据模式配置选机界面
  configureSelectScreen(mode) {
    const p2SwitchBtn = document.getElementById('switch-to-p2');
    const startBtn = document.getElementById('start-battle-btn');
    const currentPlayerEl = document.getElementById('current-player');

    if (mode === 'dex') {
      // 图鉴/队伍编辑模式：加载选定玩家+队伍的已有数据
      const playerNum = this.challengePlayer || 1;
      const slot = this.dexSelectedSlot != null ? this.dexSelectedSlot : 0;
      if (p2SwitchBtn) p2SwitchBtn.style.display = 'none';
      if (currentPlayerEl) currentPlayerEl.textContent = `玩家${playerNum} · 队伍${slot + 1}`;
      if (startBtn) {
        startBtn.textContent = '完成编辑';
        startBtn.disabled = false;
      }
      SelectUI.hideNPCPreviewPanel();
      if (window.SelectUI) {
        SelectUI.currentSelectingPlayer = playerNum;
        // 从 localStorage 加载该队伍已有精灵
        const team = playerNum === 1 ? SelectUI.selectedP1 : SelectUI.selectedP2;
        team.length = 0;
        const key = SelectUI.getPresetKey(playerNum, slot);
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const ids = JSON.parse(raw);
            if (Array.isArray(ids)) {
              for (const id of ids) {
                const pokemon = window.PokemonData.createPokemon(id);
                if (pokemon) team.push(pokemon);
              }
            }
          } catch {}
        }
        SelectUI.updateSlots();
        SelectUI.renderGrid();
        SelectUI.backToList();
        startBtn.disabled = false;
      }
      return;
    }

    if (mode === 'trainer' || mode === 'elite') {
      // 挑战模式：隐藏玩家切换，显示NPC预览
      if (p2SwitchBtn) p2SwitchBtn.style.display = 'none';
      if (startBtn) startBtn.textContent = '确认队伍';
      const playerNum = this.challengePlayer || 1;
      if (currentPlayerEl) {
        currentPlayerEl.textContent = `玩家${playerNum} 编辑队伍`;
      }
    } else if (mode === 'pvp') {
      // PvP模式
      if (p2SwitchBtn) p2SwitchBtn.style.display = '';
      if (currentPlayerEl) currentPlayerEl.textContent = '正在选择: 玩家1';
      if (startBtn) startBtn.textContent = '确认队伍';
    }

    if (window.SelectUI) {
      const targetPlayer = (mode === 'trainer' || mode === 'elite')
        ? (this.challengePlayer || 1) : 1;
      SelectUI.currentSelectingPlayer = targetPlayer;
      SelectUI.updateSlots();
      SelectUI.switchToPlayer(targetPlayer);
      SelectUI.backToList();

      // 挑战模式：显示NPC预览面板
      if (mode === 'trainer' || mode === 'elite') {
        SelectUI.showNPCPreviewPanel();
        if (window.ChallengeUI && !ChallengeUI.previewNPCs) {
          ChallengeUI.preGenerateNPCs(mode);
        }
      } else {
        SelectUI.hideNPCPreviewPanel();
      }
    }
  },

  // 检查玩家是否有预设队伍
  checkHasPreset(playerNum) {
    if (!window.SelectUI) return false;
    for (let slot = 0; slot < 3; slot++) {
      const key = SelectUI.getPresetKey(playerNum, slot);
      if (localStorage.getItem(key)) return true;
    }
    return false;
  },

  backToMode() {
    this.selectScreen.classList.remove('active');
    const dexEntry = document.getElementById('dex-entry-screen');
    if (dexEntry) dexEntry.classList.remove('active');
    this.modeScreen.classList.add('active');
    this.backBtn.style.display = 'none';
    this.currentMode = null;
    this.challengePlayer = null;
    this.editReturnTarget = 'mode';
    this.dexSelectedPlayer = null;
    this.dexSelectedSlot = null;

    if (window.SelectUI) {
      SelectUI.hideNPCPreviewPanel();
    }

    const p2SwitchBtn = document.getElementById('switch-to-p2');
    const startBtn = document.getElementById('start-battle-btn');
    const currentPlayerEl = document.getElementById('current-player');
    if (p2SwitchBtn) p2SwitchBtn.style.display = '';
    if (startBtn) startBtn.textContent = '开始对战！';
    if (currentPlayerEl) currentPlayerEl.textContent = '正在选择: 玩家1';

    if (window.SelectUI) {
      SelectUI.selectedP1 = [];
      SelectUI.selectedP2 = [];
      SelectUI.currentSelectingPlayer = 1;
      SelectUI.updateSlots();
      SelectUI.switchToPlayer(1);
    }
  },

  getMode() {
    return this.currentMode;
  },

  getChallengePlayer() {
    return this.challengePlayer || 1;
  },
};

window.ModeUI = ModeUI;
