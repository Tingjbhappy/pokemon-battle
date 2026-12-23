// === 锦标赛UI模块 ===
// 赛程图、BO3场间选派、轮次结果展示

var TournamentUI = {
  betweenScreen: null,
  battleScreen: null,

  init() {
    this.betweenScreen = document.getElementById('between-screen');
    this.battleScreen = document.getElementById('battle-scene');
  },

  // === 锦标赛入口：消耗凭证 ===
  // 返回 true 表示凭证消耗成功，可以进入锦标赛
  consumeCredential(playerNum) {
    const count = window.GameData.getItemCount(playerNum, 'champion_credential');
    if (count <= 0) return false;
    window.GameData.useItem(playerNum, 'champion_credential');
    return true;
  },

  // 检查是否有凭证
  hasCredential(playerNum) {
    return window.GameData.getItemCount(playerNum, 'champion_credential') > 0;
  },

  // === 启动锦标赛 ===
  startTournament(playerNum, playerTeam) {
    // 消耗凭证
    if (!this.consumeCredential(playerNum)) {
      if (window.SelectUI) window.SelectUI.showToast('需要「巅峰冠军凭证」才能参加锦标赛');
      return;
    }

    // 初始化锦标赛状态
    window.TournamentMode.start(playerTeam, playerNum);

    // 初始状态下所有NPC场次均为 0-0（尚未开始），等待玩家战斗推进
    this.showBracketScreen();
  },

  // === 赛程图页面 ===
  showBracketScreen() {
    const tm = window.TournamentMode;
    const state = tm.state;
    if (!state) return;

    this._hideAllScreens();

    let screen = document.getElementById('tournament-screen');
    if (screen) screen.remove();

    screen = document.createElement('div');
    screen.id = 'tournament-screen';
    screen.className = 'screen active tournament-screen';
    screen.innerHTML = `
      <div class="tournament-bg-layer"></div>
      <div class="tournament-container">
        <div class="tournament-header">
          <button class="back-btn" id="tournament-abandon-btn">← 放弃锦标赛</button>
          <h1 class="tournament-title">🏆 巅峰锦标赛</h1>
          <div class="tournament-progress">${tm.getProgressText()}</div>
        </div>
        <div class="tournament-bracket" id="tournament-bracket"></div>
      </div>
    `;
    document.getElementById('app').appendChild(screen);

    this._renderBracket();

    document.getElementById('tournament-abandon-btn').addEventListener('click', () => this.abandonTournament());
  },

  // 渲染赛程树
  _renderBracket() {
    const tm = window.TournamentMode;
    const state = tm.state;
    const container = document.getElementById('tournament-bracket');
    if (!container) return;

    const TD = window.TournamentData;
    const rounds = state.bracket;

    let html = '<div class="bracket-rounds">';

    rounds.forEach((round, ri) => {
      const isCurrent = ri === state.currentRound;
      html += `<div class="bracket-round ${isCurrent ? 'current-round' : ''}">`;
      html += `<div class="bracket-round-name">${round.name}</div>`;

      round.matches.forEach((match, mi) => {
        const p1 = tm._getMatchParticipant(match, 0, mi, ri);
        const p2 = tm._getMatchParticipant(match, 1, mi, ri);
        const isPlayerMatch = (p1 && p1.isPlayer) || (p2 && p2.isPlayer);
        const winner = match.winner;
        const p1Eliminated = winner !== null && winner !== 0;
        const p2Eliminated = winner !== null && winner !== 1;

        // 玩家当前轮的对战高亮
        const highlight = isCurrent && isPlayerMatch ? 'player-match' : '';

        html += `<div class="bracket-match ${highlight}">`;

        // 选手1（含立绘与比分）
        html += this._renderMatchSide(match, p1, p2, 0, ri, mi, p1Eliminated);

        // 比分
        html += this._renderScore(match, isCurrent && isPlayerMatch);

        // 选手2
        html += this._renderMatchSide(match, p1, p2, 1, ri, mi, p2Eliminated);

        html += '</div>'; // match

        // 连线（用CSS伪元素实现，这里加一个标记）
        if (mi % 2 === 0 && ri < rounds.length - 1) {
          html += '<div class="bracket-connector"></div>';
        }
      });

      html += '</div>'; // round
    });

    html += '</div>';
    container.innerHTML = html;

    // 绑定"进入战斗"按钮（放在玩家立绘旁）
    const startBtn = document.getElementById('tournament-start-round-btn');
    if (startBtn) {
      startBtn.addEventListener('click', () => this.startPlayerRound());
    }

    // 绑定"进入下场子战斗"按钮
    const continueBtn = document.getElementById('tournament-continue-round-btn');
    if (continueBtn) {
      continueBtn.addEventListener('click', () => this.continuePlayerRound());
    }

    // 绑定"编辑队伍"按钮
    const editTeamBtn = document.getElementById('tournament-edit-team-btn');
    if (editTeamBtn) {
      editTeamBtn.addEventListener('click', () => this.showTeamEditScreen());
    }
  },

  // 渲染match的一侧（选手立绘 + 比分）
  _renderMatchSide(match, p1, p2, slot, ri, mi, eliminated) {
    const p = slot === 0 ? p1 : p2;
    const TD = window.TournamentData;
    const state = window.TournamentMode.state;
    const isCurrentRound = ri === state.currentRound;
    const isPlayer = p && p.isPlayer;
    const isPlayerMatch = (p1 && p1.isPlayer) || (p2 && p2.isPlayer);

    if (!p) {
      return `<div class="bracket-participant placeholder"><span>待定</span></div>`;
    }

    const portrait = TD.getPortrait(p.sprite);
    const grayClass = eliminated ? 'eliminated' : '';
    const playerTag = isPlayer ? 'is-player' : '';
    const categoryLabel = {
      player: '种子', rival: 'BOSS', elite4: '四天王', gym: '馆主', trainer: '训练家'
    };
    const tag = categoryLabel[p.category] || '';

    // 玩家操作按钮组 —— 放在玩家所在小组的立绘旁
    let actionBtn = '';
    if (isCurrentRound && isPlayerMatch && isPlayer) {
      const bo3 = state.bo3;
      const roundStarted = bo3._roundStarted === true;
      const btns = [];
      if (!roundStarted) {
        // 新一轮BO3开始：进入战斗（重置比分+回满血）
        btns.push(`<button class="bracket-start-btn" id="tournament-start-round-btn">进入战斗</button>`);
      } else {
        // BO3进行中：继续下一场子战斗（继承比分）
        const gameNo = bo3.playerWins + bo3.opponentWins + 1;
        btns.push(`<button class="bracket-start-btn" id="tournament-continue-round-btn">进入下场子战斗 (第${gameNo}场)</button>`);
      }
      // 编辑队伍
      btns.push(`<button class="bracket-start-btn" id="tournament-edit-team-btn" style="background:#2196f3">编辑队伍</button>`);
      actionBtn = `<div class="bracket-player-actions">${btns.join('')}</div>`;
    }

    return `
      <div class="bracket-participant ${grayClass} ${playerTag}">
        <div class="participant-portrait" style="background-image:url('${portrait}')"></div>
        <div class="participant-info">
          <span class="participant-name">${p.name}</span>
          ${tag ? `<span class="participant-tag tag-${p.category}">${tag}</span>` : ''}
          ${actionBtn}
        </div>
      </div>
    `;
  },

  // 渲染比分
  _renderScore(match, isPlayerMatch) {
    const hasScore = match.p1Wins > 0 || match.p2Wins > 0;
    if (hasScore) {
      return `<div class="bracket-score">${match.p1Wins || 0} : ${match.p2Wins || 0}</div>`;
    }
    return `<div class="bracket-score pending">VS</div>`;
  },

  // === BO3场间选派界面 ===
  showBetweenScreen() {
    const tm = window.TournamentMode;
    const state = tm.state;
    if (!state) return;

    const opponent = tm.getCurrentOpponent();
    if (!opponent) {
      this.showRoundResult();
      return;
    }

    // 兜底：确保对手有 alive 字段（与 team 共享引用）
    if (!Array.isArray(opponent.alive)) {
      opponent.alive = Array.isArray(opponent.team) ? opponent.team : [];
    }
    if (!Array.isArray(opponent.team)) {
      opponent.team = opponent.alive;
    }

    // NPC自动选派
    if (!state.activeNPC || state.activeNPC.currentHP <= 0) {
      const alive = opponent.alive.filter(p => p.currentHP > 0);
      if (alive.length > 0) {
        state.activeNPC = alive[Math.floor(Math.random() * alive.length)];
      }
    }

    this._hideAllScreens();

    let screen = document.getElementById('tournament-screen');
    if (screen) screen.remove();

    screen = document.createElement('div');
    screen.id = 'tournament-screen';
    screen.className = 'screen active tournament-screen';

    const oppPortrait = window.TournamentData.getPortrait(opponent.sprite);
    const bo3 = state.bo3;
    const roundName = tm.getCurrentRoundName();
    const aliveCount = state.playerAlive.filter(p => p.currentHP > 0).length;

    const oppAliveCount = opponent.alive.filter(p => p.currentHP > 0).length;
    const currentGame = bo3.playerWins + bo3.opponentWins + 1; // 当前第几局

    screen.innerHTML = `
      <div class="tournament-bg-layer"></div>
      <div class="between-content challenge-between tournament-between">
        <div class="between-header">
          <button class="back-btn" id="tournament-abandon-btn">← 放弃锦标赛</button>
          <h2>${roundName} · BO3 第${currentGame}局 <span class="bo3-score">${bo3.playerWins} : ${bo3.opponentWins}</span></h2>
          <div class="challenge-progress">${tm.getProgressText()}</div>
          <div style="font-size:12px;color:#aaa;margin-top:2px">打倒对方全部精灵赢得本局，先胜2局晋级</div>
        </div>

        <div class="challenge-vs-layout">
          <!-- 玩家方 -->
          <div class="between-player between-p1">
            <h3>${state.playerName} (${aliveCount}/${state.playerAlive.length}只存活)</h3>
            <div class="between-team" id="between-p1-team">
              ${state.playerAlive.map((p, i) => this._renderBetweenPokemon(p, i, 'player')).join('')}
            </div>
            ${state.activePlayer ? `<div class="active-pokemon">已派出: <strong>${state.activePlayer.name}</strong> (HP ${state.activePlayer.currentHP}/${state.activePlayer.stats.maxHP})</div>` : '<div class="active-pokemon waiting">选择你的宝可梦…</div>'}
            <!-- 道具使用区 -->
            <div class="item-use-section" id="tournament-item-use-section">
              ${this._renderItemUseSection(state)}
            </div>
          </div>

          <!-- 对手方 -->
          <div class="between-player between-p2 challenge-npc-side">
            <div class="npc-portrait-wrap">
              <div class="npc-portrait" style="background-image: url('${oppPortrait}')"></div>
              <h3>${opponent.name}</h3>
              <p class="npc-difficulty">Lv.${opponent.alive[0]?.level || 70} · ${oppAliveCount}/${opponent.alive.length}只存活</p>
            </div>
            <div class="between-team npc-team-visible">
              ${opponent.alive.map((p, i) => this._renderBetweenPokemon(p, i, 'npc')).join('')}
            </div>
            ${state.activeNPC ? `<div class="active-pokemon npc-active">已派出: <strong>${state.activeNPC.name}</strong></div>` : '<div class="active-pokemon waiting">等待对手派出…</div>'}
          </div>
        </div>

        <div class="between-buttons tournament-between-buttons">
          <div class="tournament-between-sub">
            <button id="between-edit-team-btn" class="start-round-btn sub-btn">编辑队伍</button>
            <button id="between-back-bracket-btn" class="start-round-btn sub-btn ghost-btn">返回赛程图</button>
          </div>
          <button id="start-tournament-battle-btn" class="start-round-btn main-btn" ${state.activePlayer && state.activeNPC ? '' : 'disabled'}>开始战斗</button>
        </div>
      </div>
    `;
    document.getElementById('app').appendChild(screen);

    // 绑定事件
    const startBtn = document.getElementById('start-tournament-battle-btn');
    if (startBtn) {
      startBtn.addEventListener('click', () => this.beginBattle());
    }
    const backBracketBtn = document.getElementById('between-back-bracket-btn');
    if (backBracketBtn) {
      backBracketBtn.addEventListener('click', () => this.showBracketScreen());
    }
    const editTeamBtn = document.getElementById('between-edit-team-btn');
    if (editTeamBtn) {
      editTeamBtn.addEventListener('click', () => this.showTeamEditScreen());
    }
    const abandonBtn = document.getElementById('tournament-abandon-btn');
    if (abandonBtn) {
      abandonBtn.addEventListener('click', () => this.abandonTournament());
    }

    // 绑定道具使用按钮
    this._bindItemUseButtons(state);
  },

  // === 道具功能（复用 ChallengeUI 的实现） ===
  // 渲染道具使用区域
  _renderItemUseSection(state) {
    if (!window.ChallengeUI || !window.ItemData) return '';
    const playerNum = state.playerNum;
    const items = window.GameData.getItems(playerNum);
    const itemList = Object.entries(items)
      .filter(([id, cnt]) => cnt > 0 && id !== 'champion_credential');

    if (itemList.length === 0) {
      return '<div class="item-empty" style="font-size:12px;color:#888;padding:6px 0">暂无道具</div>';
    }

    if (window.ChallengeUI._itemUsedThisBattle === undefined) {
      window.ChallengeUI._itemUsedThisBattle = false;
    }
    const usedTag = window.ChallengeUI._itemUsedThisBattle
      ? '<span style="color:#f44;font-size:11px">（本场已用）</span>' : '';

    const buttons = itemList.map(([itemId, count]) => {
      const item = window.ItemData.getItem(itemId);
      if (!item) return '';
      return `
        <button class="item-use-btn" data-item-id="${itemId}" data-count="${count}"
          style="display:inline-flex;align-items:center;gap:4px;padding:4px 8px;margin:2px;background:#fff;border:1px solid #ccc;border-radius:6px;cursor:pointer;font-size:12px"
          title="${item.desc}">
          <img src="${item.icon}" style="width:20px;height:20px" onerror="this.style.display='none'">
          <span>${item.name}</span>
          <span style="background:#e0e0e0;border-radius:8px;padding:0 5px;font-size:10px">${count}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="item-buttons" style="margin-top:6px">
        <div style="font-size:12px;color:#666;margin-bottom:3px">道具 ${usedTag}</div>
        <div>${buttons}</div>
      </div>
    `;
  },

  // 绑定道具使用按钮（绑定到锦标赛场间页容器内）
  _bindItemUseButtons(state) {
    if (!window.ChallengeUI) return;
    const screen = document.getElementById('tournament-screen');
    if (!screen) return;
    const buttons = screen.querySelectorAll('.item-use-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        // 锦标赛使用独立的道具使用标记
        if (window.ChallengeUI._itemUsedThisBattle) {
          window.ChallengeUI._showItemToast('本场战斗已使用过道具', '#f44');
          return;
        }
        window.ChallengeUI._showItemUseDialog(state, btn.dataset.itemId);
      });
    });
  },

  // 渲染场间精灵卡片（简化版，复用ChallengeUI样式）
  _renderBetweenPokemon(p, i, side) {
    const fainted = p.currentHP <= 0;
    const hpRatio = p.currentHP > 0 ? p.currentHP / p.stats.maxHP : 0;
    const hpColor = hpRatio > 0.5 ? '#4caf50' : hpRatio > 0.2 ? '#ff9800' : '#f44336';
    const tm = window.TournamentMode;
    const isActive = (side === 'player' && tm.state.activePlayer === p) ||
                     (side === 'npc' && tm.state.activeNPC === p);
    const displaySpriteId = p.isMega ? p.megaSpriteId : p.spriteId;
    const megaBadge = p.isMega ? '<span style="background:#ffd700;color:#333;font-size:9px;padding:1px 4px;border-radius:3px;margin-left:4px;font-weight:bold">MEGA</span>' : '';

    return `
      <div class="between-pokemon ${fainted ? 'fainted' : ''} ${isActive ? 'active-selected' : ''} ${side === 'npc' ? 'npc-pokemon-visible' : ''}"
           onclick="${fainted || side !== 'player' ? '' : `window.TournamentUI.selectPlayerPokemon(${i})`}">
        <div class="bp-sprite" style="background-image: url('assets/sprites/front/${displaySpriteId}.png')"></div>
        <div class="bp-name">${p.name}${megaBadge}</div>
        <div class="bp-hp-bar"><div class="bp-hp-fill" style="width:${hpRatio*100}%;background:${hpColor}"></div></div>
        <div class="bp-hp">${p.currentHP}/${p.stats.maxHP}</div>
        ${fainted ? '<div class="bp-fainted-label">已倒下</div>' : ''}
      </div>
    `;
  },

  // 玩家选择精灵
  selectPlayerPokemon(index) {
    const tm = window.TournamentMode;
    const state = tm.state;
    const pokemon = state.playerAlive[index];
    if (!pokemon || pokemon.currentHP <= 0) return;

    state.activePlayer = pokemon;

    // NPC自动选派
    if (!state.activeNPC || state.activeNPC.currentHP <= 0) {
      const opp = tm.getCurrentOpponent();
      const alive = opp.alive.filter(p => p.currentHP > 0);
      if (alive.length > 0) {
        state.activeNPC = alive[Math.floor(Math.random() * alive.length)];
      }
    }

    // 重新渲染（更新选中状态与按钮可用性）
    this.showBetweenScreen();
  },

  // 开始一场战斗
  beginBattle() {
    const tm = window.TournamentMode;
    const state = tm.state;
    if (!state.activePlayer || !state.activeNPC) return;
    // 重置本场战斗道具使用标记
    if (window.ChallengeUI) window.ChallengeUI._itemUsedThisBattle = false;
    tm.startPlayerBattle();
  },

  // === 锦标赛队伍编辑页面 ===
  // 玩家可在自己绑定的精灵中替换参赛队伍，编辑后继承BO3比分继续
  showTeamEditScreen() {
    const tm = window.TournamentMode;
    const state = tm.state;
    if (!state) return;

    const playerNum = state.playerNum;
    const currentTeam = state.playerAlive; // 当前参赛队伍（与 playerTeam 共享引用）

    // 获取该玩家所有绑定的精灵
    const ownedPokemon = [];
    if (window.PokemonData && window.SelectUI) {
      for (const data of window.PokemonData.POKEMON_DATA) {
        if (window.SelectUI.getPokemonOwner(data.id) === playerNum) {
          ownedPokemon.push(data);
        }
      }
    }

    this._hideAllScreens();

    let screen = document.getElementById('tournament-team-edit-screen');
    if (screen) screen.remove();

    const roundName = tm.getCurrentRoundName();
    const bo3 = state.bo3;
    const currentGame = bo3.playerWins + bo3.opponentWins + 1;

    screen = document.createElement('div');
    screen.id = 'tournament-team-edit-screen';
    screen.className = 'screen active tournament-screen';

    screen.innerHTML = `
      <div class="tournament-bg-layer"></div>
      <div class="between-content challenge-between tournament-between">
        <div class="between-header">
          <button class="back-btn" id="team-edit-back-btn">← 返回赛程图</button>
          <h2>${roundName} · BO3 第${currentGame}局 · 队伍编辑</h2>
          <div style="font-size:12px;color:#aaa;margin-top:2px">当前比分 ${bo3.playerWins} : ${bo3.opponentWins}（编辑后继承比分继续）</div>
        </div>

        <div class="team-edit-layout">
          <!-- 当前参赛队伍 -->
          <div class="team-edit-current">
            <h3>当前参赛队伍（点击替换）</h3>
            <div id="team-edit-current-list" style="display:flex;flex-wrap:wrap;gap:8px">
              ${currentTeam.map((p, i) => this._renderTeamEditSlot(p, i)).join('')}
            </div>
          </div>

          <!-- 可替换的绑定精灵 -->
          <div class="team-edit-available">
            <h3>可替换的精灵（点击选中后点击队伍槽位替换）</h3>
            <div id="team-edit-available-list" style="display:flex;flex-wrap:wrap;gap:8px;max-height:400px;overflow-y:auto">
              ${ownedPokemon.map((data, i) => {
                const inTeam = currentTeam.some(p => p.id === data.id);
                return `
                  <div class="team-edit-available-pokemon ${inTeam ? 'in-team' : ''}"
                       data-pokemon-id="${data.id}"
                       style="cursor:pointer;padding:8px;border:1px solid ${inTeam ? '#4caf50' : '#ccc'};border-radius:8px;background:${inTeam ? '#e8f5e9' : '#fff'};opacity:${inTeam ? '0.6' : '1'};width:80px;text-align:center;${inTeam ? 'pointer-events:none' : ''}">
                    <div style="background-image:url('assets/sprites/front/${data.spriteId}.png');background-size:contain;background-repeat:no-repeat;background-position:center;width:60px;height:60px;margin:0 auto"></div>
                    <div style="font-size:11px;margin-top:4px">${data.name}</div>
                    <div style="font-size:9px;color:#888">#${String(data.id).padStart(3,'0')}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div style="margin-top:16px;text-align:center">
          <button id="team-edit-confirm-btn" class="start-round-btn">确认编辑并继续</button>
        </div>
      </div>
    `;

    document.getElementById('app').appendChild(screen);

    // 编辑状态：当前选中的可替换精灵
    this._selectedReplaceId = null;

    // 绑定可替换精灵点击事件
    screen.querySelectorAll('.team-edit-available-pokemon').forEach(el => {
      if (el.classList.contains('in-team')) return;
      el.addEventListener('click', () => {
        // 取消之前的选中
        screen.querySelectorAll('.team-edit-available-pokemon.selected').forEach(s => {
          s.classList.remove('selected');
          s.style.borderColor = '#ccc';
          s.style.background = '#fff';
        });
        // 选中当前
        el.classList.add('selected');
        el.style.borderColor = '#ff9800';
        el.style.background = '#fff3e0';
        this._selectedReplaceId = parseInt(el.dataset.pokemonId);
      });
    });

    // 绑定队伍槽位点击事件
    screen.querySelectorAll('.team-edit-slot').forEach(el => {
      el.addEventListener('click', () => {
        if (!this._selectedReplaceId) {
          if (window.SelectUI) window.SelectUI.showToast('请先在右侧选择要替换的精灵');
          return;
        }
        const slotIdx = parseInt(el.dataset.slotIdx);
        this._replaceTeamPokemon(slotIdx, this._selectedReplaceId);
        // 刷新编辑界面
        this.showTeamEditScreen();
      });
    });

    // 返回按钮
    const backBtn = document.getElementById('team-edit-back-btn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        this.showBracketScreen();
      });
    }

    // 确认按钮
    const confirmBtn = document.getElementById('team-edit-confirm-btn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        // 清除选中标记
        this._selectedReplaceId = null;
        // 回到赛程图页面，继承比分继续
        // 重置 activePlayer（编辑后需重新选派）
        state.activePlayer = null;
        this.showBracketScreen();
      });
    }
  },

  // 渲染队伍编辑中的槽位
  _renderTeamEditSlot(pokemon, index) {
    const hpRatio = pokemon.currentHP > 0 ? pokemon.currentHP / pokemon.stats.maxHP : 0;
    const hpColor = hpRatio > 0.5 ? '#4caf50' : hpRatio > 0.2 ? '#ff9800' : '#f44336';
    const displaySpriteId = pokemon.isMega ? pokemon.megaSpriteId : pokemon.spriteId;
    return `
      <div class="team-edit-slot" data-slot-idx="${index}"
           style="cursor:pointer;padding:8px;border:1px solid #ccc;border-radius:8px;background:#fff;width:90px;text-align:center">
        <div style="background-image:url('assets/sprites/front/${displaySpriteId}.png');background-size:contain;background-repeat:no-repeat;background-position:center;width:60px;height:60px;margin:0 auto"></div>
        <div style="font-size:11px;margin-top:4px">${pokemon.name}</div>
        <div style="font-size:9px;color:#888">#${String(pokemon.id).padStart(3,'0')}</div>
        <div style="font-size:9px;color:${hpColor}">HP ${pokemon.currentHP}/${pokemon.stats.maxHP}</div>
        <div style="font-size:8px;color:#999;margin-top:2px">点击替换</div>
      </div>
    `;
  },

  // 替换队伍中的精灵
  _replaceTeamPokemon(slotIdx, newPokemonId) {
    const tm = window.TournamentMode;
    const state = tm.state;
    const oldPokemon = state.playerAlive[slotIdx];
    if (!oldPokemon) return;

    // 检查是否已在队伍中（不能重复）
    if (state.playerAlive.some((p, i) => i !== slotIdx && p.id === newPokemonId)) {
      if (window.SelectUI) window.SelectUI.showToast('该精灵已在队伍中');
      return;
    }

    // 创建新精灵对象
    const newPokemon = window.PokemonData.createPokemon(newPokemonId);
    if (!newPokemon) return;

    // 保留当前BO3局内的血量状态：
    // 如果被替换的精灵还活着，新精灵满血加入；
    // 如果被替换的精灵已倒下，新精灵也标记为满血（因为是新换上来的）
    // 但为了公平性，替换进入的精灵直接满血
    newPokemon.currentHP = newPokemon.stats.maxHP;

    // 替换队伍中的精灵（playerAlive 和 playerTeam 共享引用）
    state.playerAlive[slotIdx] = newPokemon;
    if (state.playerTeam !== state.playerAlive) {
      state.playerTeam[slotIdx] = newPokemon;
    }

    // 如果被替换的精灵是 activePlayer，清除选中
    if (state.activePlayer === oldPokemon) {
      state.activePlayer = null;
    }

    if (window.SelectUI) {
      window.SelectUI.showToast(`${oldPokemon.name} 已替换为 ${newPokemon.name}`);
    }
  },

  // 战斗结束回调
  onBattleEnd(winner) {
    const tm = window.TournamentMode;
    const state = tm.state;

    // 隐藏战斗场景与结算遮罩（否则会覆盖在锦标赛页面上，导致"继续"按钮点不到）
    if (this.battleScreen) this.battleScreen.style.display = 'none';
    const overlay = document.getElementById('result-overlay');
    if (overlay) {
      overlay.style.display = 'none';
      overlay.classList.remove('show');
    }

    tm.onBattleEnd(winner);

    // BO3结束 → 显示本轮结果
    if (state.bo3.playerWins >= 2 || state.bo3.opponentWins >= 2) {
      this.showRoundResult();
      return;
    }

    // 局结束（一方全灭）→ 回赛程图，玩家可编辑队伍或进入下场子战斗
    if (state.bo3._roundJustEnded) {
      state.bo3._roundJustEnded = false;
      this.showBracketScreen();
      return;
    }

    // 子战斗内换人（一方精灵倒下但未全灭）→ 留在场间选派页继续换人
    this.showBetweenScreen();
  },

  // === 轮次结果页面 ===
  showRoundResult() {
    const tm = window.TournamentMode;
    const state = tm.state;
    const bo3 = state.bo3;
    const playerWon = bo3.playerWins >= 2;
    const roundName = tm.getCurrentRoundName();

    this._hideAllScreens();

    let screen = document.getElementById('tournament-result-screen');
    if (screen) screen.remove();

    // 收集本轮所有场次结果
    const round = state.bracket[state.currentRound];
    let html = `
      <div class="tournament-bg-layer"></div>
      <div class="tournament-result-container">
        <h1 class="result-title">${playerWon ? '✅' : '❌'} ${roundName} · ${playerWon ? '晋级！' : '被淘汰'}</h1>
        <div class="result-bo3">
          <p>你的BO3比分: <strong>${bo3.playerWins} : ${bo3.opponentWins}</strong>（先胜2局晋级）</p>
        </div>
        <div class="sim-results">
          <h3>本轮各场次比分</h3>
    `;

    round.matches.forEach((match, mi) => {
      const p1 = tm._getMatchParticipant(match, 0, mi, state.currentRound);
      const p2 = tm._getMatchParticipant(match, 1, mi, state.currentRound);
      if (!p1 || !p2) return;
      const isPlayerMatch = p1.isPlayer || p2.isPlayer;
      const p1Won = match.winner === 0;
      const p2Won = match.winner === 1;

      html += `
        <div class="sim-result-item ${isPlayerMatch ? 'player-sim-item' : ''}">
          <span class="sim-p1 ${p1Won ? 'winner' : (match.winner === null ? '' : 'loser')}">${p1.name}</span>
          <span class="sim-score">${match.p1Wins || 0} : ${match.p2Wins || 0}</span>
          <span class="sim-p2 ${p2Won ? 'winner' : (match.winner === null ? '' : 'loser')}">${p2.name}</span>
        </div>
      `;
    });

    html += '</div>';

    if (playerWon && state.currentRound + 1 < state.bracket.length) {
      html += `<button id="tournament-next-round-btn" class="restart-btn">进入下一轮</button>`;
    } else if (playerWon) {
      html += `<div class="champion-banner"><h2>🏆 恭喜！你赢得了巅峰锦标赛冠军！ 🏆</h2></div>`;
      html += `<button id="tournament-finish-btn" class="restart-btn">返回</button>`;
    } else {
      html += `<div class="eliminated-banner"><h2>你的锦标赛之旅结束了…</h2></div>`;
      html += `<button id="tournament-finish-btn" class="restart-btn">返回</button>`;
    }

    html += '</div>';

    screen = document.createElement('div');
    screen.id = 'tournament-result-screen';
    screen.className = 'screen active tournament-screen';
    screen.innerHTML = html;
    document.getElementById('app').appendChild(screen);

    const nextBtn = document.getElementById('tournament-next-round-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        tm.advanceToNextRound();
        this.showBracketScreen();
      });
    }
    const finishBtn = document.getElementById('tournament-finish-btn');
    if (finishBtn) {
      finishBtn.addEventListener('click', () => this.showFinalResult());
    }
  },

  // === 最终结果 ===
  showFinalResult() {
    const tm = window.TournamentMode;
    const state = tm.state;

    this._hideAllScreens();

    let screen = document.getElementById('tournament-result-screen');
    if (screen) screen.remove();

    screen = document.createElement('div');
    screen.id = 'tournament-result-screen';
    screen.className = 'screen active tournament-screen';

    const isChampion = tm.isPlayerChampion();
    const totalBattles = state.battleCount;

    screen.innerHTML = `
      <div class="tournament-bg-layer"></div>
      <div class="tournament-final-container">
        <h1 class="final-title">${isChampion ? '🏆 巅峰冠军！' : '锦标赛结束'}</h1>
        ${isChampion ? '<p>恭喜你赢得了巅峰锦标赛！你是最强训练师！</p>' : '<p>再接再厉，下次再来！</p>'}
        <div class="final-stats">
          <p>总战斗场次: ${totalBattles}</p>
          <p>晋级轮次: ${state.currentRound + 1}/${state.bracket.length}</p>
        </div>
        <div class="final-buttons">
          <button id="tournament-back-elite-btn" class="restart-btn">返回精英训练家</button>
          <button id="tournament-back-mode-btn" class="restart-btn">返回模式选择</button>
        </div>
      </div>
    `;
    document.getElementById('app').appendChild(screen);

    document.getElementById('tournament-back-elite-btn').addEventListener('click', () => {
      tm.reset();
      if (window.ModeUI) window.ModeUI.showEliteSubmenu(state.playerNum);
    });
    document.getElementById('tournament-back-mode-btn').addEventListener('click', () => {
      tm.reset();
      if (window.ModeUI) window.ModeUI.backToModeSelect();
    });
  },

  // 进入玩家对战轮次
  startPlayerRound() {
    const tm = window.TournamentMode;
    const state = tm.state;

    if (!state) return;

    // 重置BO3比分（保留对手）
    state.bo3 = {
      playerWins: 0,
      opponentWins: 0,
      opponent: state.bo3.opponent,
      battleCount: 0,
      _roundStarted: true
    };
    state.activePlayer = null;
    state.activeNPC = null;

    // 回满血
    tm._healAll();

    // 进入场间选派界面
    this.showBetweenScreen();
  },

  // 继续当前BO3的下一场子战斗（继承比分，不重置）
  continuePlayerRound() {
    const tm = window.TournamentMode;
    const state = tm.state;
    if (!state) return;

    state.bo3._roundStarted = true;
    state.activePlayer = null;
    state.activeNPC = null;

    // 进入场间选派界面（不重置比分、不回满血）
    this.showBetweenScreen();
  },

  // 放弃锦标赛
  abandonTournament() {
    if (!confirm('确定放弃当前锦标赛吗？')) return;
    window.TournamentMode.reset();
    this._hideAllScreens();
    if (window.ModeUI) window.ModeUI.backToModeSelect();
  },

  _hideAllScreens() {
    document.querySelectorAll('.screen').forEach(s => {
      s.classList.remove('active');
    });
    // 隐藏战斗场景（它靠内联 display 显示，需显式关闭）
    const bs = document.getElementById('battle-scene');
    if (bs) bs.style.display = 'none';
    // 隐藏结算遮罩
    const overlay = document.getElementById('result-overlay');
    if (overlay) { overlay.style.display = 'none'; overlay.classList.remove('show'); }
    let ts = document.getElementById('tournament-screen');
    if (ts) ts.remove();
    let rs = document.getElementById('tournament-result-screen');
    if (rs) rs.remove();
    let te = document.getElementById('tournament-team-edit-screen');
    if (te) te.remove();
  },
};

window.TournamentUI = TournamentUI;
