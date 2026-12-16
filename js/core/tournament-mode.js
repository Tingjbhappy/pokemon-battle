// === 锦标赛模式管理器 ===
// 16人单淘汰赛，每轮BO3（先2胜晋级），轮内和轮间都回满血

var TournamentMode = {
  state: null,  // 锦标赛状态

  // 启动锦标赛
  start(playerTeam, playerNum) {
    const TD = window.TournamentData;
    const participants = TD.generateParticipants(playerTeam, playerNum);
    const bracket = TD.buildBracket(participants);

    const playerNames = { 1: '玩家1 · 超', 2: '玩家2 · 图南' };

    this.state = {
      participants,       // 16位参赛选手
      bracket,           // 赛程树（4轮）
      currentRound: 0,   // 当前轮次索引（0=十六强）
      playerNum,
      playerName: playerNames[playerNum] || '挑战者',
      // 玩家队伍（深拷贝，锦标赛中不修改原始数据）
      // playerTeam 与 playerAlive 共享同一批对象引用 —— HP/状态变化自动同步
      playerTeam: playerTeam.map(p => JSON.parse(JSON.stringify(p))),
      playerAlive: null, // 下面赋值
      // 当前对战的match索引（玩家所在的match）
      playerMatchIdx: 0,
      // BO3状态
      bo3: {
        playerWins: 0,
        opponentWins: 0,
        opponent: null,    // 当前对手（participants中的对象）
        battleCount: 0,    // 当前BO3已进行的场次数
        _roundStarted: false, // 本轮BO3是否已开始（用于赛程图按钮显示）
      },
      activePlayer: null,
      activeNPC: null,
      battleCount: 0,    // 总战斗场次
      finished: false,
      champion: null,    // 最终冠军
      // 每轮的模拟结果（延迟到轮结束一起展示）
      pendingSimResults: [],
    };

    // playerAlive 与 playerTeam 共享引用
    this.state.playerAlive = this.state.playerTeam;

    // 找到玩家所在的match索引
    this._findPlayerMatch();
    return this.state;
  },

  // 找到玩家在当前轮次中的match索引
  _findPlayerMatch() {
    const state = this.state;
    const round = state.bracket[state.currentRound];
    for (let i = 0; i < round.matches.length; i++) {
      const m = round.matches[i];
      const p1 = this._getMatchParticipant(m, 0, i, state.currentRound);
      const p2 = this._getMatchParticipant(m, 1, i, state.currentRound);
      if ((p1 && p1.isPlayer) || (p2 && p2.isPlayer)) {
        state.playerMatchIdx = i;
        // 设置当前对手
        if (p1 && p1.isPlayer) {
          state.bo3.opponent = p2;
        } else {
          state.bo3.opponent = p1;
        }
        return;
      }
    }
    state.playerMatchIdx = -1;
    state.bo3.opponent = null;
  },

  // 获取match中的参赛选手（支持从上一轮继承）
  // roundIdx: 该match所在的轮次索引
  _getMatchParticipant(match, slot, matchIdx, roundIdx) {
    const state = this.state;
    if (roundIdx === undefined) roundIdx = state.currentRound;
    if (roundIdx === 0) {
      // 第一轮直接用索引
      const idx = slot === 0 ? match.p1Idx : match.p2Idx;
      return state.participants[idx];
    }
    // 后续轮次：从上一轮的胜者继承
    const fromMatch = slot === 0 ? match.p1FromMatch : match.p2FromMatch;
    if (fromMatch === null || fromMatch === undefined) return null;
    const prevRound = state.bracket[roundIdx - 1];
    const prevMatch = prevRound.matches[fromMatch];
    if (prevMatch.winner === null) return null;
    return this._resolveWinner(prevMatch, fromMatch, roundIdx - 1);
  },

  // 解析match的胜者对应的participant
  // roundIdx: 该match所在的轮次索引
  _resolveWinner(match, matchIdx, roundIdx) {
    const state = this.state;
    if (roundIdx === undefined) roundIdx = state.currentRound;
    if (roundIdx === 0) {
      // 第一轮：winner是0或1，对应p1Idx/p2Idx
      const idx = match.winner === 0 ? match.p1Idx : match.p2Idx;
      return state.participants[idx];
    }
    // 后续轮次：需要递归找到原始participant
    const winnerSlot = match.winner; // 0或1
    const fromMatch = winnerSlot === 0 ? match.p1FromMatch : match.p2FromMatch;
    if (fromMatch === null || fromMatch === undefined) return null;
    const prevRound = state.bracket[roundIdx - 1];
    const prevMatch = prevRound.matches[fromMatch];
    if (prevMatch.winner === null) return null;
    return this._resolveWinner(prevMatch, fromMatch, roundIdx - 1);
  },

  // 获取玩家当前对手
  getCurrentOpponent() {
    return this.state.bo3.opponent;
  },

  // 模拟当前轮次中所有非玩家场次
  // 同步推进：模拟NPC场次直到全部完成（玩家晋级后调用）
  // 每场次逐格推进（0-0 → 1-0 → 2-0），保证比分与玩家同步展示
  simulateRemainingNPCMatches() {
    const state = this.state;
    const round = state.bracket[state.currentRound];
    let guard = 0;

    // 循环直到所有NPC场次分出胜负（每轮循环推进一格）
    while (guard++ < 200) {
      let allDone = true;
      for (let i = 0; i < round.matches.length; i++) {
        if (i === state.playerMatchIdx) continue;
        const match = round.matches[i];
        if (match.winner === null) { allDone = false; break; }
      }
      if (allDone) break;

      // 推进一格
      const res = this._stepNPCMatch();
      if (!res) break;
    }
    return true;
  },

  // 推进一格：模拟NPC场次中的一场（与玩家每场战斗同步）
  // 返回本场模拟结果（用于即时展示）
  simulateOneNPCMatch() {
    return this._stepNPCMatch();
  },

  // 内部：随机选取一个未结束的NPC场次，推进一格比分
  _stepNPCMatch() {
    const state = this.state;
    const round = state.bracket[state.currentRound];

    // 收集所有未结束的NPC场次
    const pending = [];
    for (let i = 0; i < round.matches.length; i++) {
      if (i === state.playerMatchIdx) continue;
      const match = round.matches[i];
      if (match.winner === null) pending.push({ match, idx: i });
    }
    if (pending.length === 0) return null;

    // 随机选一个推进
    const pick = pending[Math.floor(Math.random() * pending.length)];
    const match = pick.match;
    const p1 = this._getMatchParticipant(match, 0, pick.idx, state.currentRound);
    const p2 = this._getMatchParticipant(match, 1, pick.idx, state.currentRound);
    if (!p1 || !p2) return null;

    // 按强度计算本场胜率
    const power1 = window.TournamentData.calcTeamPower(p1.team);
    const power2 = window.TournamentData.calcTeamPower(p2.team);
    const p1WinRate = power1 / (power1 + power2);

    // 推进一格
    if (Math.random() < p1WinRate) {
      match.p1Wins++;
    } else {
      match.p2Wins++;
    }
    match.simulated = true;

    // 达到2胜则分出胜负
    let winnerIdx = null;
    if (match.p1Wins >= 2) winnerIdx = 0;
    else if (match.p2Wins >= 2) winnerIdx = 1;
    match.winner = winnerIdx;

    return {
      matchIdx: pick.idx,
      p1Name: p1.name,
      p2Name: p2.name,
      p1Sprite: p1.sprite,
      p2Sprite: p2.sprite,
      winnerName: winnerIdx === 0 ? p1.name : (winnerIdx === 1 ? p2.name : null),
      winnerSprite: winnerIdx === 0 ? p1.sprite : (winnerIdx === 1 ? p2.sprite : null),
      p1Wins: match.p1Wins,
      p2Wins: match.p2Wins,
    };
  },

  // 开始玩家的一场战斗（BO3中的一场）
  startPlayerBattle() {
    const state = this.state;
    const opponent = state.bo3.opponent;
    if (!opponent || !state.activePlayer) return;

    // 重置本场战斗的防重复标记
    state.bo3._battleProcessed = false;

    // 兜底：确保对手有 alive 字段
    if (!Array.isArray(opponent.alive)) {
      opponent.alive = Array.isArray(opponent.team) ? opponent.team : [];
    }

    // NPC自动选派精灵（若场间界面已选派则沿用，保持界面与实际战斗一致）
    const npcAlive = opponent.alive.filter(p => p.currentHP > 0);
    if (npcAlive.length === 0) return;
    if (!state.activeNPC || state.activeNPC.currentHP <= 0) {
      state.activeNPC = npcAlive[Math.floor(Math.random() * npcAlive.length)];
    }

    // 设置gameState供BattleController使用
    window.gameState = {
      p1Team: state.playerTeam,
      p2Team: opponent.team,
      p1Alive: state.playerAlive,
      p2Alive: opponent.alive,
      activeP1: state.activePlayer,
      activeP2: state.activeNPC,
      p1Name: state.playerName,
      p2Name: opponent.name,
      p1Gender: 'male',
      p2Gender: 'male',
      p2Sprite: opponent.sprite,
      battleCount: state.battleCount,
      weather: null,
      isChallengeMode: true,
      isTournament: true,
    };

    // 隐藏所有界面层，准备演出战斗画面
    this.battleScreen = document.getElementById('battle-scene');
    this.betweenScreen = document.getElementById('between-screen');
    if (this.betweenScreen) this.betweenScreen.style.display = 'none';
    // 锦标赛场间页是动态创建的 #tournament-screen，需要移除
    const tScreen = document.getElementById('tournament-screen');
    if (tScreen) tScreen.remove();
    const tResult = document.getElementById('tournament-result-screen');
    if (tResult) tResult.remove();
    // 关闭结算遮罩（若上一场残留）
    const overlay = document.getElementById('result-overlay');
    if (overlay) { overlay.style.display = 'none'; overlay.classList.remove('show'); }
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));

    // 显示战斗场景（#battle-scene 是 .screen 类，靠内联 display 显���）
    if (this.battleScreen) this.battleScreen.style.display = 'flex';

    window.BattleController.startBattle(state.activePlayer, state.activeNPC, null);
  },

  // 战斗结束回调（由ChallengeUI或TournamentUI调用）
  // 赛制：BO3（三局两胜），每局需打倒对方全部精灵才算赢一局
  //   一只精灵倒下 → 回场间换人继续（不更新BO3比分）
  //   一方全部精灵倒下 → 该局结束，更新BO3比分；局间回满血
  onBattleEnd(winner) {
    const state = this.state;
    const bo3 = state.bo3;

    // 防重复调用：同一场1v1只结算一次
    if (bo3._battleProcessed) return;
    bo3._battleProcessed = true;

    state.battleCount++;
    bo3.battleCount++;

    // 清除天气
    state.weather = null;

    // Mega精灵战后恢复原形态
    if (state.activePlayer && state.activePlayer.isMega) {
      const megaPkm = state.activePlayer;
      const originalPkm = megaPkm._originalPokemon;
      if (originalPkm) {
        const idx = state.playerAlive.findIndex(p => p === megaPkm || (p.isMega && p._originalPokemon === originalPkm));
        if (idx >= 0) {
          const restored = JSON.parse(JSON.stringify(originalPkm));
          restored.currentHP = 0;
          restored.status = null;
          restored.statStages = { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, evasion: 0 };
          restored.flinched = false;
          restored.protected = false;
          restored.rechargeTurns = 0;
          restored.twoTurnMove = null;
          restored.lockedOn = false;
          restored.trapped = 0;
          restored.trappedBy = null;
          restored.disableMove = null;
          restored.disableTurns = 0;
          state.playerAlive[idx] = restored;
          // playerTeam 与 playerAlive 可能是同一数组（共享引用），需按索引同步
          if (state.playerTeam !== state.playerAlive) {
            const teamIdx = state.playerTeam.findIndex(p => p === megaPkm || (p.isMega && p._originalPokemon === originalPkm));
            if (teamIdx >= 0) state.playerTeam[teamIdx] = restored;
          }
        }
      }
      state.activePlayer = null;
    }

    // 玩家精灵失败后清空 activePlayer（下一轮场间重新选派）
    if (state.activePlayer && state.activePlayer.currentHP <= 0) {
      state.activePlayer = null;
    }

    // NPC精灵失败后清空 activeNPC（下一轮场间重新选派）
    if (state.activeNPC && state.activeNPC.currentHP <= 0) {
      state.activeNPC = null;
    }

    // 判断是否一方全部精灵倒下（即该局结束）
    const playerAliveCount = state.playerAlive.filter(p => p.currentHP > 0).length;
    const opponentAliveCount = bo3.opponent.alive.filter(p => p.currentHP > 0).length;

    if (playerAliveCount === 0 || opponentAliveCount === 0) {
      // === 该局结束：更新BO3比分 ===
      const playerWon = opponentAliveCount === 0 && playerAliveCount > 0;
      // 双方同时全灭（draw）算对方赢
      const playerWonRound = playerWon && !(playerAliveCount === 0 && opponentAliveCount === 0);

      if (playerWonRound) {
        bo3.playerWins++;
      } else {
        bo3.opponentWins++;
      }

      // 实时同步比分到赛程图的match（让赛程图页面显示最新比分）
      this._syncMatchScore();

      // BO3结束（先2胜）
      if (bo3.playerWins >= 2 || bo3.opponentWins >= 2) {
        // BO3 期间不再推进 NPC 场次（_onBO3End 内部会统一模拟）
        this._onBO3End();
        return;
      }

      // BO3 未结束：局间回满血，准备下一局
      this._healAll();
      // 重置双方 active 精灵（新一局重新选派）
      state.activePlayer = null;
      state.activeNPC = null;
      // 重置道具使用标记（新一局可用道具）
      if (window.ChallengeUI) window.ChallengeUI._itemUsedThisBattle = false;
      // 同步推进一格NPC场次（与玩家每局对应）
      const simResult = this.simulateOneNPCMatch();
      state.lastSimResult = simResult;
      // 标记需要显示场间界面（由 TournamentUI 处理）
      bo3._roundJustEnded = true;
    }
    // 否则：只是子战斗内一只精灵倒下，不更新BO3比分，不推进NPC场次，直接回场间换人
  },

  // 实时同步玩家场次比分到赛程图（BO3未结束时也能显示最新比分）
  _syncMatchScore() {
    const state = this.state;
    if (!state) return;
    const round = state.bracket[state.currentRound];
    if (!round) return;
    const match = round.matches[state.playerMatchIdx];
    if (!match) return;
    match.p1Wins = state.bo3.playerWins;
    match.p2Wins = state.bo3.opponentWins;
    match.simulated = false;
  },

  // BO3结束处理
  _onBO3End() {
    const state = this.state;
    const bo3 = state.bo3;
    const playerWon = bo3.playerWins >= 2;
    const round = state.bracket[state.currentRound];
    const match = round.matches[state.playerMatchIdx];

    // 记录玩家场次结果
    match.p1Wins = bo3.playerWins;
    match.p2Wins = bo3.opponentWins;
    match.simulated = false; // 玩家场次不是模拟的

    if (playerWon) {
      match.winner = 0; // 玩家在slot 0
      // 玩家晋级 → 补完本轮所有剩余NPC场次，以便进入下一轮
      this.simulateRemainingNPCMatches();
    } else {
      match.winner = 1; // 对手在slot 1
      // 玩家被淘汰
      state.finished = true;
      state.champion = null;
      // 淘汰时也补完本轮剩余NPC场次（展示完整结果）
      this.simulateRemainingNPCMatches();
    }
  },

  // 回满血（所有精灵HP全恢复，清除状态）
  _healAll() {
    const state = this.state;
    state.playerAlive.forEach(p => {
      p.currentHP = p.stats.maxHP;
      p.status = null;
      p.statStages = { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, evasion: 0 };
      p.flinched = false;
      p.protected = false;
      p.rechargeTurns = 0;
      p.twoTurnMove = null;
      p.lockedOn = false;
      p.trapped = 0;
      p.trappedBy = null;
      p.disableMove = null;
      p.disableTurns = 0;
    });
    // 对手也回满血
    if (state.bo3.opponent) {
      state.bo3.opponent.alive.forEach(p => {
        p.currentHP = p.stats.maxHP;
        p.status = null;
        p.statStages = { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, evasion: 0 };
        p.flinched = false;
        p.protected = false;
        p.rechargeTurns = 0;
        p.twoTurnMove = null;
        p.lockedOn = false;
        p.trapped = 0;
        p.trappedBy = null;
        p.disableMove = null;
        p.disableTurns = 0;
      });
    }
  },

  // 进入下一轮
  advanceToNextRound() {
    const state = this.state;
    // 轮间回满血
    this._healAll();

    // 重置BO3状态
    state.bo3 = {
      playerWins: 0,
      opponentWins: 0,
      opponent: null,
      battleCount: 0,
      _roundStarted: false, // 本轮BO3是否已开始（用于赛程图按钮显示）
    };
    state.activePlayer = null;
    state.activeNPC = null;
    state.pendingSimResults = [];

    state.currentRound++;
    if (state.currentRound >= state.bracket.length) {
      // 所有轮次完成
      state.finished = true;
      state.champion = state.participants[0].isPlayer ? state.participants[0] : null;
      return false;
    }

    // 找到下一轮中玩家所在的match
    this._findPlayerMatch();

    // 如果玩家在下一轮没有找到match（被淘汰），结束
    if (state.playerMatchIdx < 0) {
      state.finished = true;
      return false;
    }

    // 进入下一轮 → 直接模拟出该轮所有NPC对战结果
    this.simulateRemainingNPCMatches();

    return true;
  },

  // 判断玩家是否被淘汰
  isPlayerEliminated() {
    const state = this.state;
    if (state.finished) return state.champion === null || !state.champion.isPlayer;
    const round = state.bracket[state.currentRound];
    const match = round.matches[state.playerMatchIdx];
    if (match.winner === null) return false;
    return match.winner !== 0; // 玩家在slot 0
  },

  // 判断玩家是否是冠军
  isPlayerChampion() {
    return this.state.finished && this.state.champion && this.state.champion.isPlayer;
  },

  // 判断当前轮次是否完成（所有match都有winner）
  isCurrentRoundComplete() {
    const round = this.state.bracket[this.state.currentRound];
    return round.matches.every(m => m.winner !== null);
  },

  // 获取当前轮次名称
  getCurrentRoundName() {
    return window.TournamentData.getRoundName(this.state.currentRound + 1);
  },

  // 获取比赛进度文本
  getProgressText() {
    const state = this.state;
    const totalRounds = state.bracket.length;
    return `第${state.currentRound + 1}/${totalRounds}轮 · ${this.getCurrentRoundName()}`;
  },

  // 获取难度标签（用于UI显示）
  getDifficultyLabel() {
    return '锦标赛';
  },

  // 获取当前NPC（兼容ChallengeUI接口）
  getCurrentNPC() {
    const state = this.state;
    if (!state || !state.bo3 || !state.bo3.opponent) return null;
    const opp = state.bo3.opponent;
    return {
      trainer: { sprite: opp.sprite, name: opp.name, typePref: opp.typePref },
      difficulty: 'hard',
      team: opp.team,
      alive: opp.alive,
      currentNPC: state.activeNPC,
      defeated: false,
    };
  },

  // 兼容 ChallengeMode.getGameStateForBattle
  getGameStateForBattle() {
    return window.gameState;
  },

  // 重置
  reset() {
    this.state = null;
  },
};

window.TournamentMode = TournamentMode;
