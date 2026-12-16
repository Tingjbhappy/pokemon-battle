// === 挑战模式管理器 ===
// 管理「挑战普通训练家」模式的连续战斗流程

var ChallengeMode = {
  // 模式状态
  mode: null,           // 'trainer' | 'gym' | 'elite' | 'pvp'
  challengeState: null,  // 当前挑战流程状态

  // 初始化挑战模式（原方法，保留兼容）
  startChallenge(mode, playerTeam) {
    this.mode = mode;
    const playerPower = window.GameData.getPlayerPowerTotal(playerTeam);

    if (mode === 'trainer') {
      const trainers = window.GameData.pickRandomTrainers(3);
      const difficulties = ['easy', 'normal', 'hard'];

      const npcs = trainers.map((trainerDef, i) => {
        const team = window.GameData.generateNPCTeam(trainerDef, difficulties[i], playerPower);
        return {
          trainer: trainerDef,
          difficulty: difficulties[i],
          team: team,
          alive: team.map(p => JSON.parse(JSON.stringify(p))),
          currentNPC: null,
          defeated: false
        };
      });

      this._buildChallengeState(mode, playerTeam, npcs);
    }
  },

  // 使用预生成的训练家信息初始化挑战
  startChallengeWithPreview(mode, playerTeam, previewNPCs, playerPower) {
    this.mode = mode;

    if (mode === 'trainer' && previewNPCs) {
      // 直接使用预生成的队伍，不再重新生成
      const npcs = previewNPCs.map((preview) => {
        const team = preview.team;
        return {
          trainer: preview.trainer,
          difficulty: preview.difficulty,
          team: team,
          alive: team.map(p => JSON.parse(JSON.stringify(p))),
          currentNPC: null,
          defeated: false
        };
      });

      this._buildChallengeState(mode, playerTeam, npcs);
    }
  },

  // 构建挑战状态
  _buildChallengeState(mode, playerTeam, npcs) {
    const playerNum = (window.ModeUI && window.ModeUI.getChallengePlayer()) || 1;
    const playerNames = { 1: '玩家1 · 超', 2: '玩家2 · 图南' };

    this.challengeState = {
      mode: mode,
      npcs: npcs,
      currentNPCIndex: 0,
      playerTeam: playerTeam.map(p => ({ ...p })),
      playerAlive: playerTeam.map(p => JSON.parse(JSON.stringify(p))),
      activePlayer: null,
      activeNPC: null,
      battleCount: 0,
      playerName: playerNames[playerNum] || '挑战者',
      playerNum: playerNum,
      totalBattles: npcs.length,
      victories: 0,
    };
  },

  // 获取当前NPC
  getCurrentNPC() {
    if (!this.challengeState) return null;
    const state = this.challengeState;
    return state.npcs[state.currentNPCIndex];
  },

  // 获取难度显示名
  getDifficultyLabel(diff) {
    const labels = { easy: '简单', normal: '普通', hard: '困难' };
    return labels[diff] || diff;
  },

  // 进入下一个NPC
  advanceToNextNPC() {
    const state = this.challengeState;
    state.currentNPCIndex++;
    state.activePlayer = null;
    state.activeNPC = null;
    return state.currentNPCIndex < state.npcs.length;
  },

  // 检查当前NPC是否被击败
  isCurrentNPCDefeated() {
    const npc = this.getCurrentNPC();
    if (!npc) return false;
    return npc.alive.every(p => p.currentHP <= 0);
  },

  // 检查玩家是否全军覆没
  isPlayerDefeated() {
    const state = this.challengeState;
    return state.playerAlive.every(p => p.currentHP <= 0);
  },

  // 检查所有NPC是否都被击败（不看索引，避免最后一个NPC击败后索引未递增导致误判失败）
  areAllNPCsDefeated() {
    const state = this.challengeState;
    if (!state.npcs || state.npcs.length === 0) return false;
    return state.npcs.every(npc => npc.defeated || npc.alive.every(p => p.currentHP <= 0));
  },

  // 检查整个挑战是否结束
  isChallengeOver() {
    const state = this.challengeState;
    if (this.isPlayerDefeated()) return true;
    return state.currentNPCIndex >= state.npcs.length;
  },

  // 获取挑战结果
  getChallengeResult() {
    const state = this.challengeState;
    const playerDefeated = this.isPlayerDefeated();
    // 所有NPC都被击败才算胜利（不能依赖 currentNPCIndex 是否越界）
    const allNPCsDefeated = this.areAllNPCsDefeated();
    const npcsDefeated = state.npcs.filter(npc =>
      npc.defeated || npc.alive.every(p => p.currentHP <= 0)
    ).length;

    return {
      victory: allNPCsDefeated && !playerDefeated,
      npcsDefeated: npcsDefeated,
      totalNPCs: state.npcs.length,
      battlesPlayed: state.battleCount,
      playerTeam: state.playerTeam,
    };
  },

  // 记录战斗结果到数据库
  recordChallengeResult() {
    const state = this.challengeState;
    const result = this.getChallengeResult();

    // 记录每只存活的玩家宝可梦胜场
    if (result.victory) {
      const survivorIds = state.playerAlive
        .filter(p => p.currentHP > 0)
        .map(p => p.id);
      window.GameData.recordWin(survivorIds);

      // 道馆挑战成功 → 授予徽章
      if (state.mode === 'gym') {
        const npc = state.npcs[0];
        if (npc && npc.trainer.badge) {
          window.GameData.grantBadge(state.playerNum, npc.trainer.badge);
        }
      }

      // 四天王挑战成功 → 记录击败进度
      if (state.mode === 'elitefour') {
        const npc = state.npcs[0];
        if (npc) {
          window.GameData.recordEliteFourDefeat(state.playerNum, npc.trainer.name);
        }
      }

      // 小茂挑战成功 → 记录通关
      if (state.mode === 'rival') {
        window.GameData.recordRivalDefeat(state.playerNum);
        // 首次击败小茂 → 获得巅峰冠军凭证×3（可参加3次锦标赛）
        const hasCredential = window.GameData.getItemCount(state.playerNum, 'champion_credential');
        if (hasCredential === 0) {
          window.GameData.addItem(state.playerNum, 'champion_credential', 3);
        }
      }
    }

    // 记录战斗历史
    window.GameData.addRecord({
      mode: state.mode,
      result: result.victory ? 'win' : 'lose',
      playerTeam: state.playerTeam.map(p => ({
        id: p.id, name: p.name, tier: window.GameData.getTier(p)
      })),
      npcsDefeated: result.npcsDefeated,
      totalNPCs: result.totalNPCs,
      battlesPlayed: result.battlesPlayed,
      playerName: state.playerName,
      npcName: state.npcs[0]?.trainer?.name,
      npcSprite: state.npcs[0]?.trainer?.sprite,
    });
  },

  // 重置
  reset() {
    this.mode = null;
    this.challengeState = null;
  },

  // NPC自动选派下一只宝可梦（失败后随机选剩余的）
  pickNextNPCPokemon() {
    const npc = this.getCurrentNPC();
    if (!npc) return null;

    const alive = npc.alive.filter(p => p.currentHP > 0);
    if (alive.length === 0) return null;

    // 随机选一只存活的
    const pick = alive[Math.floor(Math.random() * alive.length)];
    npc.currentNPC = pick;
    return pick;
  },

  // 获取gameState兼容的战斗状态
  getGameStateForBattle() {
    const state = this.challengeState;
    const npc = this.getCurrentNPC();
    return {
      p1Team: state.playerTeam,
      p2Team: npc.team,
      p1Alive: state.playerAlive,
      p2Alive: npc.alive,
      activeP1: state.activePlayer,
      activeP2: npc.currentNPC,
      p1Name: state.playerName,
      p2Name: npc.trainer.name,
      p1Gender: 'male',
      p2Gender: 'male',
      p2Sprite: npc.trainer.sprite,
      battleCount: state.battleCount,
      weather: null,
      isChallengeMode: true,
    };
  },
};

window.ChallengeMode = ChallengeMode;
