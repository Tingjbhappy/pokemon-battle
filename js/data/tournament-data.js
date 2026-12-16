// === 锦标赛数据模块 ===
// 16人单淘汰赛赛程树生成、选手池、模拟对战

var TournamentData = {
  // 选手来源优先级：小茂 > 四天王 > 道馆馆主 > 困难普通训练师
  // 玩家作为种子选手固定在位置0

  // 构造参赛者对象
  // team 与 alive 共享同一批精灵对象引用 —— 战斗中的HP/状态变化自动同步
  _makeParticipant(def) {
    const team = (def.team || []).map(p => JSON.parse(JSON.stringify(p)));
    return {
      id: def.id,
      name: def.name,
      sprite: def.sprite,
      typePref: def.typePref,
      category: def.category,
      team: team,
      alive: team,
      isPlayer: !!def.isPlayer,
    };
  },

  // 生成16人参赛选手列表
  // 返回: [{ id, name, sprite, typePref, category, team, alive, isPlayer }]
  generateParticipants(playerTeam, playerNum) {
    const GD = window.GameData;
    const participants = [];

    // 玩家（种子选手，位置0）
    const playerNames = { 1: '玩家1 · 超', 2: '玩家2 · 图南' };
    participants.push(this._makeParticipant({
      id: 'player',
      name: playerNames[playerNum] || '挑战者',
      sprite: playerNum === 1 ? 'trainer-male' : 'trainer-female',
      typePref: null,
      category: 'player',
      team: playerTeam,
      isPlayer: true,
    }));

    // 抽签池：道馆馆主(8)、四天王(4)、普通训练家(若干)
    // 玩家首轮避开四天王与小茂 —— 强敌集中在上半区（位置8-15）
    const gymLeaders = [...GD.GYM_LEADERS].sort(() => Math.random() - 0.5);
    const eliteFour = [...GD.ELITE_FOUR].sort(() => Math.random() - 0.5);
    const usedSprites = new Set([participants[0].sprite]);
    const normalPool = GD.NORMAL_TRAINERS
      .filter(t => !usedSprites.has(t.sprite))
      .sort(() => Math.random() - 0.5);

    // 上半区（位置1-7）：3位道馆馆主 + 4位困难训练家（玩家首轮对手）
    const upperHalf = [];
    for (let i = 0; i < 3; i++) {
      const g = gymLeaders[i];
      upperHalf.push(this._makeParticipant({
        id: g.sprite, name: g.name, sprite: g.sprite, typePref: g.typePref,
        category: 'gym', team: GD.generateGymLeaderTeam(g, 0),
      }));
    }
    for (let i = 0; i < 4 && normalPool.length > 0; i++) {
      const t = normalPool.shift();
      upperHalf.push(this._makeParticipant({
        id: t.sprite, name: t.name, sprite: t.sprite, typePref: t.typePref,
        category: 'trainer', team: GD.generateNPCTeam(t, 'hard', 0),
      }));
    }

    // 下半区（位置8-15）：小茂 + 4位四天王 + 剩余5位道馆馆主（首轮避开的强敌）
    const lowerHalf = [];
    lowerHalf.push(this._makeParticipant({
      id: 'rival', name: GD.RIVAL.name, sprite: GD.RIVAL.sprite, typePref: GD.RIVAL.typePref,
      category: 'rival', team: GD.generateRivalTeam(0),
    }));
    eliteFour.forEach(e => {
      lowerHalf.push(this._makeParticipant({
        id: e.sprite, name: e.name, sprite: e.sprite, typePref: e.typePref,
        category: 'elite4', team: GD.generateEliteFourTeam(e, 0),
      }));
    });
    for (let i = 3; i < gymLeaders.length && lowerHalf.length < 8; i++) {
      const g = gymLeaders[i];
      lowerHalf.push({
        id: g.sprite, name: g.name, sprite: g.sprite, typePref: g.typePref,
        category: 'gym', team: GD.generateGymLeaderTeam(g, 0), isPlayer: false,
      });
    }
    // 仍不足则用训练家补齐
    while (lowerHalf.length < 8 && normalPool.length > 0) {
      const t = normalPool.shift();
      lowerHalf.push(this._makeParticipant({
        id: t.sprite, name: t.name, sprite: t.sprite, typePref: t.typePref,
        category: 'trainer', team: GD.generateNPCTeam(t, 'hard', 0),
      }));
    }

    // 上半区内部打乱（玩家固定在位置0），下半区保持强敌分布后打乱
    const upperRest = upperHalf.sort(() => Math.random() - 0.5);
    const lowerShuffled = lowerHalf.sort(() => Math.random() - 0.5);

    return [...participants, ...upperRest, ...lowerShuffled];
  },

  // 构建16人单淘汰赛赛程树
  // bracket: [{ round, matches: [{ p1Idx, p2Idx, winner, p1Wins, p2Wins, simulated }] }]
  buildBracket(participants) {
    const rounds = [];
    // 第一轮：16人 → 8组对战
    const r1Matches = [];
    for (let i = 0; i < 16; i += 2) {
      r1Matches.push({
        p1Idx: i,
        p2Idx: i + 1,
        winner: null,
        p1Wins: 0,
        p2Wins: 0,
        simulated: false,
      });
    }
    rounds.push({ round: 1, name: '十六强', matches: r1Matches });

    // 后续轮次占位（胜者填入）
    for (let r = 2; r <= 4; r++) {
      const prevMatches = rounds[r - 2].matches;
      const matches = [];
      for (let i = 0; i < prevMatches.length; i += 2) {
        matches.push({
          p1Idx: null,  // 待定（上一轮胜者）
          p2Idx: null,
          winner: null,
          p1Wins: 0,
          p2Wins: 0,
          simulated: false,
          p1FromMatch: i,
          p2FromMatch: i + 1,
        });
      }
      const names = { 2: '八强', 3: '半决赛', 4: '决赛' };
      rounds.push({ round: r, name: names[r], matches });
    }

    return rounds;
  },

  // 模拟NPC对战（非玩家场次）
  // 根据队伍强度计算胜率，返回胜者索引和比分
  simulateMatch(p1, p2) {
    const power1 = this.calcTeamPower(p1.team);
    const power2 = this.calcTeamPower(p2.team);

    // 胜率：强度差越大越偏向强方
    const totalPower = power1 + power2;
    const p1WinRate = power1 / totalPower;

    // BO3：先取2胜
    let p1Wins = 0, p2Wins = 0;
    while (p1Wins < 2 && p2Wins < 2) {
      if (Math.random() < p1WinRate) {
        p1Wins++;
      } else {
        p2Wins++;
      }
    }

    const winnerIdx = p1Wins > p2Wins ? 0 : 1;
    return { winnerIdx, p1Wins, p2Wins };
  },

  // 计算队伍强度（种族值总和 × 等级系数）
  calcTeamPower(team) {
    if (!team || team.length === 0) return 0;
    return team.reduce((sum, p) => {
      const base = p.baseStats || { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };
      const bs = base.hp + base.atk + base.def + base.spa + base.spd + base.spe;
      const levelMult = (p.level || 70) / 70;
      return sum + bs * levelMult;
    }, 0);
  },

  // 获取立绘路径
  getPortrait(sprite) {
    // 玩家训练师
    if (sprite === 'trainer-male') return 'assets/trainers/trainer-male.png?v=2';
    if (sprite === 'trainer-female') return 'assets/trainers/trainer-female.png?v=2';
    return window.GameData.getNpcSprite(sprite);
  },

  // 轮次名称
  getRoundName(round) {
    const names = { 1: '十六强', 2: '八强', 3: '半决赛', 4: '决赛' };
    return names[round] || `第${round}轮`;
  },
};

window.TournamentData = TournamentData;
