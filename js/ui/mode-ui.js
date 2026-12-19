
var ModeUI = {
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

    // 模式选择页面不播放音乐
  },

  selectMode(mode) {
    this.currentMode = mode;

    if (mode === 'dex-hub') {
      // 小精灵图鉴一级菜单 → 展示二级菜单
      this.showDexHub();
      return;
    }

    if (mode === 'dex') {
      // 图鉴浏览：浏览精灵、查看详情、设置归属
      this.editReturnTarget = 'mode';
      this.challengePlayer = null;
      this.dexSelectedPlayer = null;
      this.dexSelectedSlot = null;
      this.showDexEntry();
      return;
    }

    if (mode === 'team-edit') {
      // 队伍编辑：选玩家→选队伍→编辑（只能选归属自己的精灵）
      this.editReturnTarget = 'mode';
      this.challengePlayer = null;
      this.dexSelectedPlayer = null;
      this.dexSelectedSlot = null;
      this.showTeamEditEntry();
      return;
    }

    if (mode === 'pvp') {
      // 玩家对战：同屏展示双方队伍，点击进入战斗或编辑
      this.showPvpTeamOverview();
      return;
    }

    if (mode === 'trainer' || mode === 'elite') {
      // 挑战模式：先选玩家
      if (mode === 'elite') {
        this.showEliteSubmenu();
      } else {
        this.showPlayerSelect(mode);
      }
      return;
    }
  },

  // === 小精灵图鉴二级菜单 ===
  showDexHub() {
    document.querySelectorAll('.screen').forEach(s => {
      s.classList.remove('active');
      s.style.display = '';
    });
    this.modeScreen.classList.remove('active');

    const hubScreen = document.getElementById('dex-hub-screen');
    hubScreen.classList.add('active');

    // 返回模式选择
    const backBtn = document.getElementById('dex-hub-back-btn');
    if (backBtn) {
      backBtn.onclick = () => {
        hubScreen.classList.remove('active');
        this.modeScreen.classList.add('active');
      };
    }

    // 图鉴浏览
    const browseCard = document.getElementById('dex-hub-browse');
    if (browseCard) {
      browseCard.onclick = () => {
        hubScreen.classList.remove('active');
        this.editReturnTarget = 'mode';
        this.challengePlayer = null;
        this.dexSelectedPlayer = null;
        this.dexSelectedSlot = null;
        this.showDexEntry();
      };
    }

    // 队伍编辑
    const teamCard = document.getElementById('dex-hub-team');
    if (teamCard) {
      teamCard.onclick = () => {
        hubScreen.classList.remove('active');
        this.editReturnTarget = 'mode';
        this.challengePlayer = null;
        this.dexSelectedPlayer = null;
        this.dexSelectedSlot = null;
        this.showTeamEditEntry();
      };
    }

    // 道具背包
    const itemsCard = document.getElementById('dex-hub-items');
    if (itemsCard) {
      itemsCard.onclick = () => {
        this.showItemsBag();
      };
    }
  },

  // === 道具背包页面 ===
  showItemsBag() {
    document.querySelectorAll('.screen').forEach(s => {
      s.classList.remove('active');
      s.style.display = '';
    });

    let screen = document.getElementById('items-bag-screen');
    if (screen) screen.remove();

    screen = document.createElement('div');
    screen.id = 'items-bag-screen';
    screen.className = 'screen active';
    screen.innerHTML = `
      <div class="dex-entry-content">
        <h1 class="entry-title">🎒 道具背包</h1>
        <button class="back-btn" id="items-bag-back-btn" style="margin-bottom:16px">← 返回</button>
        <div id="items-bag-list"></div>
      </div>
    `;
    document.getElementById('app').appendChild(screen);

    document.getElementById('items-bag-back-btn').onclick = () => {
      screen.remove();
      this.showDexHub();
    };

    this._renderItemsBag();
  },

  _renderItemsBag() {
    const container = document.getElementById('items-bag-list');
    if (!container) return;
    if (window.ItemData) window.ItemData.init();

    const players = [
      { num: 1, name: '玩家1 · 超' },
      { num: 2, name: '玩家2 · 图南' },
    ];

    container.innerHTML = players.map(p => {
      const items = window.GameData ? window.GameData.getItems(p.num) : {};
      const itemIds = Object.keys(items);
      const total = itemIds.reduce((sum, id) => sum + items[id], 0);

      const itemCards = itemIds.length > 0
        ? itemIds.map(id => {
            const item = window.ItemData ? window.ItemData.getItem(id) : null;
            if (!item) return '';
            return `
              <div style="display:flex;align-items:center;gap:12px;background:#f8f9ff;border:2px solid #e0e6f0;border-radius:12px;padding:12px 16px;">
                <img src="${item.icon}" style="width:40px;height:40px;object-fit:contain" onerror="this.style.display='none'">
                <div style="flex:1">
                  <div style="font-size:16px;font-weight:bold;color:#333">${item.name}</div>
                  <div style="font-size:12px;color:#888">${item.desc}</div>
                </div>
                <div style="font-size:20px;font-weight:bold;color:#4a90d9;min-width:40px;text-align:right">×${items[id]}</div>
              </div>
            `;
          }).join('')
        : '<div style="text-align:center;color:#aaa;padding:20px">暂无道具</div>';

      return `
        <div style="margin-bottom:24px">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
            <h2 style="font-size:20px;color:#333;margin:0">${p.name}</h2>
            <span style="font-size:14px;color:#888">共 ${total} 个道具</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">${itemCards}</div>
        </div>
      `;
    }).join('');
  },

  // === 精英训练家子菜单：选择道馆馆主或四天王 ===
  showEliteSubmenu() {
    this.modeScreen.classList.remove('active');

    let screen = document.getElementById('elite-submenu-screen');
    if (!screen) {
      screen = document.createElement('div');
      screen.id = 'elite-submenu-screen';
      screen.className = 'screen elite-submenu';
      document.getElementById('app').insertBefore(screen, this.selectScreen);
    }
    this.eliteSubmenuScreen = screen;

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');

    screen.innerHTML = `
      <div class="elite-submenu-container">
        <div class="elite-submenu-header">
          <button class="back-btn" id="elite-submenu-back">← 返回模式选择</button>
          <h1 class="elite-submenu-title">挑战精英训练家</h1>
        </div>
        <p class="elite-submenu-hint">选择挑战目标</p>
        <div class="elite-submenu-cards">
          <div class="elite-submenu-card" id="elite-choice-gym">
            <div class="elite-submenu-icon elite-icon-gym"></div>
            <div class="elite-submenu-card-body">
              <h2>道馆馆主</h2>
              <p>挑战8位道馆馆主，赢取徽章</p>
            </div>
          </div>
          <div class="elite-submenu-card" id="elite-choice-elitefour">
            <div class="elite-submenu-icon elite-icon-elitefour"></div>
            <div class="elite-submenu-card-body">
              <h2>四天王</h2>
              <p>闯关四天王，挑战冠军小茂</p>
            </div>
          </div>
          <div class="elite-submenu-card" id="elite-choice-tournament">
            <div class="elite-submenu-icon elite-icon-tournament"></div>
            <div class="elite-submenu-card-body">
              <h2>巅峰锦标赛</h2>
              <p>16人单淘汰赛，角逐巅峰冠军</p>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('elite-submenu-back').onclick = () => {
      screen.classList.remove('active');
      this.modeScreen.classList.add('active');
    };

    document.getElementById('elite-choice-gym').onclick = () => {
      this.eliteSubmenuMode = 'gym';
      this.showPlayerSelect('gym');
    };

    document.getElementById('elite-choice-elitefour').onclick = () => {
      this.eliteSubmenuMode = 'elitefour';
      // 检查是否已解锁（需全部道馆徽章）
      // 解锁检查在选玩家后进行
      this.showPlayerSelect('elitefour');
    };

    const tournamentCard = document.getElementById('elite-choice-tournament');
    if (tournamentCard) {
      // 检查是否拥有巅峰冠军凭证（两个玩家任一持有即可）
      const p1Has = window.GameData.getItemCount(1, 'champion_credential') > 0;
      const p2Has = window.GameData.getItemCount(2, 'champion_credential') > 0;
      if (!p1Has && !p2Has) {
        tournamentCard.classList.add('card-locked');
        tournamentCard.querySelector('.elite-submenu-card-body').insertAdjacentHTML('beforeend',
          '<div class="lock-hint" style="color:#f44;font-size:12px;margin-top:4px">🔒 拥有【宠物小精灵巅峰冠军凭证】道具</div>');
      } else {
        tournamentCard.onclick = () => {
          this.eliteSubmenuMode = 'tournament';
          this.showPlayerSelect('tournament');
        };
      }
    }
  },

  // === 道馆馆主选择页面 ===
  showGymSelectScreen(playerNum) {
    const badges = window.GameData.getBadges(playerNum);
    const gymLeaders = window.GameData.GYM_LEADERS;

    let screen = document.getElementById('gym-select-screen');
    if (!screen) {
      screen = document.createElement('div');
      screen.id = 'gym-select-screen';
      screen.className = 'screen gym-select';
      document.getElementById('app').insertBefore(screen, this.selectScreen);
    }

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');

    const trainerImg = playerNum === 1
      ? 'assets/trainers/trainer-male.png?v=2'
      : 'assets/trainers/trainer-female.png?v=2';
    const trainerName = playerNum === 1 ? '超' : '图南';

    screen.innerHTML = `
      <div class="gym-select-container">
        <div class="gym-select-header">
          <button class="back-btn" id="gym-select-back">← 返回</button>
          <h1 class="gym-select-title">挑战道馆馆主</h1>
          <div class="gym-select-player">
            <div class="gym-player-sprite" style="background-image: url('${trainerImg}')"></div>
            <span>玩家${playerNum} · ${trainerName}</span>
          </div>
        </div>
        <div class="gym-leader-grid">
          ${gymLeaders.map((leader, i) => {
            const hasBadge = badges.includes(leader.badge);
            const portrait = window.GameData.getNpcSprite(leader.sprite);
            const teamIds = window.GameData.GYM_LEADER_TEAMS[leader.sprite] || [];
            const teamPreview = teamIds.slice(0, 5).map(id => {
              const data = window.PokemonData.POKEMON_DATA.find(d => d.id === id);
              return data ? `<div class="gym-leader-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>` : '';
            }).join('');
            return `
              <div class="gym-leader-card ${hasBadge ? 'defeated' : ''}" data-gym-index="${i}">
                <div class="gym-leader-portrait" style="background-image: url('${portrait}')"></div>
                <div class="gym-leader-info">
                  <h3>${leader.name}</h3>
                  <span class="gym-leader-type">${leader.typePref || '一般'}属性</span>
                  <div class="gym-leader-team-preview">${teamPreview}</div>
                  ${hasBadge
                    ? `<div class="gym-badge-obtained"><img src="assets/badges/${leader.badge}.png" alt="${leader.badge}"><span>已获得徽章</span></div>`
                    : `<div class="gym-badge-locked"><div class="badge-placeholder">?</div><span>未获得</span></div>`
                  }
                </div>
                <button class="gym-challenge-btn" data-gym-index="${i}">
                  ${hasBadge ? '再次挑战' : '挑战'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    document.getElementById('gym-select-back').onclick = () => {
      screen.classList.remove('active');
      this.showPlayerSelect('gym');
    };

    screen.querySelectorAll('.gym-challenge-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const idx = parseInt(btn.dataset.gymIndex);
        const leader = gymLeaders[idx];
        this.startGymChallenge(playerNum, leader);
      };
    });

    screen.querySelectorAll('.gym-leader-card').forEach(card => {
      card.onclick = () => {
        const idx = parseInt(card.dataset.gymIndex);
        const leader = gymLeaders[idx];
        this.startGymChallenge(playerNum, leader);
      };
    });
  },

  // 开始道馆挑战
  startGymChallenge(playerNum, gymLeader) {
    try {
    // 保存馆主信息到临时变量，等玩家选完队伍后再生成馆主队伍
    this.pendingGymLeader = gymLeader;
    this.challengePlayer = playerNum;

    // 始终弹出"选择队伍"对话框（无论是否有预设队伍）
    this.showModifyTeamDialog('gym', playerNum);
    } catch (err) {
      alert('道馆挑战启动错误: ' + err.message + '\n' + err.stack);
    }
  },

  // === 四天王选择页面 ===
  showEliteFourSelectScreen(playerNum) {
    // 检查是否已解锁
    if (!window.GameData.hasAllGymBadges(playerNum)) {
      const obtained = window.GameData.getBadges(playerNum).length;
      if (window.SelectUI) {
        window.SelectUI.showToast(`需要获得全部8个道馆徽章才能挑战四天王（当前${obtained}/8）`);
      }
      this.showPlayerSelect('elitefour');
      return;
    }

    const progress = window.GameData.getChallengeProgress(playerNum);
    const eliteFour = window.GameData.ELITE_FOUR;
    const rival = window.GameData.RIVAL;
    const allEliteDefeated = window.GameData.isAllEliteFourDefeated(playerNum);
    const rivalDefeated = progress.rivalDefeated;

    let screen = document.getElementById('elite-four-select-screen');
    if (!screen) {
      screen = document.createElement('div');
      screen.id = 'elite-four-select-screen';
      screen.className = 'screen elite-four-select';
      document.getElementById('app').insertBefore(screen, this.selectScreen);
    }

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');

    const trainerImg = playerNum === 1
      ? 'assets/trainers/trainer-male.png?v=2'
      : 'assets/trainers/trainer-female.png?v=2';
    const trainerName = playerNum === 1 ? '超' : '图南';

    const renderCard = (sprite, name, typePref, defeated, teamIds, isRival) => {
      const portrait = window.GameData.getNpcSprite(sprite);
      const teamPreview = teamIds.slice(0, 5).map(id => {
        const data = window.PokemonData.POKEMON_DATA.find(d => d.id === id);
        return data ? `<div class="gym-leader-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>` : '';
      }).join('');
      const locked = isRival && !allEliteDefeated;
      return `
        <div class="gym-leader-card ${defeated ? 'defeated' : ''} ${locked ? 'card-locked' : ''}" >
          <div class="gym-leader-portrait" style="background-image: url('${portrait}')"></div>
          <div class="gym-leader-info">
            <h3>${name}${isRival ? ' <span class="rival-tag">最终BOSS</span>' : ''}</h3>
            <span class="gym-leader-type">${typePref || '一般'}属性</span>
            <div class="gym-leader-team-preview">${teamPreview}</div>
            ${defeated
              ? `<div class="gym-badge-obtained"><span>✓ 已击败</span></div>`
              : locked
                ? `<div class="gym-badge-locked"><div class="badge-placeholder">🔒</div><span>需先击败四天王</span></div>`
                : `<div class="gym-badge-locked"><div class="badge-placeholder">?</div><span>未挑战</span></div>`
            }
          </div>
          <button class="gym-challenge-btn" data-name="${name}" data-sprite="${sprite}" data-is-rival="${isRival}" ${locked ? 'disabled' : ''}>
            ${defeated ? '再次挑战' : locked ? '🔒 锁定' : '挑战'}
          </button>
        </div>
      `;
    };

    const rivalTeamIds = window.GameData.RIVAL_TEAM;

    screen.innerHTML = `
      <div class="gym-select-container">
        <div class="gym-select-header">
          <button class="back-btn" id="elite-four-back">← 返回</button>
          <h1 class="gym-select-title">挑战四天王</h1>
          <div class="gym-select-player">
            <div class="gym-player-sprite" style="background-image: url('${trainerImg}')"></div>
            <span>玩家${playerNum} · ${trainerName}</span>
          </div>
        </div>
        <div class="gym-leader-grid">
          ${eliteFour.map(e => {
            const teamIds = window.GameData.ELITE_FOUR_TEAMS[e.sprite] || [];
            const defeated = progress.elite4Defeated.includes(e.name);
            return renderCard(e.sprite, e.name, e.typePref, defeated, teamIds, false);
          }).join('')}
          ${renderCard(rival.sprite, rival.name, rival.typePref, rivalDefeated, rivalTeamIds, true)}
        </div>
      </div>
    `;

    document.getElementById('elite-four-back').onclick = () => {
      screen.classList.remove('active');
      this.showPlayerSelect('elitefour');
    };

    screen.querySelectorAll('.gym-challenge-btn:not([disabled])').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const name = btn.dataset.name;
        const sprite = btn.dataset.sprite;
        const isRival = btn.dataset.isRival === 'true';
        this.startEliteFourChallenge(playerNum, name, sprite, isRival);
      };
    });
  },

  // 开始四天王/小茂挑战
  startEliteFourChallenge(playerNum, name, sprite, isRival) {
    // 保存挑战目标信息到临时变量
    this.pendingEliteFour = { name, sprite, isRival };
    this.challengePlayer = playerNum;
    this.currentMode = 'elitefour';

    // 始终弹出"选择队伍"对话框（无论是否有预设队伍）
    this.showModifyTeamDialog('elitefour', playerNum);
  },
  async showPvpTeamOverview() {
    this.modeScreen.classList.remove('active');
    this._pvpReady = { p1: false, p2: false };

    let screen = document.getElementById('pvp-overview-screen');
    if (!screen) {
      screen = document.createElement('div');
      screen.id = 'pvp-overview-screen';
      screen.className = 'screen pvp-overview';
      document.getElementById('app').insertBefore(screen, document.getElementById('select-screen'));
    }
    this.pvpOverviewScreen = screen;

    // 从云端拉取双方所有队伍数据
    await this.syncAllPvpTeams();

    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');

    this.renderPvpOverview();
  },

  // 同步双方所有队伍到 localStorage
  async syncAllPvpTeams() {
    if (!window.TeamSync) return;
    for (let player = 1; player <= 2; player++) {
      for (let slot = 0; slot < 3; slot++) {
        try {
          const result = await window.TeamSync.download(player, slot);
          if (result.success && Array.isArray(result.ids)) {
            localStorage.setItem(window.SelectUI.getPresetKey(player, slot), JSON.stringify(result.ids));
          }
        } catch {}
      }
    }
  },

  // 渲染PvP概览页
  renderPvpOverview() {
    const screen = this.pvpOverviewScreen;
    if (!screen) return;

    const renderSide = (playerNum) => {
      const trainerImg = playerNum === 1
        ? 'assets/trainers/trainer-male.png?v=2'
        : 'assets/trainers/trainer-female.png?v=2';
      const trainerName = playerNum === 1 ? '超' : '图南';
      const readyKey = playerNum === 1 ? 'p1' : 'p2';
      const isReady = this._pvpReady[readyKey];

      let teamsHtml = '';
      for (let slot = 0; slot < 3; slot++) {
        const key = window.SelectUI.getPresetKey(playerNum, slot);
        const raw = localStorage.getItem(key);
        let ids = [];
        if (raw) { try { ids = JSON.parse(raw); } catch {} }

        const spritesHtml = ids.length > 0
          ? ids.slice(0, 5).map(id => {
              const data = window.PokemonData.POKEMON_DATA.find(d => d.id === id);
              return data
                ? `<div class="pvp-team-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>`
                : '';
            }).join('') + (ids.length > 5 ? `<span class="pvp-team-more">+${ids.length - 5}</span>` : '')
          : '<span class="pvp-team-empty">空队伍</span>';

        teamsHtml += `
          <div class="pvp-team-card ${ids.length === 0 ? 'empty' : ''}" data-player="${playerNum}" data-slot="${slot}">
            <div class="pvp-team-icon">${slot + 1}</div>
            <div class="pvp-team-label">队伍${slot + 1}</div>
            <div class="pvp-team-preview">${spritesHtml}</div>
          </div>
        `;
      }

      return `
        <div class="pvp-side pvp-side-${playerNum}">
          <div class="pvp-trainer">
            <div class="pvp-trainer-sprite" style="background-image: url('${trainerImg}')"></div>
            <h2>玩家${playerNum} · ${trainerName}</h2>
            <div class="pvp-ready-badge ${isReady ? 'ready' : ''}">${isReady ? '✓ 已准备战斗' : '未准备'}</div>
          </div>
          <div class="pvp-teams">${teamsHtml}</div>
        </div>
      `;
    };

    const bothReady = this._pvpReady.p1 && this._pvpReady.p2;

    screen.innerHTML = `
      <div class="pvp-overview-container">
        <div class="pvp-overview-header">
          <button class="back-btn" id="pvp-overview-back">← 返回模式选择</button>
          <h1 class="pvp-overview-title">玩家对战</h1>
        </div>
        <p class="pvp-overview-hint">点击队伍选择「进入战斗」或「编辑队伍」</p>
        <div class="pvp-overview-main">
          ${renderSide(1)}
          <div class="pvp-vs">VS</div>
          ${renderSide(2)}
        </div>
        <div class="pvp-overview-actions">
          <button class="pvp-start-btn" id="pvp-start-btn" ${!bothReady ? 'disabled' : ''}>
            ${bothReady ? '开始对战 ▶' : '等待双方准备…'}
          </button>
        </div>
      </div>
    `;

    // 返回按钮
    document.getElementById('pvp-overview-back').onclick = () => {
      screen.classList.remove('active');
      this.backToMode();
    };

    // 队伍卡片点击
    screen.querySelectorAll('.pvp-team-card').forEach(card => {
      card.onclick = () => {
        const playerNum = parseInt(card.dataset.player);
        const slot = parseInt(card.dataset.slot);
        this.showPvpTeamActionDialog(playerNum, slot);
      };
    });

    // 开始对战按钮
    const startBtn = document.getElementById('pvp-start-btn');
    if (startBtn && bothReady) {
      startBtn.onclick = () => this.startPvpBattleFromOverview();
    }
  },

  // 点击队伍后弹出：进入战斗 / 进入编辑
  showPvpTeamActionDialog(playerNum, slot) {
    const key = window.SelectUI.getPresetKey(playerNum, slot);
    const raw = localStorage.getItem(key);
    let ids = [];
    if (raw) { try { ids = JSON.parse(raw); } catch {} }

    let dialog = document.getElementById('pvp-action-dialog');
    if (dialog) dialog.remove();

    dialog = document.createElement('div');
    dialog.id = 'pvp-action-dialog';
    dialog.className = 'preset-choice-dialog';
    dialog.innerHTML = `
      <div class="preset-choice-content">
        <h2>玩家${playerNum} · 队伍${slot + 1}</h2>
        ${ids.length > 0 ? `<div class="pvp-dialog-preview">${
          ids.slice(0, 5).map(id => {
            const data = window.PokemonData.POKEMON_DATA.find(d => d.id === id);
            return data ? `<div class="dex-preview-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>` : '';
          }).join('')
        }</div>` : '<p class="pvp-dialog-empty">该队伍尚无精灵，请先编辑</p>'}
        <div class="preset-choice-options">
          ${ids.length > 0 ? `<button class="preset-choice-no" id="pvp-action-battle">准备</button>` : ''}
          <button class="preset-choice-no" id="pvp-action-edit">进入编辑</button>
          <button class="preset-choice-no" id="pvp-action-cancel" style="opacity:0.6">取消</button>
        </div>
      </div>
    `;
    document.body.appendChild(dialog);
    requestAnimationFrame(() => dialog.classList.add('show'));

    const close = () => {
      dialog.classList.remove('show');
      setTimeout(() => dialog.remove(), 300);
    };

    document.getElementById('pvp-action-cancel').onclick = close;

    const battleBtn = document.getElementById('pvp-action-battle');
    if (battleBtn) {
      battleBtn.onclick = () => {
        close();
        this.pvpPlayerReady(playerNum, slot);
      };
    }

    document.getElementById('pvp-action-edit').onclick = () => {
      close();
      this.enterPvpEdit(playerNum, slot);
    };
  },

  // 玩家选择进入战斗
  pvpPlayerReady(playerNum, slot) {
    this._pvpReady = this._pvpReady || { p1: false, p2: false };
    this._pvpReadyPlayerSlot = this._pvpReadyPlayerSlot || {};
    this._pvpReadyPlayerSlot[playerNum] = slot;

    const readyKey = playerNum === 1 ? 'p1' : 'p2';
    this._pvpReady[readyKey] = true;

    if (window.SelectUI) {
      window.SelectUI.showToast(`玩家${playerNum} 已准备战斗（队伍${slot + 1}）`);
    }

    this.renderPvpOverview();
  },

  // 双方都准备后开始战斗
  startPvpBattleFromOverview() {
    const p1Slot = this._pvpReadyPlayerSlot[1];
    const p2Slot = this._pvpReadyPlayerSlot[2];

    // 加载双方队伍到 selectedP1/P2
    window.SelectUI.selectedP1 = this.loadTeamFromStorage(1, p1Slot);
    window.SelectUI.selectedP2 = this.loadTeamFromStorage(2, p2Slot);

    if (window.SelectUI.selectedP1.length === 0 || window.SelectUI.selectedP2.length === 0) {
      if (window.SelectUI) window.SelectUI.showToast('队伍为空，无法开始战斗');
      return;
    }

    // 关闭概览页
    this.pvpOverviewScreen.classList.remove('active');

    // 构建 gameState，进入出战小精灵选择环节
    const p1Team = window.SelectUI.selectedP1;
    const p2Team = window.SelectUI.selectedP2;
    window.gameState = {
      p1Team: p1Team.map(p => ({ ...p })),
      p2Team: p2Team.map(p => ({ ...p })),
      p1Alive: p1Team.map(p => window.SelectUI.deepClonePokemon(p)),
      p2Alive: p2Team.map(p => window.SelectUI.deepClonePokemon(p)),
      activeP1: null,
      activeP2: null,
      p1Name: '玩家1',
      p2Name: '玩家2',
      p1Gender: 'male',
      p2Gender: 'female',
      battleCount: 0,
      weather: null,
    };

    // 进入场间选派界面 — 双方各选一只出战精灵
    const betweenScreen = document.getElementById('between-screen');
    if (betweenScreen) betweenScreen.style.display = 'flex';
    if (window.SelectUI) window.SelectUI.showBetweenScreen();
  },

  // 从 localStorage 加载队伍
  loadTeamFromStorage(playerNum, slot) {
    const key = window.SelectUI.getPresetKey(playerNum, slot);
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    try {
      const ids = JSON.parse(raw);
      if (!Array.isArray(ids)) return [];
      return ids.map(id => window.PokemonData.createPokemon(id)).filter(p => p);
    } catch { return []; }
  },

  // 进入PvP队伍编辑（编辑完返回概览页）
  enterPvpEdit(playerNum, slot) {
    this.editReturnTarget = 'pvp-overview';
    this.challengePlayer = playerNum;
    this.dexSelectedSlot = slot;
    this.enterSelectScreen('pvp');
  },

  // === 图鉴模式入口：选玩家 → 直接进入精灵列表浏览 ===
  showDexEntry() {
    document.querySelectorAll('.screen').forEach(s => {
      s.classList.remove('active');
      s.style.display = '';
    });
    this.modeScreen.classList.remove('active');

    const entryScreen = document.getElementById('dex-entry-screen');
    entryScreen.classList.add('active');

    // 返回二级菜单按钮
    entryScreen.querySelectorAll('.dex-entry-back-btn').forEach(btn => {
      btn.onclick = () => {
        entryScreen.classList.remove('active');
        this.showDexHub();
      };
    });

    // 选玩家1 → 直接进入精灵列表（图鉴浏览模式）
    document.getElementById('dex-select-player-1').onclick = () => {
      this.dexSelectedPlayer = 1;
      this.challengePlayer = 1;
      this.dexSelectedSlot = null;
      this.enterDexBrowse(1);
    };

    // 选玩家2
    document.getElementById('dex-select-player-2').onclick = () => {
      this.dexSelectedPlayer = 2;
      this.challengePlayer = 2;
      this.dexSelectedSlot = null;
      this.enterDexBrowse(2);
    };

    // 渲染玩家徽章
    this.renderDexBadges();
  },

  // 进入图鉴浏览（精灵列表，可查看详情和设置归属）
  enterDexBrowse(playerNum) {
    const entryScreen = document.getElementById('dex-entry-screen');
    if (entryScreen) entryScreen.classList.remove('active');
    this.editReturnTarget = 'dex-browse';
    this.enterSelectScreen('dex');
  },

  // === 队伍编辑入口：选玩家 → 选队伍 → 编辑 ===
  showTeamEditEntry() {
    document.querySelectorAll('.screen').forEach(s => {
      s.classList.remove('active');
      s.style.display = '';
    });
    this.modeScreen.classList.remove('active');

    const entryScreen = document.getElementById('team-edit-entry-screen');
    entryScreen.classList.add('active');

    // 步骤1显示，步骤2隐藏
    document.getElementById('team-edit-step-player').classList.remove('dex-step-hidden');
    document.getElementById('team-edit-step-team').classList.add('dex-step-hidden');

    // 返回二级菜单按钮
    entryScreen.querySelectorAll('.team-edit-back-btn').forEach(btn => {
      btn.onclick = () => {
        entryScreen.classList.remove('active');
        this.showDexHub();
      };
    });

    // 选玩家1
    document.getElementById('team-edit-select-player-1').onclick = () => {
      this.dexSelectedPlayer = 1;
      this.showTeamEditTeamSelect(1);
    };

    // 选玩家2
    document.getElementById('team-edit-select-player-2').onclick = () => {
      this.dexSelectedPlayer = 2;
      this.showTeamEditTeamSelect(2);
    };

    // 渲染徽章
    this.renderTeamEditBadges();
  },

  // 渲染队伍编辑页面的玩家徽章
  renderTeamEditBadges() {
    for (let playerNum = 1; playerNum <= 2; playerNum++) {
      const container = document.getElementById(`team-edit-badges-${playerNum}`);
      if (!container) continue;
      const badges = window.GameData.getBadges(playerNum);
      const allBadges = window.GameData.GYM_LEADERS.map(g => g.badge);
      const progress = window.GameData.getChallengeProgress(playerNum);
      let html = '<div class="badges-row">';
      for (const badgeName of allBadges) {
        const obtained = badges.includes(badgeName);
        if (obtained) {
          html += `<img class="badge-icon badge-obtained" src="assets/badges/${badgeName}.png" alt="${badgeName}">`;
        } else {
          html += `<div class="badge-icon badge-locked"></div>`;
        }
      }
      html += '</div>';
      const eliteProgress = window.GameData.isAllEliteFourDefeated(playerNum) ? '✓ 四天王全胜' : `${progress.elite4Defeated.length}/4 四天王`;
      const rivalProgress = progress.rivalDefeated ? '✓ 最强训练师' : '未通关';
      html += `<div class="challenge-progress-info"><span>${eliteProgress}</span> · <span>${rivalProgress}</span></div>`;
      container.innerHTML = html;
    }
  },

  // 队伍编辑：选队伍步骤
  showTeamEditTeamSelect(playerNum) {
    document.getElementById('team-edit-step-player').classList.add('dex-step-hidden');
    document.getElementById('team-edit-step-team').classList.remove('dex-step-hidden');

    const subtitle = document.querySelector('#team-edit-step-team .entry-subtitle');
    if (subtitle) subtitle.textContent = `玩家${playerNum} — 选择要编辑的队伍`;

    const teamBackBtn = document.getElementById('team-edit-team-back-btn');
    if (teamBackBtn) {
      teamBackBtn.onclick = () => {
        document.getElementById('team-edit-step-team').classList.add('dex-step-hidden');
        document.getElementById('team-edit-step-player').classList.remove('dex-step-hidden');
      };
    }

    const entryScreen = document.getElementById('team-edit-entry-screen');

    // 立即渲染本地缓存的队伍预览（不等待云端）
    for (let slot = 0; slot < 3; slot++) {
      this.renderTeamPreview(playerNum, slot);

      const cardEl = document.getElementById(`team-edit-select-team-${slot}`);
      if (cardEl) {
        cardEl.onclick = () => {
          this.dexSelectedSlot = slot;
          if (entryScreen) entryScreen.classList.remove('active');
          this.enterTeamEdit(playerNum, slot);
        };
      }
    }

    // 后台从云端拉取并刷新预览（非阻塞）
    if (window.TeamSync) {
      (async () => {
        let hasUpdate = false;
        for (let slot = 0; slot < 3; slot++) {
          try {
            const result = await window.TeamSync.download(playerNum, slot);
            if (result.success && Array.isArray(result.ids)) {
              const key = `pokemon_preset_p${playerNum}_s${slot}`;
              const localRaw = localStorage.getItem(key);
              const localIds = localRaw ? JSON.parse(localRaw) : [];
              // 只有数据发生变化才更新，避免覆盖本地最新数据
              if (JSON.stringify(localIds) !== JSON.stringify(result.ids)) {
                localStorage.setItem(key, JSON.stringify(result.ids));
                this.renderTeamPreview(playerNum, slot);
                hasUpdate = true;
              }
            }
          } catch {}
        }
        if (hasUpdate) {
          console.log('[SYNC] 玩家' + playerNum + ' 队伍预览已从云端刷新');
        }
      })();
    }

    // 检测可进化精灵
    this.showEvolutionBanner(playerNum);
  },

  // 渲染单个队伍卡片预览
  renderTeamPreview(playerNum, slot) {
    const key = `pokemon_preset_p${playerNum}_s${slot}`;
    const raw = localStorage.getItem(key);
    let ids = [];
    if (raw) { try { ids = JSON.parse(raw); } catch {} }

    const previewEl = document.getElementById(`team-edit-preview-${slot}`);
    if (!previewEl) return;

    if (ids.length === 0) {
      previewEl.innerHTML = '<span class="dex-preview-empty">空队伍</span>';
      return;
    }

    const MAX_PREVIEW = 6;
    previewEl.innerHTML = ids.slice(0, MAX_PREVIEW).map(id => {
      const data = window.PokemonData.POKEMON_DATA.find(d => d.id === id);
      return data
        ? `<div class="dex-preview-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>`
        : '';
    }).join('') + (ids.length > MAX_PREVIEW ? `<span class="dex-preview-more">+${ids.length - MAX_PREVIEW}</span>` : '');
  },

  // 进入队伍编辑
  enterTeamEdit(playerNum, slot) {
    this.editReturnTarget = 'mode';
    this.challengePlayer = playerNum;
    this.dexSelectedSlot = slot;
    this.enterSelectScreen('team-edit');
  },

  // 渲染图鉴页面的玩家徽章
  renderDexBadges() {
    for (let playerNum = 1; playerNum <= 2; playerNum++) {
      const container = document.getElementById(`dex-badges-${playerNum}`);
      if (!container) continue;

      const badges = window.GameData.getBadges(playerNum);
      const allBadges = window.GameData.GYM_LEADERS.map(g => g.badge);
      const progress = window.GameData.getChallengeProgress(playerNum);

      let html = '<div class="badges-row">';
      for (const badgeName of allBadges) {
        const obtained = badges.includes(badgeName);
        if (obtained) {
          html += `<img class="badge-icon badge-obtained" src="assets/badges/${badgeName}.png" alt="${badgeName}">`;
        } else {
          html += `<div class="badge-icon badge-locked"></div>`;
        }
      }
      html += '</div>';

      // 四天王/小茂进度
      const eliteProgress = window.GameData.isAllEliteFourDefeated(playerNum) ? '✓ 四天王全胜' : `${progress.elite4Defeated.length}/4 四天王`;
      const rivalProgress = progress.rivalDefeated ? '✓ 最强训练师' : '未通关';
      html += `<div class="challenge-progress-info"><span>${eliteProgress}</span> · <span>${rivalProgress}</span></div>`;

      container.innerHTML = html;
    }
  },

  // 图鉴模式：选队伍步骤
  showDexTeamSelect(playerNum) {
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

    // 立即渲染本地缓存的队伍预览（不等待云端）
    for (let slot = 0; slot < 3; slot++) {
      this.renderDexTeamPreview(playerNum, slot);

      const cardEl = document.getElementById(`dex-select-team-${slot}`);
      if (cardEl) {
        cardEl.onclick = () => {
          this.dexSelectedSlot = slot;
          if (entryScreen) entryScreen.classList.remove('active');
          // 进入队伍编辑界面（而非图鉴浏览）
          this.enterTeamEdit(playerNum, slot);
        };
      }
    }

    // 后台从云端拉取并刷新预览（非阻塞）
    if (window.TeamSync) {
      (async () => {
        let hasUpdate = false;
        for (let slot = 0; slot < 3; slot++) {
          try {
            const result = await window.TeamSync.download(playerNum, slot);
            if (result.success && Array.isArray(result.ids)) {
              const key = `pokemon_preset_p${playerNum}_s${slot}`;
              const localRaw = localStorage.getItem(key);
              const localIds = localRaw ? JSON.parse(localRaw) : [];
              // 只有数据发生变化才更新，避免覆盖本地最新数据
              if (JSON.stringify(localIds) !== JSON.stringify(result.ids)) {
                localStorage.setItem(key, JSON.stringify(result.ids));
                this.renderDexTeamPreview(playerNum, slot);
                hasUpdate = true;
              }
            }
          } catch {}
        }
        if (hasUpdate) {
          console.log('[SYNC] 玩家' + playerNum + ' 图鉴队伍预览已从云端刷新');
        }
      })();
    }

    // 检测可进化精灵并弹出banner
    this.showEvolutionBanner(playerNum);
  },

  // 渲染图鉴页面单个队伍卡片预览
  renderDexTeamPreview(playerNum, slot) {
    const key = `pokemon_preset_p${playerNum}_s${slot}`;
    const raw = localStorage.getItem(key);
    let ids = [];
    if (raw) { try { ids = JSON.parse(raw); } catch {} }

    const previewEl = document.getElementById(`dex-team-preview-${slot}`);
    if (!previewEl) return;

    if (ids.length === 0) {
      previewEl.innerHTML = '<span class="dex-preview-empty">空队伍</span>';
      return;
    }

    const MAX_PREVIEW = 6;
    previewEl.innerHTML = ids.slice(0, MAX_PREVIEW).map(id => {
      const data = window.PokemonData.POKEMON_DATA.find(d => d.id === id);
      return data
        ? `<div class="dex-preview-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>`
        : '';
    }).join('') + (ids.length > MAX_PREVIEW ? `<span class="dex-preview-more">+${ids.length - MAX_PREVIEW}</span>` : '');
  },

  // 显示进化提示banner
  showEvolutionBanner(playerNum) {
    // 移除旧的banner
    const oldBanner = document.getElementById('evolution-banner');
    if (oldBanner) oldBanner.remove();

    const evolvable = window.GameData ? window.GameData.getEvolvablePokemon(playerNum) : [];
    if (!evolvable || evolvable.length === 0) return;

    // 创建banner（优先插入队伍编辑页面，回退到图鉴页面）
    const entryScreen = document.getElementById('team-edit-entry-screen') || document.getElementById('dex-entry-screen');
    if (!entryScreen) return;

    const banner = document.createElement('div');
    banner.id = 'evolution-banner';
    banner.className = 'evolution-banner';

    const items = evolvable.map((evo, i) => {
      const oldData = window.PokemonData.POKEMON_DATA.find(d => d.id === evo.oldId);
      const newData = window.PokemonData.POKEMON_DATA.find(d => d.id === evo.newId);
      return `
        <div class="evo-banner-item" data-evo-index="${i}">
          <div class="evo-sprite evo-old" style="background-image: url('assets/sprites/front/${oldData ? oldData.spriteId : ''}.png')"></div>
          <span class="evo-arrow">→</span>
          <div class="evo-sprite evo-new" style="background-image: url('assets/sprites/front/${newData ? newData.spriteId : ''}.png')"></div>
          <span class="evo-name">${oldData ? oldData.name : '?'} → ${evo.newName}</span>
          <div class="evo-buttons">
            <button class="evo-confirm-btn" data-evo-index="${i}">是</button>
            <button class="evo-decline-btn" data-evo-index="${i}">否</button>
          </div>
        </div>
      `;
    }).join('');

    banner.innerHTML = `
      <div class="evo-banner-content">
        <h3>🔔 小精灵进化提示</h3>
        <p>以下小精灵已达到进化条件，是否进化？</p>
        ${items}
      </div>
    `;

    // 插入到队伍选择步骤之前
    const stepTeam = document.getElementById('team-edit-step-team') || document.getElementById('dex-step-team');
    if (stepTeam) {
      entryScreen.querySelector('.dex-entry-content').insertBefore(banner, stepTeam);
    } else {
      entryScreen.querySelector('.dex-entry-content').appendChild(banner);
    }

    // 绑定按钮事件
    banner.querySelectorAll('.evo-confirm-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const idx = parseInt(btn.dataset.evoIndex);
        const evo = evolvable[idx];
        const oldData = window.PokemonData.POKEMON_DATA.find(d => d.id === evo.oldId);
        const newData = window.PokemonData.POKEMON_DATA.find(d => d.id === evo.newId);
        const itemEl = btn.closest('.evo-banner-item');

        // 先隐藏banner，播放进化动画
        banner.style.display = 'none';

        window.EvolutionAnimation.play({
          oldSpriteId: oldData ? oldData.spriteId : '',
          newSpriteId: newData ? newData.spriteId : '',
          oldName: oldData ? oldData.name : '?',
          newName: evo.newName,
          onComplete: () => {
            // 动画结束后执行进化
            if (window.GameData.evolvePokemon(playerNum, evo.slot, evo.oldId, evo.newId)) {
              // 重新显示banner（更新内容）
              banner.style.display = '';
              itemEl.classList.add('evo-done');
              itemEl.innerHTML = `<span class="evo-success">✓ ${evo.newName} 进化成功！</span>`;
              // 刷新队伍预览
              this.showTeamEditTeamSelect(playerNum);
            }
          }
        });
      };
    });

    banner.querySelectorAll('.evo-decline-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const idx = parseInt(btn.dataset.evoIndex);
        const evo = evolvable[idx];
        // 记录拒绝进化
        window.GameData.declineEvolution(playerNum, evo.oldId);
        btn.closest('.evo-banner-item').classList.add('evo-declined');
        btn.closest('.evo-banner-item').innerHTML = `<span class="evo-skip">${evo.newName} 进化已跳过（下次获得经验时再次提示）</span>`;
      };
    });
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
    let entryScreen = document.getElementById('challenge-entry-screen');
    if (!entryScreen) {
      entryScreen = document.createElement('div');
      entryScreen.id = 'challenge-entry-screen';
      entryScreen.className = 'screen challenge-entry';
      document.getElementById('app').insertBefore(entryScreen, this.selectScreen);
    }

    const modeLabels = {
      pvp: '玩家对战',
      trainer: '挑战普通训练家',
      elite: '挑战精英训练家',
      gym: '挑战道馆馆主',
      elitefour: '挑战四天王',
    };
    const modeLabel = modeLabels[mode] || '挑战';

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

    // 切换显示：隐藏其他screen，显示当前入口页
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    entryScreen.classList.add('active');

    document.getElementById('entry-back-btn').addEventListener('click', () => {
      entryScreen.classList.remove('active');
      this.modeScreen.classList.add('active');
    });

    document.getElementById('select-player-1').addEventListener('click', () => {
      entryScreen.classList.remove('active');
      this.onPlayerSelected(mode, 1);
    });

    document.getElementById('select-player-2').addEventListener('click', () => {
      entryScreen.classList.remove('active');
      this.onPlayerSelected(mode, 2);
    });
  },

  // 玩家选择后 — 弹出"是否修改队伍"对话框
  onPlayerSelected(mode, playerNum) {
    this.challengePlayer = playerNum;
    this.currentMode = mode;

    // 道馆/四天王模式：直接进入选择页面
    if (mode === 'gym') {
      this.showGymSelectScreen(playerNum);
      return;
    }
    if (mode === 'elitefour') {
      this.showEliteFourSelectScreen(playerNum);
      return;
    }

    // 锦标赛模式：检查凭证后进入队伍选择
    if (mode === 'tournament') {
      if (window.TournamentUI && !window.TournamentUI.hasCredential(playerNum)) {
        if (window.SelectUI) {
          window.SelectUI.showToast('需要「巅峰冠军凭证」才能参加锦标赛（击败小茂后获得）');
        }
        this.showPlayerSelect('tournament');
        return;
      }
      // 进入队伍选择
      this.showModifyTeamDialog(mode, playerNum);
      return;
    }

    // 预生成NPC（仅普通训练家挑战模式）
    if (mode === 'trainer' && window.ChallengeUI) {
      window.ChallengeUI.preGenerateNPCs(mode);
    }

    // 始终弹出"选择队伍"对话框（无论是否有预设队伍）
    this.showModifyTeamDialog(mode, playerNum);
  },

  // PvP模式：选完一个玩家后检查另一个玩家是否有队伍
  async checkPvPOpponentReady() {
    const playerNum = this.challengePlayer;
    const oppNum = playerNum === 1 ? 2 : 1;
    const hasOppTeam = await this.checkHasPreset(oppNum);

    if (hasOppTeam) {
      // 对方也有队伍 → 直接进队伍展示
      this.enterTeamShowcase();
    } else {
      // 对方没有队伍 → 提示选择对方
      if (window.SelectUI) {
        window.SelectUI.showToast(`玩家${oppNum}还未选择队伍，请先为其选择`);
      }
      // 切换到对方选玩家
      this.showPlayerSelect(this.currentMode);
    }
  },

  // 显示"是否修改队伍"对话框
  async showModifyTeamDialog(mode, playerNum) {
    let dialog = document.getElementById('preset-choice-dialog');
    if (dialog) dialog.remove();

    // 先用本地数据渲染弹窗（确保立即响应）
    const renderDialog = () => {
      // 获取该玩家所有预设
      const presets = [];
      for (let slot = 0; slot < 3; slot++) {
        const key = window.SelectUI.getPresetKey(playerNum, slot);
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
        elite: '挑战精英训练家',
        gym: '挑战道馆馆主',
        elitefour: '挑战四天王',
      };
      const modeLabel = modeLabels[mode] || '';

      dialog = document.createElement('div');
      dialog.id = 'preset-choice-dialog';
      dialog.className = 'preset-choice-dialog';
      dialog.innerHTML = `
        <div class="preset-choice-content">
          <h2>玩家${playerNum} · ${modeLabel}</h2>
          <div class="preset-choice-options">
            ${presets.map(p => `
              <button class="preset-choice-use" data-slot="${p.slot}">
                <span>使用预设${p.slot + 1}出战</span>
                <div class="preset-choice-preview">
                  ${p.ids.slice(0, 6).map(id => {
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

      // "使用预设N出战" — 直接加载预设队伍进入队伍展示页，不进入编辑
      presets.forEach(p => {
        const btn = dialog.querySelector(`[data-slot="${p.slot}"]`);
        if (btn) {
          btn.addEventListener('click', async () => {
            try {
              console.log('[showModifyTeamDialog] 预设按钮点击, playerNum=', playerNum, 'slot=', p.slot);
              await window.SelectUI.applyPreset(playerNum, p.slot, p.ids, false);
              console.log('[showModifyTeamDialog] applyPreset 完成, selectedP1=', window.SelectUI.selectedP1?.length, 'selectedP2=', window.SelectUI.selectedP2?.length);
              this.closePresetDialog();
              this.challengePlayer = playerNum;
              this.dexSelectedSlot = p.slot;
              // 锦标赛模式：选完预设后直接启动锦标赛，跳过队伍展示页
              if (mode === 'tournament') {
                const team = playerNum === 1 ? window.SelectUI.selectedP1 : window.SelectUI.selectedP2;
                if (team && team.length > 0 && window.TournamentUI) {
                  window.TournamentUI.startTournament(playerNum, team);
                  return;
                }
              }
              // 直接进入队伍展示页面
              this.enterTeamShowcase();
              console.log('[showModifyTeamDialog] enterTeamShowcase 调用完毕');
            } catch (e) {
              console.error('[showModifyTeamDialog] 使用预设失败:', e);
              this.closePresetDialog();
              if (window.SelectUI) window.SelectUI.showToast('加载预设失败: ' + (e.message || e));
            }
          });
        }
      });

      // "重新编辑队伍" — 进入小精灵选择界面，编辑完返回队伍展示
      document.getElementById('preset-choice-edit-btn').addEventListener('click', () => {
        this.closePresetDialog();
        this.challengePlayer = playerNum;
        this.dexSelectedSlot = 0;  // 默认编辑队伍1
        this.editReturnTarget = 'showcase';
        this.enterSelectScreen(mode);
      });

      return presets;
    };

    // 1. 立即用本地数据渲染弹窗
    renderDialog();

    // 2. 后台从云端同步预设数据：仅在本地为空时用云端填充，不覆盖本地已有数据
    if (window.TeamSync) {
      let cloudUpdated = false;
      for (let slot = 0; slot < 3; slot++) {
        try {
          const key = window.SelectUI.getPresetKey(playerNum, slot);
          const localRaw = localStorage.getItem(key);
          const localHasData = localRaw && JSON.parse(localRaw).length > 0;
          // 本地已有数据时不从云端覆盖（本地编辑优先）
          if (localHasData) continue;
          const result = await window.TeamSync.download(playerNum, slot);
          if (result.success && Array.isArray(result.ids) && result.ids.length > 0) {
            localStorage.setItem(key, JSON.stringify(result.ids));
            cloudUpdated = true;
          }
        } catch {}
      }
      // 如果从云端获取了新数据，刷新弹窗内容
      if (cloudUpdated) {
        const existing = document.getElementById('preset-choice-dialog');
        if (existing) {
          existing.remove();
          renderDialog();
        }
      }
    }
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
    await window.SelectUI.applyPreset(playerNum, preset.slot, preset.ids, false);
    this.challengePlayer = playerNum;
    this.dexSelectedSlot = preset.slot;

    const mode = this.currentMode;
    if (mode === 'pvp') {
      this.checkPvPOpponentReady();
    } else {
      this.enterTeamShowcase();
    }
  },

  // 进入队伍展示页面
  enterTeamShowcase() {
    console.log('[ModeUI.enterTeamShowcase] called, window.TeamShowcaseUI=', !!window.TeamShowcaseUI);
    if (window.TeamShowcaseUI) {
      window.TeamShowcaseUI.show();
    } else {
      console.error('[ModeUI.enterTeamShowcase] TeamShowcaseUI 未定义！');
    }
  },

  // 进入小精灵选择界面（通用）
  enterSelectScreen(mode) {
    this.currentMode = mode;
    this.modeScreen.classList.remove('active');
    this.selectScreen.classList.add('active');
    this.backBtn.style.display = 'inline-block';
    this.configureSelectScreen(mode);
  },

  // 根据模式配置小精灵选择界面
  async configureSelectScreen(mode) {
    const p2SwitchBtn = document.getElementById('switch-to-p2');
    const startBtn = document.getElementById('start-battle-btn');
    const currentPlayerEl = document.getElementById('current-player');

    if (mode === 'dex') {
      // 图鉴浏览模式：浏览精灵、查看详情、设置归属，显示已绑定精灵列表
      const playerNum = this.challengePlayer || 1;
      if (p2SwitchBtn) p2SwitchBtn.style.display = '';
      if (currentPlayerEl) currentPlayerEl.textContent = `玩家${playerNum} · 图鉴浏览`;
      if (startBtn) {
        startBtn.textContent = '编辑完成';
        startBtn.disabled = false;
      }
      if (window.SelectUI) {
        window.SelectUI.hideNPCPreviewPanel();
        // 显示队伍面板（用于展示已绑定精灵列表）
        const teamPanel = document.getElementById('team-panel-active');
        if (teamPanel) teamPanel.style.display = '';
        window.SelectUI.selectedP1.length = 0;
        window.SelectUI.selectedP2.length = 0;
        window.SelectUI.switchToPlayer(playerNum);
        window.SelectUI.setDexBrowseMode(true);
        window.SelectUI.renderOwnedPokemonList();
      }
      return;
    }

    if (mode === 'team-edit') {
      // 队伍编辑模式：加载选定玩家+队伍的已有数据，只能编辑归属自己的精灵
      const playerNum = this.challengePlayer || 1;
      const slot = this.dexSelectedSlot != null ? this.dexSelectedSlot : 0;
      if (p2SwitchBtn) p2SwitchBtn.style.display = 'none';
      if (currentPlayerEl) currentPlayerEl.textContent = `玩家${playerNum} · 队伍${slot + 1}`;
      if (startBtn) {
        startBtn.textContent = '完成编辑';
        startBtn.disabled = false;
      }
      // 显示队伍面板
      const teamPanel = document.getElementById('team-panel-active');
      if (teamPanel) teamPanel.style.display = '';
      if (window.SelectUI) {
        window.SelectUI.hideNPCPreviewPanel();
        window.SelectUI.setDexBrowseMode(false);
        const team = playerNum === 1 ? window.SelectUI.selectedP1 : window.SelectUI.selectedP2;
        team.length = 0;
        const key = `pokemon_preset_p${playerNum}_s${slot}`;
        const raw = localStorage.getItem(key);
        console.log(`[TEAM-EDIT] 加载玩家${playerNum}队伍${slot + 1}, key=${key}, raw=${raw}`);
        if (raw) {
          try {
            const ids = JSON.parse(raw);
            if (Array.isArray(ids)) {
              for (const id of ids) {
                const pokemon = window.PokemonData.createPokemon(id);
                if (pokemon) team.push(pokemon);
              }
            }
          } catch (e) {
            console.warn('[TEAM-EDIT] 解析本地队伍失败:', e);
          }
        }
        // 本地无数据时，后台尝试从云端下载并刷新
        if (team.length === 0 && window.TeamSync) {
          (async () => {
            try {
              const result = await window.TeamSync.download(playerNum, slot);
              if (result.success && Array.isArray(result.ids) && result.ids.length > 0) {
                localStorage.setItem(key, JSON.stringify(result.ids));
                team.length = 0;
                for (const id of result.ids) {
                  const pokemon = window.PokemonData.createPokemon(id);
                  if (pokemon) team.push(pokemon);
                }
                window.SelectUI.updateSlots();
                console.log(`[TEAM-EDIT] 云端加载玩家${playerNum}队伍${slot + 1}成功:`, result.ids);
              }
            } catch (e) {
              console.warn(`[TEAM-EDIT] 云端加载玩家${playerNum}队伍${slot + 1}失败:`, e);
            }
          })();
        }
        window.SelectUI.switchToPlayer(playerNum);
      }
      // 兜底：确保「完成编辑」按钮始终可点（允许空队伍直接完成编辑退出）
      if (startBtn) {
        startBtn.disabled = false;
        setTimeout(() => { startBtn.disabled = false; }, 0);
      }
      return;
    }

    if (mode === 'trainer' || mode === 'elite' || mode === 'elitefour') {
      // 挑战模式：隐藏玩家切换，显示NPC预览
      if (p2SwitchBtn) p2SwitchBtn.style.display = 'none';
      if (startBtn) startBtn.textContent = '确认队伍';
      const playerNum = this.challengePlayer || 1;
      const slot = this.dexSelectedSlot != null ? this.dexSelectedSlot : 0;
      if (currentPlayerEl) {
        currentPlayerEl.textContent = `玩家${playerNum} 编辑队伍${slot + 1}`;
      }
      if (startBtn) startBtn.disabled = false;
      // 显示队伍面板
      const teamPanel = document.getElementById('team-panel-active');
      if (teamPanel) teamPanel.style.display = '';

      if (window.SelectUI) {
        window.SelectUI.setDexBrowseMode(false);
        // 后台从云端同步该预设队伍（不阻塞界面加载）
        if (window.TeamSync) {
          window.TeamSync.download(playerNum, slot).then(result => {
            if (result.success && Array.isArray(result.ids)) {
              localStorage.setItem(window.SelectUI.getPresetKey(playerNum, slot), JSON.stringify(result.ids));
            }
          }).catch(() => {});
        }
        // 加载用户在弹窗中选定的预设队伍
        const team = playerNum === 1 ? window.SelectUI.selectedP1 : window.SelectUI.selectedP2;
        team.length = 0;
        const key = window.SelectUI.getPresetKey(playerNum, slot);
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const ids = JSON.parse(raw);
            if (Array.isArray(ids) && ids.length > 0) {
              for (const id of ids) {
                const pokemon = window.PokemonData.createPokemon(id);
                if (pokemon) team.push(pokemon);
              }
            }
          } catch {}
        }
        // 切换到目标玩家，同步更新左侧训练师立绘/名称
        window.SelectUI.switchToPlayer(playerNum);
        // 显示NPC预览面板
        window.SelectUI.showNPCPreviewPanel();
        if (window.ChallengeUI && !window.ChallengeUI.previewNPCs) {
          window.ChallengeUI.preGenerateNPCs(mode);
        }
      }
      return;
    }

    if (mode === 'pvp') {
      // PvP模式：加载选定玩家+队伍的已有数据
      const playerNum = this.challengePlayer || 1;
      const slot = this.dexSelectedSlot != null ? this.dexSelectedSlot : 0;
      if (p2SwitchBtn) p2SwitchBtn.style.display = 'none';
      if (currentPlayerEl) currentPlayerEl.textContent = `玩家${playerNum} · 队伍${slot + 1}`;
      if (startBtn) startBtn.textContent = '完成编辑';
      // 显示队伍面板
      const teamPanel = document.getElementById('team-panel-active');
      if (teamPanel) teamPanel.style.display = '';

      if (window.SelectUI) {
        window.SelectUI.setDexBrowseMode(false);
        // 后台从云端同步该预设队伍（不阻塞界面加载）
        if (window.TeamSync) {
          window.TeamSync.download(playerNum, slot).then(result => {
            if (result.success && Array.isArray(result.ids)) {
              localStorage.setItem(window.SelectUI.getPresetKey(playerNum, slot), JSON.stringify(result.ids));
            }
          }).catch(() => {});
        }
        // 从 localStorage 加载该队伍已有精灵
        const team = playerNum === 1 ? window.SelectUI.selectedP1 : window.SelectUI.selectedP2;
        team.length = 0;
        const key = window.SelectUI.getPresetKey(playerNum, slot);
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
        // 切换到目标玩家，同步更新左侧训练师立绘/名称
        window.SelectUI.switchToPlayer(playerNum);
      }
      return;
    }

    // 默认兜底（不应执行到这里，所有模式都已return）
    if (window.SelectUI) {
      window.SelectUI.switchToPlayer(1);
      window.SelectUI.hideNPCPreviewPanel();
    }
  },

  // 检查玩家是否有预设队伍（含云端检查）
  async checkHasPreset(playerNum) {
    if (!window.SelectUI) return false;
    // 先用本地数据快速检查
    const localHasPreset = (() => {
      for (let slot = 0; slot < 3; slot++) {
        const key = window.SelectUI.getPresetKey(playerNum, slot);
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const ids = JSON.parse(raw);
            if (Array.isArray(ids) && ids.length > 0) return true;
          } catch {}
        }
      }
      return false;
    })();

    // 如果本地有预设，直接返回 true（无需等云端）
    if (localHasPreset) return true;

    // 本地没有则从云端同步后检查
    if (window.TeamSync) {
      for (let slot = 0; slot < 3; slot++) {
        try {
          const result = await window.TeamSync.download(playerNum, slot);
          if (result.success && Array.isArray(result.ids) && result.ids.length > 0) {
            localStorage.setItem(window.SelectUI.getPresetKey(playerNum, slot), JSON.stringify(result.ids));
            return true;
          }
        } catch {}
      }
    }
    return false;
  },

  backToMode() {
    // 隐藏所有其他 screen（清除内联 display，避免遮挡）
    document.querySelectorAll('.screen').forEach(s => {
      s.classList.remove('active');
      s.style.display = '';
    });
    this.selectScreen.classList.remove('active');

    // 如果是从图鉴浏览或队伍编辑返回，回到二级菜单而非模式选择
    const returnToHub = (this.currentMode === 'dex' || this.currentMode === 'team-edit');

    this.backBtn.style.display = 'none';
    this.currentMode = null;
    this.challengePlayer = null;
    this.editReturnTarget = 'mode';
    this.dexSelectedPlayer = null;
    this.dexSelectedSlot = null;

    if (window.SelectUI) {
      window.SelectUI.hideNPCPreviewPanel();
    }

    const p2SwitchBtn = document.getElementById('switch-to-p2');
    const startBtn = document.getElementById('start-battle-btn');
    const currentPlayerEl = document.getElementById('current-player');
    if (p2SwitchBtn) p2SwitchBtn.style.display = '';
    if (startBtn) startBtn.textContent = '开始对战！';
    if (currentPlayerEl) currentPlayerEl.textContent = '正在选择: 玩家1';

    if (window.SelectUI) {
      window.SelectUI.selectedP1 = [];
      window.SelectUI.selectedP2 = [];
      window.SelectUI.currentSelectingPlayer = 1;
      window.SelectUI.setDexBrowseMode(false);
      window.SelectUI.updateSlots();
      window.SelectUI.switchToPlayer(1);
    }
    // 恢复队伍面板显示
    const teamPanel = document.getElementById('team-panel-active');
    if (teamPanel) teamPanel.style.display = '';

    if (returnToHub) {
      // 返回二级菜单
      this.showDexHub();
    } else {
      // 返回模式选择页：停止音乐但不播放新BGM
      this.modeScreen.classList.add('active');
      if (window.AudioManager) {
        window.AudioManager.stopBGM();
      }
    }
  },

  getMode() {
    return this.currentMode;
  },

  getChallengePlayer() {
    return this.challengePlayer || 1;
  },

  // 返回模式选择界面
  backToModeSelect() {
    document.querySelectorAll('.screen').forEach(s => {
      s.classList.remove('active');
    });
    // 移除动态创建的界面
    ['tournament-screen', 'tournament-result-screen', 'challenge-entry-screen', 'elite-submenu-screen'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
    if (this.modeScreen) this.modeScreen.classList.add('active');
    this.currentMode = null;
  },
};

window.ModeUI = ModeUI;
