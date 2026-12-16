// === 队伍展示页面 ===
// 玩家队伍 vs 对手队伍展示，确认后进入战斗
console.log('[team-showcase-ui.js] 脚本开始执行');

// 兼容某些环境下 window.SelectUI 未同步到全局词法作用域的情况
if (window.SelectUI && typeof SelectUI === 'undefined') {
  var SelectUI = window.SelectUI;
}

var TeamShowcaseUI = {
  init() {
    try {
      // 创建展示页面容器
      let screen = document.getElementById('team-showcase-screen');
      if (!screen) {
        screen = document.createElement('div');
        screen.id = 'team-showcase-screen';
        screen.className = 'screen team-showcase';
        const app = document.getElementById('app');
        const battleScene = document.getElementById('battle-scene');
        if (app && battleScene) {
          app.insertBefore(screen, battleScene);
        } else if (app) {
          app.appendChild(screen);
        } else {
          document.body.appendChild(screen);
        }
      }
      this.screen = screen;
      console.log('[TeamShowcaseUI] init ok, screen=', !!this.screen);
    } catch (e) {
      console.error('[TeamShowcaseUI] init 失败:', e);
    }
  },

  // 显示队伍展示页面
  show() {
    try {
      if (!this.screen) {
        console.warn('[TeamShowcaseUI.show] screen 未初始化，重新 init');
        this.init();
      }
      if (!this.screen) {
        console.error('[TeamShowcaseUI.show] screen 仍然不存在');
        return;
      }
      this._doShow();
    } catch (e) {
      console.error('[TeamShowcaseUI.show] 渲染失败:', e);
      // 回退到选择界面
      const mode = window.ModeUI ? window.ModeUI.getMode() : null;
      if (window.ModeUI) window.ModeUI.enterSelectScreen(mode);
    }
  },

  _doShow() {
    const mode = window.ModeUI ? window.ModeUI.getMode() : null;
    const playerNum = window.ModeUI ? window.ModeUI.getChallengePlayer() : 1;
    const team = playerNum === 1 ? window.SelectUI.selectedP1 : window.SelectUI.selectedP2;

    if (team.length === 0) {
      // 没有队伍，回小精灵选择界面
      window.ModeUI.enterSelectScreen(mode);
      return;
    }

    // 隐藏其他页面
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    this.screen.classList.add('active');
    console.log('[TeamShowcaseUI._doShow] active added, screen display=', getComputedStyle(this.screen).display);

    let opponentHtml = '';
    let opponentTitle = '';
    
    if (mode === 'pvp') {
      // PvP: 对手是另一个玩家
      const oppPlayerNum = playerNum === 1 ? 2 : 1;
      const oppTeam = oppPlayerNum === 1 ? window.SelectUI.selectedP1 : window.SelectUI.selectedP2;
      if (oppTeam.length === 0) {
        // 对手没有队伍，提示
        opponentTitle = `玩家${oppPlayerNum}还未选择队伍`;
        opponentHtml = '<p class="showcase-empty">对手还未选择队伍</p>';
      } else {
        opponentTitle = `玩家${oppPlayerNum} · ${oppPlayerNum === 1 ? '超' : '图南'}`;
        opponentHtml = this.renderTeamGrid(oppTeam);
      }
    } else if (mode === 'tournament') {
      // 锦标赛模式：不应进入展示页，但作为兜底直接启动锦标赛
      const team = playerNum === 1 ? window.SelectUI.selectedP1 : window.SelectUI.selectedP2;
      if (team && team.length > 0 && window.TournamentUI) {
        this.screen.classList.remove('active');
        window.TournamentUI.startTournament(playerNum, team);
        return;
      }
      // 队伍为空则回模式选择
      opponentTitle = '锦标赛';
      opponentHtml = '<p class="showcase-empty">队伍为空，无法参加锦标赛</p>';
    } else {
      // 挑战模式: 对手是NPC
      if (mode === 'gym' && window.ModeUI.pendingGymLeader) {
        // 道馆模式: 显示馆主信息
        const leader = window.ModeUI.pendingGymLeader;
        opponentTitle = leader.name;
        const sprite = window.GameData.getNpcSprite(leader.sprite);
        const teamIds = window.GameData.GYM_LEADER_TEAMS[leader.sprite] || [];
        opponentHtml = `
          <div class="showcase-npc-block">
            <div class="showcase-npc-header">
              <div class="showcase-npc-portrait" style="background-image: url('${sprite}')"></div>
              <div>
                <div class="showcase-npc-name">${leader.name}</div>
                <span class="difficulty-tag difficulty-hard">困难</span>
              </div>
            </div>
            <div class="showcase-npc-team">
              ${teamIds.map(id => {
                const data = window.PokemonData.POKEMON_DATA.find(d => d.id === id);
                if (!data) return '';
                return `
                  <div class="showcase-pokemon npc-pokemon">
                    <div class="showcase-pokemon-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>
                    <div class="showcase-pokemon-info">
                      <div class="showcase-pokemon-name">${data.name}</div>
                      <div class="showcase-pokemon-level">Lv.??</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      } else if (mode === 'elitefour' && window.ModeUI.pendingEliteFour) {
        // 四天王/小茂模式: 显示挑战目标信息
        const pending = window.ModeUI.pendingEliteFour;
        const isRival = pending.isRival;
        let member, teamIds;
        if (isRival) {
          member = window.GameData.RIVAL;
          teamIds = window.GameData.generateRivalTeam(0).map(p => p.id);
        } else {
          member = window.GameData.ELITE_FOUR.find(e => e.sprite === pending.sprite);
          teamIds = window.GameData.ELITE_FOUR_TEAMS[pending.sprite] || [];
        }
        opponentTitle = pending.name + (isRival ? '（最终BOSS）' : '');
        const spriteUrl = window.GameData.getNpcSprite(pending.sprite);
        opponentHtml = `
          <div class="showcase-npc-block">
            <div class="showcase-npc-header">
              <div class="showcase-npc-portrait" style="background-image: url('${spriteUrl}')"></div>
              <div>
                <div class="showcase-npc-name">${pending.name}</div>
                <span class="difficulty-tag difficulty-hard">困难</span>
              </div>
            </div>
            <div class="showcase-npc-team">
              ${teamIds.map(id => {
                const data = window.PokemonData.POKEMON_DATA.find(d => d.id === id);
                if (!data) return '';
                return `
                  <div class="showcase-pokemon npc-pokemon">
                    <div class="showcase-pokemon-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>
                    <div class="showcase-pokemon-info">
                      <div class="showcase-pokemon-name">${data.name}</div>
                      <div class="showcase-pokemon-level">Lv.??</div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      } else {
        // 普通训练家挑战: 对手是预生成的NPC
        let npcs = window.ChallengeUI ? window.ChallengeUI.previewNPCs : null;
        if (!npcs || npcs.length === 0) {
          // 如果没有预生成NPC，立即生成（兼容从旧流程进入）
          if (window.ChallengeUI && window.GameData && window.GameData.pickRandomTrainers) {
            window.ChallengeUI.preGenerateNPCs(mode);
            npcs = window.ChallengeUI.previewNPCs;
          }
        }
        opponentTitle = '挑战对手';
        if (npcs && npcs.length > 0) {
          opponentHtml = this.renderNPCOpponents(npcs);
        } else {
          opponentHtml = '<p class="showcase-empty">对手信息加载失败</p>';
        }
      }
    }

    const playerName = playerNum === 1 ? '玩家1 · 超' : '玩家2 · 图南';
    const playerSprite = playerNum === 1
      ? "url('assets/trainers/trainer-male.png?v=2')"
      : "url('assets/trainers/trainer-female.png?v=2')";

    const modeLabels = { pvp: '玩家对战', trainer: '挑战普通训练家', gym: '挑战道馆馆主', elitefour: '挑战四天王', elite: '挑战四天王', tournament: '巅峰锦标赛' };
    const modeLabel = modeLabels[mode] || '';

    console.log('[TeamShowcaseUI._doShow] 开始渲染, screen exists=', !!this.screen, 'mode=', mode, 'playerNum=', playerNum, 'team.length=', team.length);

    this.screen.innerHTML = `
      <div class="showcase-container">
        <div class="showcase-header">
          <button class="back-btn" id="showcase-back-btn">← 返回</button>
          <h1 class="showcase-title">${modeLabel}</h1>
        </div>

        <div class="showcase-main">
          <!-- 玩家方 -->
          <div class="showcase-side showcase-player">
            <div class="showcase-trainer">
              <div class="showcase-trainer-sprite" style="background-image: ${playerSprite}"></div>
              <div class="showcase-trainer-info">
                <h2>${playerName}</h2>
                <p>${team.length}只精灵</p>
              </div>
            </div>
            <div class="showcase-team-grid">
              ${this.renderTeamGrid(team)}
            </div>
          </div>

          <!-- VS -->
          <div class="showcase-vs">VS</div>

          <!-- 对手方 -->
          <div class="showcase-side showcase-opponent">
            <div class="showcase-trainer">
              <h2>${opponentTitle}</h2>
            </div>
            <div class="showcase-team-grid showcase-opponent-grid">
              ${opponentHtml}
            </div>
          </div>
        </div>

        <div class="showcase-actions">
          <button class="showcase-edit-btn" id="showcase-edit-btn">修改队伍</button>
          <button class="showcase-battle-btn" id="showcase-battle-btn">进入战斗 ▶</button>
        </div>
      </div>
    `;

    console.log('[TeamShowcaseUI._doShow] innerHTML set, child count=', this.screen.children.length);

    // 绑定按钮
    const backBtn = document.getElementById('showcase-back-btn');
    const editBtn = document.getElementById('showcase-edit-btn');
    const battleBtn = document.getElementById('showcase-battle-btn');
    console.log('[TeamShowcaseUI._doShow] buttons=', !!backBtn, !!editBtn, !!battleBtn);

    if (backBtn) backBtn.addEventListener('click', () => {
      this.screen.classList.remove('active');
      window.ModeUI.showPlayerSelect(mode);
    });

    if (editBtn) editBtn.addEventListener('click', () => {
      this.screen.classList.remove('active');
      window.ModeUI.enterSelectScreen(mode);
    });

    if (battleBtn) {
      if (mode === 'pvp') {
        // PvP需要双方都有队伍
        const oppTeam = playerNum === 1 ? window.SelectUI.selectedP2 : window.SelectUI.selectedP1;
        if (oppTeam.length === 0) {
          battleBtn.disabled = true;
          battleBtn.textContent = '等待对手选队';
        } else {
          battleBtn.addEventListener('click', () => this.startPvPBattle());
        }
      } else {
        battleBtn.addEventListener('click', () => this.startChallengeBattle(team));
      }
    }

    // 点击精灵查看详情
    this.bindPokemonClicks();
    console.log('[TeamShowcaseUI._doShow] 渲染完成');
  },

  // 渲染队伍网格
  renderTeamGrid(team) {
    if (!team || team.length === 0) {
      return '<p class="showcase-empty">无精灵</p>';
    }
    return team.map((p, i) => {
      const tier = window.GameData.getTier(p);
      const types = p.types.map(t => `<span class="type-badge type-${t.toLowerCase()}">${window.SelectUI.typeName(t)}</span>`).join('');
      return `
        <div class="showcase-pokemon" data-pokemon-id="${p.id}" data-side="player" data-idx="${i}">
          <div class="showcase-pokemon-sprite" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
          <div class="showcase-pokemon-info">
            <div class="showcase-pokemon-name">${p.name} <span class="tier-badge tier-${tier}">${tier}</span></div>
            <div class="showcase-pokemon-types">${types}</div>
            <div class="showcase-pokemon-level">Lv.${p.level || 70}</div>
          </div>
        </div>
      `;
    }).join('');
  },

  // 渲染NPC对手（3个NPC）
  renderNPCOpponents(npcs) {
    const cm = window.ChallengeMode;
    return npcs.map((npc, i) => {
      const sprite = window.GameData.getNpcSprite(npc.trainer.sprite);
      const diffLabel = cm ? cm.getDifficultyLabel(npc.difficulty) : '';
      const teamHtml = (npc.team || []).map((p, pi) => {
        const tier = window.GameData.getTier(p);
        const types = p.types.map(t => `<span class="type-badge type-${t.toLowerCase()}">${window.SelectUI.typeName(t)}</span>`).join('');
        return `
          <div class="showcase-pokemon npc-pokemon" data-pokemon-id="${p.id}" data-side="npc" data-npc-idx="${i}" data-pokemon-idx="${pi}">
            <div class="showcase-pokemon-sprite" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
            <div class="showcase-pokemon-info">
              <div class="showcase-pokemon-name">${p.name} <span class="tier-badge tier-${tier}">${tier}</span></div>
              <div class="showcase-pokemon-types">${types}</div>
              <div class="showcase-pokemon-level">Lv.${p.level || 70}</div>
            </div>
          </div>
        `;
      }).join('');

      return `
        <div class="showcase-npc-block">
          <div class="showcase-npc-header">
            <div class="showcase-npc-portrait" style="background-image: url('${sprite}')"></div>
            <div>
              <div class="showcase-npc-name">${npc.trainer.name}</div>
              <span class="difficulty-tag difficulty-${npc.difficulty}">${diffLabel}</span>
            </div>
          </div>
          <div class="showcase-npc-team">${teamHtml}</div>
        </div>
      `;
    }).join('');
  },

  // 绑定精灵点击查看详情
  bindPokemonClicks() {
    this.screen.querySelectorAll('.showcase-pokemon').forEach(el => {
      el.addEventListener('click', () => {
        const id = parseInt(el.dataset.pokemonId);
        const data = window.PokemonData.POKEMON_DATA.find(d => d.id === id);
        if (data && window.SelectUI) {
          window.SelectUI.showDetail(data);
        }
      });
    });
  },

  // 开始PvP战斗
  startPvPBattle() {
    const playerNum = window.ModeUI.getChallengePlayer();
    const p1Team = window.SelectUI.selectedP1;
    const p2Team = window.SelectUI.selectedP2;

    if (p1Team.length < 1 || p2Team.length < 1) return;

    window.gameState = {
      p1Team: p1Team.map(p => ({ ...p })),
      p2Team: p2Team.map(p => ({ ...p })),
      p1Alive: p1Team.map(p => window.SelectUI.deepClonePokemon(p)),
      p2Alive: p2Team.map(p => window.SelectUI.deepClonePokemon(p)),
      activeP1: null,
      activeP2: null,
      p1Name: '宠物小精灵训练师 - 超',
      p2Name: '宠物小精灵训练师 - 图南',
      p1Gender: 'male',
      p2Gender: 'female',
      battleCount: 0,
      weather: null,
    };

    this.screen.classList.remove('active');
    const betweenScreen = document.getElementById('between-screen');
    betweenScreen.style.display = 'flex';
    window.SelectUI.showBetweenScreen();
  },

  // 开始挑战战斗
  startChallengeBattle(team) {
    const mode = window.ModeUI.getMode();
    this.screen.classList.remove('active');

    // 锦标赛模式
    if (mode === 'tournament') {
      const playerNum = window.ModeUI.challengePlayer || 1;
      window.TournamentUI.startTournament(playerNum, team);
      return;
    }

    // 道馆模式: 生成馆主队伍后直接进入挑战
    if (mode === 'gym' && window.ModeUI.pendingGymLeader) {
      const gymLeader = window.ModeUI.pendingGymLeader;
      window.ModeUI.pendingGymLeader = null; // 清理临时变量

      const playerPower = window.GameData.getPlayerPowerTotal(team);
      const gymTeam = window.GameData.generateGymLeaderTeam(gymLeader, playerPower);
      if (!gymTeam || gymTeam.length === 0) {
        if (window.SelectUI) window.SelectUI.showToast('馆主队伍生成失败');
        return;
      }

      const npc = {
        trainer: gymLeader,
        difficulty: 'hard',
        team: gymTeam,
        alive: gymTeam.map(p => JSON.parse(JSON.stringify(p))),
        currentNPC: null,
        defeated: false,
      };

      window.ChallengeMode._buildChallengeState('gym', team, [npc]);
      window.ChallengeUI.showChallengeBetweenScreen();
      return;
    }

    // 四天王/小茂模式: 生成对手队伍后进入挑战
    if (mode === 'elitefour' && window.ModeUI.pendingEliteFour) {
      const pending = window.ModeUI.pendingEliteFour;
      window.ModeUI.pendingEliteFour = null; // 清理临时变量

      const playerPower = window.GameData.getPlayerPowerTotal(team);
      let npcTeam, trainerDef;

      if (pending.isRival) {
        npcTeam = window.GameData.generateRivalTeam(playerPower);
        trainerDef = window.GameData.RIVAL;
      } else {
        const eliteMember = window.GameData.ELITE_FOUR.find(e => e.sprite === pending.sprite);
        npcTeam = window.GameData.generateEliteFourTeam(eliteMember, playerPower);
        trainerDef = eliteMember;
      }

      const npc = {
        trainer: trainerDef,
        difficulty: 'hard',
        team: npcTeam,
        alive: npcTeam.map(p => JSON.parse(JSON.stringify(p))),
        currentNPC: null,
        defeated: false,
      };

      window.ChallengeMode._buildChallengeState(pending.isRival ? 'rival' : 'elitefour', team, [npc]);
      window.ChallengeUI.showChallengeBetweenScreen();
      return;
    }

    // 普通训练家模式
    window.ChallengeUI.startChallengeFlow(mode, team);
  },
};

window.TeamShowcaseUI = TeamShowcaseUI;
