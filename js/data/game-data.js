// === 数据层：战斗记录、精灵档位、NPC角色映射 ===

var GameData = {
  // ====== 1. 战斗记录（localStorage 持久化） ======
  RECORD_KEY: 'pokemon_battle_records',
  WIN_KEY: 'pokemon_win_counts',
  BADGE_KEY: 'pokemon_badges',           // 徽章记录: { playerNum: [badgeName, ...] }
  CHALLENGE_KEY: 'pokemon_challenge_progress',  // 挑战进度: { playerNum: { elite4Defeated: [...], rivalDefeated: bool } }
  EXP_KEY: 'pokemon_exp_data',              // 经验数据: { "playerNum-pokemonId": expValue }
  EVO_DECLINE_KEY: 'pokemon_evo_declined',   // 已拒绝进化: { "playerNum-pokemonId": declinedExpAt }
  EVO_DONE_KEY: 'pokemon_evo_done',          // 已进化完成: { "playerNum-oldId": newId }
  ITEM_KEY: 'pokemon_items',                 // 道具背包: { playerNum: { itemId: count } }

  // ====== 经验系统 ======

  // 获取某玩家某只精灵的累积经验
  getExp(playerNum, pokemonId) {
    try {
      const all = JSON.parse(localStorage.getItem(this.EXP_KEY) || '{}');
      const key = `${playerNum}-${pokemonId}`;
      return all[key] || 0;
    } catch { return 0; }
  },

  // 设置经验值（取较大值，避免覆盖已有的更高经验）
  // skipUpload: 批量操作时跳过上传，由调用方统一上传
  setExp(playerNum, pokemonId, exp, skipUpload) {
    let all = {};
    try {
      all = JSON.parse(localStorage.getItem(this.EXP_KEY) || '{}');
      const key = `${playerNum}-${pokemonId}`;
      const newVal = Math.round(exp * 100) / 100; // 保留2位小数
      // 取较大值：防止任何场景下用低值覆盖已有的高经验（如云端同步后的一次性脚本）
      if (!(key in all) || newVal > all[key]) {
        all[key] = newVal;
        localStorage.setItem(this.EXP_KEY, JSON.stringify(all));
      }
    } catch (e) {
      console.warn('[DATA] 经验本地保存失败:', e);
    }
    if (!skipUpload) {
      // 同步到云端数据库（独立 try，避免本地异常阻断上传）
      try {
        if (window.TeamSync && window.TeamSync.uploadExpData) {
          window.TeamSync.uploadExpData(all);
        }
      } catch (e) {
        console.warn('[DATA] 经验上传失败:', e);
      }
    }
  },

  // 增加经验值
  addExp(playerNum, pokemonId, amount, skipUpload) {
    const current = this.getExp(playerNum, pokemonId);
    this.setExp(playerNum, pokemonId, current + amount, skipUpload);
    return current + amount;
  },

  // 战斗后批量发放经验给玩家队伍
  // mode: 'trainer'|'gym'|'elitefour'|'rival'|'pvp'
  // difficulty: 'easy'|'normal'|'hard'（仅trainer模式）
  // 返回 [{ pokemonId, name, expBefore, expAfter, canEvolve, evolution }] 
  grantBattleExp(playerNum, team, mode, difficulty) {
    const expTable = {
      trainer: { easy: 0.6, normal: 1.0, hard: 1.4 },
      gym: 2,
      elitefour: 2,
      rival: 5,
      pvp: 0.5,
    };
    let expAmount;
    if (mode === 'trainer') {
      expAmount = expTable.trainer[difficulty] || 0.5;
    } else {
      expAmount = expTable[mode] || 0.5;
    }

    const results = [];
    for (const p of team) {
      const expBefore = this.getExp(playerNum, p.id);
      // 批量操作：循环内只写本地不上传，循环结束后统一上传一次
      const expAfter = this.addExp(playerNum, p.id, expAmount, true);
      const evoData = window.PokemonData.EVOLUTION_DATA[p.id];
      // 检测是否本次新达到进化条件（跨越门槛 或 拒绝后经验再次增加达到新条件）
      const justReached = evoData && expAfter >= evoData.expLevel && expBefore < evoData.expLevel;
      // 如果之前拒绝了，且经验有增加，重新可进化
      const declined = this._getDeclinedList(playerNum);
      const wasDeclined = declined[String(p.id)] !== undefined && declined[String(p.id)] >= evoData?.expLevel;
      const expIncreasedAfterDecline = wasDeclined && expAfter > declined[String(p.id)];
      const canEvolve = justReached || expIncreasedAfterDecline;
      results.push({
        pokemonId: p.id,
        name: p.name,
        spriteId: p.spriteId,
        expBefore,
        expAfter,
        canEvolve,
        evolution: canEvolve ? evoData : null,
      });
    }
    // 批量操作结束，统一上传一次经验数据到云端
    try {
      const all = JSON.parse(localStorage.getItem(this.EXP_KEY) || '{}');
      if (window.TeamSync && window.TeamSync.uploadExpData) {
        window.TeamSync.uploadExpData(all);
      }
    } catch (e) {
      console.warn('[DATA] 批量经验上传失败:', e);
    }
    return results;
  },

  // 检查精灵是否可进化（经验达到门槛且未被拒绝或已进化）
  canEvolve(playerNum, pokemonId) {
    // 已进化过的形态不再提示进化（如绿毛虫→铁甲蛹后不再提示绿毛虫进化）
    if (this.getEvolvedTo(playerNum, pokemonId)) return false;
    const exp = this.getExp(playerNum, pokemonId);
    const evoData = window.PokemonData.EVOLUTION_DATA[pokemonId];
    if (!evoData || exp < evoData.expLevel) return false;
    // 检查是否已拒绝进化（拒绝时的经验值记录）
    const declined = this._getDeclinedList(playerNum);
    const declineKey = `${pokemonId}`;
    if (declined[declineKey] !== undefined && declined[declineKey] >= evoData.expLevel) {
      // 拒绝过且经验未再增加（拒绝时的经验 >= 当前门槛，但经验没变就不会再提示）
      // 只有当经验超过拒绝时的值时才重新可进化
      if (exp <= declined[declineKey]) return false;
    }
    return true;
  },

  // 获取已拒绝进化列表
  _getDeclinedList(playerNum) {
    try {
      const all = JSON.parse(localStorage.getItem(this.EVO_DECLINE_KEY) || '{}');
      return all[playerNum] || {};
    } catch { return {}; }
  },

  // 拒绝进化（记录拒绝时的经验值）
  declineEvolution(playerNum, pokemonId) {
    try {
      const all = JSON.parse(localStorage.getItem(this.EVO_DECLINE_KEY) || '{}');
      if (!all[playerNum]) all[playerNum] = {};
      all[playerNum][String(pokemonId)] = this.getExp(playerNum, pokemonId);
      localStorage.setItem(this.EVO_DECLINE_KEY, JSON.stringify(all));
      this._syncEvoData();
    } catch {}
  },

  // 上传进化数据（已进化+已拒绝）到云端
  _syncEvoData() {
    try {
      const done = JSON.parse(localStorage.getItem(this.EVO_DONE_KEY) || '{}');
      const declined = JSON.parse(localStorage.getItem(this.EVO_DECLINE_KEY) || '{}');
      const evoData = { done, declined };
      if (window.TeamSync && window.TeamSync.uploadEvoData) {
        window.TeamSync.uploadEvoData(evoData);
      }
    } catch {}
  },

  // 执行进化：替换队伍存储中的精灵ID
  evolvePokemon(playerNum, slot, oldId, newId) {
    const key = window.SelectUI.getPresetKey(playerNum, slot);
    const raw = localStorage.getItem(key);
    if (!raw) return false;
    try {
      const ids = JSON.parse(raw);
      const idx = ids.indexOf(oldId);
      if (idx === -1) return false;
      ids[idx] = newId;
      localStorage.setItem(key, JSON.stringify(ids));
      // 迁移经验数据到新形态
      const oldExp = this.getExp(playerNum, oldId);
      this.setExp(playerNum, newId, oldExp);
      // 清除旧形态的经验记录（避免旧id残留导致误判）
      try {
        const allExp = JSON.parse(localStorage.getItem(this.EXP_KEY) || '{}');
        delete allExp[`${playerNum}-${oldId}`];
        localStorage.setItem(this.EXP_KEY, JSON.stringify(allExp));
        // 同步到云端，确保云端也清除旧ID经验
        if (window.TeamSync && window.TeamSync.uploadExpData) {
          window.TeamSync.uploadExpData(allExp);
        }
      } catch {}
      // 记录「已进化」状态：oldId → newId，防止进化后重复提示
      try {
        const allDone = JSON.parse(localStorage.getItem(this.EVO_DONE_KEY) || '{}');
        if (!allDone[playerNum]) allDone[playerNum] = {};
        allDone[playerNum][String(oldId)] = newId;
        localStorage.setItem(this.EVO_DONE_KEY, JSON.stringify(allDone));
        // 上传进化状态到云端
        this._syncEvoData();
      } catch {}
      // 转移精灵归属：旧形态的归属转给新形态（保证新形态出现在玩家图鉴中）
      try {
        if (window.SelectUI && window.SelectUI.transferOwnership) {
          window.SelectUI.transferOwnership(oldId, newId);
        }
      } catch (e) {
        console.warn('[DATA] 进化时转移精灵归属失败:', e);
      }
      // 记录进化时的经验基线，防止迁移经验恰好≥新门槛时重复提醒进化
      // 机制与拒绝列表相同：只有经验超过基线时才再次提示进化
      const newEvoData = window.PokemonData.EVOLUTION_DATA[newId];
      if (newEvoData && oldExp >= newEvoData.expLevel) {
        const all = JSON.parse(localStorage.getItem(this.EVO_DECLINE_KEY) || '{}');
        if (!all[playerNum]) all[playerNum] = {};
        all[playerNum][String(newId)] = oldExp;
        localStorage.setItem(this.EVO_DECLINE_KEY, JSON.stringify(all));
      }
      // 清除旧形态的拒绝记录
      const allDecl = JSON.parse(localStorage.getItem(this.EVO_DECLINE_KEY) || '{}');
      if (allDecl[playerNum]) {
        delete allDecl[playerNum][String(oldId)];
        localStorage.setItem(this.EVO_DECLINE_KEY, JSON.stringify(allDecl));
      }
      // 同步进化数据到云端
      this._syncEvoData();
      return true;
    } catch { return false; }
  },

  // 检查某只精灵是否已经进化过（返回新形态id，未进化返回null）
  getEvolvedTo(playerNum, pokemonId) {
    try {
      const all = JSON.parse(localStorage.getItem(this.EVO_DONE_KEY) || '{}');
      const map = all[playerNum] || {};
      return map[String(pokemonId)] || null;
    } catch { return null; }
  },

  // 获取所有可进化的精灵（遍历玩家所有队伍）
  getEvolvablePokemon(playerNum) {
    const result = [];
    for (let slot = 0; slot < 3; slot++) {
      const key = window.SelectUI.getPresetKey(playerNum, slot);
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      try {
        const ids = JSON.parse(raw);
        for (const id of ids) {
          if (this.canEvolve(playerNum, id)) {
            const evoData = window.PokemonData.EVOLUTION_DATA[id];
            const targetData = window.PokemonData.POKEMON_DATA.find(d => d.id === evoData.to);
            result.push({
              oldId: id,
              newId: evoData.to,
              newName: targetData ? targetData.name : '?',
              slot,
              expLevel: evoData.expLevel,
            });
          }
        }
      } catch {}
    }
    return result;
  },

  // 获取所有战斗记录
  getRecords() {
    try {
      return JSON.parse(localStorage.getItem(this.RECORD_KEY) || '[]');
    } catch { return []; }
  },

  // 记录一场战斗结果
  // record = { date, mode, playerTeam:[ids], result, npcName?, npcSprite? }
  addRecord(record) {
    const records = this.getRecords();
    record.id = Date.now();
    record.date = new Date().toISOString();
    records.unshift(record);
    // 最多保留200条
    if (records.length > 200) records.length = 200;
    localStorage.setItem(this.RECORD_KEY, JSON.stringify(records));
    return record;
  },

  // 清空记录
  clearRecords() {
    localStorage.removeItem(this.RECORD_KEY);
  },

  // ====== 2. 精灵胜率统计 ======
  // 记录每只宝可梦的胜场（按id），同步到云端数据库
  recordWin(pokemonIds) {
    const wins = this.getWinCounts();
    for (const id of pokemonIds) {
      wins[id] = (wins[id] || 0) + 1;
    }
    localStorage.setItem(this.WIN_KEY, JSON.stringify(wins));
    // 同步到云端数据库
    if (window.TeamSync && window.TeamSync.uploadWinCounts) {
      window.TeamSync.uploadWinCounts(wins);
    }
  },

  getWinCounts() {
    try {
      return JSON.parse(localStorage.getItem(this.WIN_KEY) || '{}');
    } catch { return {}; }
  },

  // ====== 2b. 徽章与挑战进度数据库 ======
  // 获取所有玩家的徽章数据
  getAllBadges() {
    try {
      return JSON.parse(localStorage.getItem(this.BADGE_KEY) || '{}');
    } catch { return {}; }
  },

  // 获取指定玩家的徽章列表
  getBadges(playerNum) {
    const all = this.getAllBadges();
    return all[playerNum] || [];
  },

  // 授予玩家徽章
  grantBadge(playerNum, badgeName) {
    const all = this.getAllBadges();
    if (!all[playerNum]) all[playerNum] = [];
    if (!all[playerNum].includes(badgeName)) {
      all[playerNum].push(badgeName);
      localStorage.setItem(this.BADGE_KEY, JSON.stringify(all));
      // 同步上传到云端
      if (window.TeamSync && window.TeamSync.uploadBadges) {
        window.TeamSync.uploadBadges(all);
      }
    }
  },

  // 检查玩家是否拥有指定徽章
  hasBadge(playerNum, badgeName) {
    return this.getBadges(playerNum).includes(badgeName);
  },

  // 检查玩家是否已获得全部8个道馆徽章
  hasAllGymBadges(playerNum) {
    const badges = this.getBadges(playerNum);
    const required = this.GYM_LEADERS.map(g => g.badge);
    return required.every(b => badges.includes(b));
  },

  // 获取挑战进度
  getChallengeProgress(playerNum) {
    try {
      const all = JSON.parse(localStorage.getItem(this.CHALLENGE_KEY) || '{}');
      return all[playerNum] || { elite4Defeated: [], rivalDefeated: false };
    } catch { return { elite4Defeated: [], rivalDefeated: false }; }
  },

  // 记录四天王击败进度
  recordEliteFourDefeat(playerNum, eliteName) {
    const all = JSON.parse(localStorage.getItem(this.CHALLENGE_KEY) || '{}');
    if (!all[playerNum]) all[playerNum] = { elite4Defeated: [], rivalDefeated: false };
    if (!all[playerNum].elite4Defeated) all[playerNum].elite4Defeated = [];
    if (!all[playerNum].elite4Defeated.includes(eliteName)) {
      all[playerNum].elite4Defeated.push(eliteName);
      localStorage.setItem(this.CHALLENGE_KEY, JSON.stringify(all));
      // 上传挑战进度到云端
      if (window.TeamSync && window.TeamSync.uploadChallengeProgress) {
        window.TeamSync.uploadChallengeProgress(all);
      }
    }
  },

  // 记录小茂击败
  recordRivalDefeat(playerNum) {
    const all = JSON.parse(localStorage.getItem(this.CHALLENGE_KEY) || '{}');
    if (!all[playerNum]) all[playerNum] = { elite4Defeated: [], rivalDefeated: false };
    all[playerNum].rivalDefeated = true;
    localStorage.setItem(this.CHALLENGE_KEY, JSON.stringify(all));
    // 上传挑战进度到云端
    if (window.TeamSync && window.TeamSync.uploadChallengeProgress) {
      window.TeamSync.uploadChallengeProgress(all);
    }
  },

  // 检查四天王是否全部击败
  isAllEliteFourDefeated(playerNum) {
    const progress = this.getChallengeProgress(playerNum);
    const required = this.ELITE_FOUR.map(e => e.name);
    return required.every(n => progress.elite4Defeated.includes(n));
  },

  // ====== 道具背包系统 ======

  // 获取玩家所有道具 { itemId: count }
  getItems(playerNum) {
    const all = JSON.parse(localStorage.getItem(this.ITEM_KEY) || '{}');
    return all[String(playerNum)] || {};
  },

  // 获取玩家某道具数量
  getItemCount(playerNum, itemId) {
    return this.getItems(playerNum)[itemId] || 0;
  },

  // 上报道具增减增量到云端（获得 +N / 消耗 -N，带唯一 id 保证幂等）
  _syncItemDelta(playerNum, itemId, delta) {
    if (window.TeamSync && window.TeamSync.uploadItemDelta) {
      const event = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        p: String(playerNum),
        i: itemId,
        d: delta,
        t: Date.now(),
      };
      window.TeamSync.uploadItemDelta(event);
    }
  },

  // 增加道具（抽到时调用）
  addItem(playerNum, itemId, count) {
    count = count || 1;
    const all = JSON.parse(localStorage.getItem(this.ITEM_KEY) || '{}');
    if (!all[String(playerNum)]) all[String(playerNum)] = {};
    all[String(playerNum)][itemId] = (all[String(playerNum)][itemId] || 0) + count;
    localStorage.setItem(this.ITEM_KEY, JSON.stringify(all));
    this._syncItemDelta(playerNum, itemId, count);
    return all[String(playerNum)][itemId];
  },

  // 消耗道具（使用时调用）
  useItem(playerNum, itemId) {
    const all = JSON.parse(localStorage.getItem(this.ITEM_KEY) || '{}');
    if (!all[String(playerNum)] || !all[String(playerNum)][itemId]) return false;
    all[String(playerNum)][itemId]--;
    if (all[String(playerNum)][itemId] <= 0) {
      delete all[String(playerNum)][itemId];
    }
    localStorage.setItem(this.ITEM_KEY, JSON.stringify(all));
    this._syncItemDelta(playerNum, itemId, -1);
    return true;
  },

  // 使用道具效果：对指定精灵生效
  // pokemon: { currentHP, stats: { maxHP }, ... }
  // 返回 { success, healAmount, revived }
  applyItem(playerNum, itemId, pokemon) {
    const item = window.ItemData ? window.ItemData.getItem(itemId) : null;
    if (!item) return { success: false, reason: '未知道具' };

    const count = this.getItemCount(playerNum, itemId);
    if (count <= 0) return { success: false, reason: '道具不足' };

    let healed = false;
    let revived = false;
    let healAmount = 0;

    if (item.canRevive && pokemon.currentHP <= 0) {
      // 复活药剂：复活阵亡精灵
      healAmount = Math.floor(pokemon.stats.maxHP * item.healRatio);
      pokemon.currentHP = healAmount;
      if (pokemon.status) pokemon.status = null;
      revived = true;
      healed = true;
    } else if (!item.canRevive && pokemon.currentHP > 0) {
      // 恢复药：恢复存活精灵血量
      const maxHP = pokemon.stats.maxHP;
      if (pokemon.currentHP >= maxHP) {
        return { success: false, reason: '血量已满' };
      }
      healAmount = Math.floor(maxHP * item.healRatio);
      pokemon.currentHP = Math.min(maxHP, pokemon.currentHP + healAmount);
      healed = true;
    } else {
      return { success: false, reason: '此道具无法对该精灵使用' };
    }

    if (healed) {
      this.useItem(playerNum, itemId);
    }

    return { success: true, healAmount, revived, healed };
  },

  // ====== 3. 精灵档位划分（按种族值总和） ======
  // 总和 = hp + atk + def + spa + spd + spe
  // D: <= 290, C: 291~400, B: 401~500, A: 501~570, S: 571+
  TIER_THRESHOLDS: {
    D: 290,
    C: 400,
    B: 500,
    A: 570,
    S: 9999
  },

  getBaseStatTotal(baseStats) {
    return baseStats.hp + baseStats.atk + baseStats.def +
           baseStats.spa + baseStats.spd + baseStats.spe;
  },

  getTier(pokemonData) {
    const total = this.getBaseStatTotal(pokemonData.baseStats);
    if (total <= this.TIER_THRESHOLDS.D) return 'D';
    if (total <= this.TIER_THRESHOLDS.C) return 'C';
    if (total <= this.TIER_THRESHOLDS.B) return 'B';
    if (total <= this.TIER_THRESHOLDS.A) return 'A';
    return 'S';
  },

  // 获取所有精灵按档位分组
  getAllTiers() {
    const result = { D: [], C: [], B: [], A: [], S: [] };
    const all = window.PokemonData.POKEMON_DATA;
    for (const p of all) {
      const tier = this.getTier(p);
      result[tier].push(p.id);
    }
    return result;
  },

  // ====== 4. NPC角色映射 ======
  // 普通训练家：用于"挑战普通训练家"模式
  NORMAL_TRAINERS: [
    // 文件名(不带.png) → 训练家名 → 偏好属性
    { sprite: 'bug_catcher',     name: '捕虫少年',     typePref: 'Bug' },
    { sprite: 'youngster',       name: '短裤小子',     typePref: 'Normal' },
    { sprite: 'lass',            name: '迷你裙',       typePref: null },
    { sprite: 'camper',          name: '露营少年',     typePref: null },
    { sprite: 'picnicker',       name: '野餐女孩',     typePref: null },
    { sprite: 'swimmer_m',       name: '泳裤小伙子',   typePref: 'Water' },
    { sprite: 'swimmer_f',       name: '泳圈女孩',     typePref: 'Water' },
    { sprite: 'fisherman',       name: '垂钓者',       typePref: 'Water' },
    { sprite: 'bird_keeper',     name: '养鸟人',       typePref: 'Flying' },
    { sprite: 'hiker',           name: '登山男',       typePref: 'Rock' },
    { sprite: 'tamer',           name: '驯兽师',       typePref: null },
    { sprite: 'black_belt',      name: '空手道王',     typePref: 'Fighting' },
    { sprite: 'psychic_m',       name: '超能力者',     typePref: 'Psychic' },
    { sprite: 'psychic_f',       name: '超能力者',     typePref: 'Psychic' },
    { sprite: 'channeler',       name: '祈祷师',       typePref: 'Ghost' },
    { sprite: 'gentleman',       name: '绅士',         typePref: null },
    { sprite: 'beauty',          name: '大姐姐',       typePref: null },
    { sprite: 'maniac',          name: '怪兽狂',       typePref: null },
    { sprite: 'gambler',         name: '赌徒',         typePref: null },
    { sprite: 'super_nerd',      name: '理科男',       typePref: null },
    { sprite: 'guitarist',       name: '电气摇滚团',   typePref: 'Electric' },
    { sprite: 'electrician',     name: '电工大叔',     typePref: 'Electric' },
    { sprite: 'sailor',          name: '水手',         typePref: 'Water' },
    { sprite: 'biker',           name: '飙车族',       typePref: 'Poison' },
    { sprite: 'juggler',         name: '杂耍艺人',     typePref: null },
    { sprite: 'robber',          name: '打劫者',       typePref: null },
    { sprite: 'scientist',       name: '研究员',       typePref: 'Psychic' },
    { sprite: 'painter',         name: '画家',         typePref: null },
    { sprite: 'crush_girl',      name: '格斗女孩',     typePref: 'Fighting' },
    { sprite: 'crush_kin',       name: '格斗姐弟',     typePref: 'Fighting' },
    { sprite: 'cool_couple',     name: '精英情侣',     typePref: null },
    { sprite: 'cool_trainer_m',  name: '精英训练家',   typePref: null },
    { sprite: 'cool_trainer_f',  name: '精英训练家',   typePref: null },
    { sprite: 'swimmer_pair',    name: '海上姐弟',     typePref: 'Water' },
    { sprite: 'lovers',          name: '热恋情侣',     typePref: null },
    { sprite: 'bikini_lady',     name: '比基尼姐姐',   typePref: 'Water' },
    { sprite: 'ruin_maniac',     name: '遗迹迷',       typePref: 'Rock' },
    { sprite: 'aroma_lady',      name: '香氛姐姐',     typePref: 'Grass' },
    { sprite: 'twins',           name: '双胞胎',       typePref: null },
    { sprite: 'lady',            name: '千金小姐',     typePref: null },
    { sprite: 'poke_man',        name: '宝可梦培育家', typePref: null },
    { sprite: 'ranger_m',        name: '宝可梦巡护员', typePref: null },
    { sprite: 'ranger_f',        name: '宝可梦巡护员', typePref: null },
    // 火箭队
    { sprite: 'rocket_m',        name: '火箭队手下',   typePref: 'Dark' },
    { sprite: 'rocket_f',        name: '火箭队手下',   typePref: 'Dark' },
  ],

  // 道馆馆主
  GYM_LEADERS: [
    { sprite: 'brock',     name: '小刚',     typePref: 'Rock',       badge: 'boulder' },
    { sprite: 'misty',     name: '小霞',     typePref: 'Water',      badge: 'cascade' },
    { sprite: 'lt_surge',  name: '马志士',   typePref: 'Electric',   badge: 'thunder' },
    { sprite: 'erika',     name: '莉佳',     typePref: 'Grass',      badge: 'rainbow' },
    { sprite: 'koga',      name: '阿桔',     typePref: 'Poison',     badge: 'soul' },
    { sprite: 'sabrina',   name: '娜姿',     typePref: 'Psychic',    badge: 'marsh' },
    { sprite: 'blaine',    name: '夏伯',     typePref: 'Fire',       badge: 'volcano' },
    { sprite: 'giovanni',  name: '坂木',     typePref: 'Ground',     badge: 'earth' },
  ],

  // 四天王
  ELITE_FOUR: [
    { sprite: 'lorelei',   name: '科拿',     typePref: 'Ice' },
    { sprite: 'bruno',     name: '希巴',     typePref: 'Fighting' },
    { sprite: 'agatha',    name: '菊子',     typePref: 'Ghost' },
    { sprite: 'lance',     name: '阿渡',     typePref: 'Dragon' },
  ],

  // 最终对手：小茂（劲敌）
  RIVAL: {
    sprite: 'blue_3',
    name: '小茂',
    typePref: null,
  },

  // 道馆馆主固定队伍（火红叶绿原版配置，补全到6只）
  GYM_LEADER_TEAMS: {
    brock:    [74, 95, 28, 76, 108, 111],       // 小刚: 小拳石, 大岩蛇, 穿山王, 隆隆岩, 大舌头, 铁甲犀牛
    misty:    [120, 121, 73, 72, 119, 61],      // 小霞: 海星星, 宝石海星, 毒刺水母, 玛瑙水母, 金鱼王, 墨海马
    lt_surge: [26, 100, 25, 101, 82, 81],       // 马志士: 雷丘, 霹雳电球, 皮卡丘, 顽皮雷弹, 三合一磁怪, 小磁怪
    erika:    [71, 114, 69, 47, 102, 45],       // 莉佳: 大食花, 蔓藤怪, 喇叭芽, 派拉斯特, 蛋蛋, 霸王花
    koga:     [89, 110, 109, 88, 42, 48],       // 阿桔: 臭臭泥, 双弹瓦斯, 瓦斯弹, 臭泥, 大嘴蝠, 毛球
    sabrina:  [64, 65, 122, 97, 80, 63],        // 娜姿: 勇基拉, 胡地, 魔墙人偶, 引梦貘人, 呆壳兽, 凯西
    blaine:   [38, 59, 58, 78, 77, 136],        // 夏伯: 九尾, 风速狗, 卡蒂狗, 烈焰马, 小火马, 火暴兽
    giovanni: [51, 34, 31, 112, 105, 111],      // 坂木: 三地鼠, 尼多王, 尼多后, 钻角犀兽, 嘎啦嘎啦, 铁甲犀牛
  },

  // 四天王固定队伍（补全到6只）
  ELITE_FOUR_TEAMS: {
    lorelei:  [87, 91, 80, 124, 131, 124],      // 科拿: 白海狮, 刺甲贝, 呆壳兽, 迷唇姐, 拉普拉斯, 迷唇姐
    bruno:    [68, 95, 57, 106, 95, 107],       // 希巴: 怪力, 大岩蛇, 火暴猴, 飞腿郎, 大岩蛇, 快拳郎
    agatha:   [94, 42, 93, 24, 94, 93],         // 菊子: 耿鬼, 大嘴蝠, 鬼斯通, 阿柏怪, 耿鬼, 鬼斯通
    lance:    [149, 148, 147, 130, 148, 142],   // 阿渡: 快龙, 哈克龙, 迷你龙, 暴鲤龙, 哈克龙, 化石翼龙
  },

  // 小茂固定队伍
  RIVAL_TEAM: [6, 59, 65, 143, 18, 112],  // 小茂: 喷火龙, 风速狗, 胡地, 卡比兽, 比雕, 钻甲犀牛

  // 生成道馆馆主队伍（使用固定队伍+等级调整）
  generateGymLeaderTeam(gymLeader, playerPowerTotal) {
    const ids = this.GYM_LEADER_TEAMS[gymLeader.sprite] || [];
    const team = ids.map(id => {
      const pokemon = window.PokemonData.createPokemon(id);
      if (pokemon) {
        // 道馆馆主等级固定为困难级别+5
        this.applyLevelAdjust(pokemon, pokemon.level + 5);
      }
      return pokemon;
    }).filter(p => p !== null);
    return team;
  },

  // 生成四天王队伍
  generateEliteFourTeam(eliteMember, playerPowerTotal) {
    const ids = this.ELITE_FOUR_TEAMS[eliteMember.sprite] || [];
    const team = ids.map(id => {
      const pokemon = window.PokemonData.createPokemon(id);
      if (pokemon) {
        // 四天王等级最高+10
        this.applyLevelAdjust(pokemon, pokemon.level + 10);
      }
      return pokemon;
    }).filter(p => p !== null);
    return team;
  },

  // 生成小茂队伍
  generateRivalTeam(playerPowerTotal) {
    const ids = this.RIVAL_TEAM;
    const team = ids.map(id => {
      const pokemon = window.PokemonData.createPokemon(id);
      if (pokemon) {
        // 小茂等级最高+15
        this.applyLevelAdjust(pokemon, pokemon.level + 15);
      }
      return pokemon;
    }).filter(p => p !== null);
    return team;
  },

  // 获取NPC立绘路径
  getNpcSprite(spriteName) {
    return `assets/npc-portraits/${spriteName}.png`;
  },

  // ====== 5. 按属性筛选宝可梦 ======
  // 返回符合属性的宝可梦id列表（排除S级可选）
  getPokemonByType(type, excludeS = false) {
    const all = window.PokemonData.POKEMON_DATA;
    return all.filter(p => {
      if (excludeS && this.getTier(p) === 'S') return false;
      if (!type) return true;
      // 匹配主属性或副属性
      return p.types.some(t => t === type);
    }).map(p => p.id);
  },

  // 从id列表中随机选取n个不重复的
  pickRandom(arr, n) {
    const pool = [...arr];
    const result = [];
    for (let i = 0; i < n && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      result.push(pool.splice(idx, 1)[0]);
    }
    return result;
  },

  // ====== 6. 生成NPC训练家队伍 ======
  // difficulty: 'easy' | 'normal' | 'hard'
  // playerPowerTotal: 玩家队伍种族值总和（用于匹配难度）
  generateNPCTeam(trainerDef, difficulty, playerPowerTotal) {
    const tiers = this.getAllTiers();

    // 难度→档位映射（不足时由下一级补充，均向更低档位补充）
    // easy:   D、C级精灵，等级-10（60级）；C不足时由D补充
    // normal: C、B级精灵，等级持平（70级）；C/B不足时由D或C补充
    // hard:   B、A级精灵，等级+5（75级）；B/A不足时由C或B补充
    // S级在普通挑战中不出现
    let primaryTiers, fallbackTiers, levelAdjust;

    switch (difficulty) {
      case 'easy':
        primaryTiers = ['D', 'C'];
        fallbackTiers = ['D'];     // D/C不足时仅由D级补充，不出现B级以上
        levelAdjust = -10;
        break;
      case 'normal':
        primaryTiers = ['C', 'B'];
        fallbackTiers = ['D', 'C']; // C/B不足时由D或C级补充，不出现A级
        levelAdjust = 0;
        break;
      case 'hard':
        primaryTiers = ['B', 'A'];
        fallbackTiers = ['C', 'B']; // B/A不足时由C或B级补充，不出现S级
        levelAdjust = 5;
        break;
      default:
        primaryTiers = ['C', 'B'];
        fallbackTiers = ['D', 'C'];
        levelAdjust = 0;
    }

    const allowedTiers = [...primaryTiers, ...fallbackTiers];

    // 按属性偏好筛选
    let candidateIds = [];
    const typePref = trainerDef.typePref;

    if (typePref) {
      // 先找符合属性偏好+优先档位的
      candidateIds = window.PokemonData.POKEMON_DATA
        .filter(p => {
          const tier = this.getTier(p);
          return primaryTiers.includes(tier) && p.types.some(t => t === typePref);
        })
        .map(p => p.id);

      // 优先档位+属性偏好不足6只，用fallback档位+属性偏好补充
      if (candidateIds.length < 6) {
        const extra = window.PokemonData.POKEMON_DATA
          .filter(p => {
            const tier = this.getTier(p);
            return fallbackTiers.includes(tier) && p.types.some(t => t === typePref) && !candidateIds.includes(p.id);
          })
          .map(p => p.id);
        candidateIds = candidateIds.concat(extra);
      }

      // 属性偏好仍不足6只，用优先档位全属性补充
      if (candidateIds.length < 6) {
        const extra = window.PokemonData.POKEMON_DATA
          .filter(p => {
            const tier = this.getTier(p);
            return primaryTiers.includes(tier) && !candidateIds.includes(p.id);
          })
          .map(p => p.id);
        candidateIds = candidateIds.concat(extra);
      }

      // 仍不足，用fallback档位全属性补充
      if (candidateIds.length < 6) {
        const extra = window.PokemonData.POKEMON_DATA
          .filter(p => {
            const tier = this.getTier(p);
            return allowedTiers.includes(tier) && !candidateIds.includes(p.id);
          })
          .map(p => p.id);
        candidateIds = candidateIds.concat(extra);
      }
    } else {
      // 无属性偏好，优先取primary档位
      candidateIds = window.PokemonData.POKEMON_DATA
        .filter(p => primaryTiers.includes(this.getTier(p)))
        .map(p => p.id);

      if (candidateIds.length < 6) {
        const extra = window.PokemonData.POKEMON_DATA
          .filter(p => fallbackTiers.includes(this.getTier(p)) && !candidateIds.includes(p.id))
          .map(p => p.id);
        candidateIds = candidateIds.concat(extra);
      }
    }

    // 随机选6只
    const selectedIds = this.pickRandom(candidateIds, 6);

    // 创建宝可梦实例，应用等级调整
    const team = selectedIds.map(id => {
      const pokemon = window.PokemonData.createPokemon(id);
      if (pokemon && levelAdjust !== 0) {
        this.applyLevelAdjust(pokemon, pokemon.level + levelAdjust);
      }
      return pokemon;
    }).filter(p => p !== null);

    return team;
  },

  // 应用等级调整（重新计算属性）
  applyLevelAdjust(pokemon, newLevel) {
    const base = pokemon.baseStats;
    const IV = 31;
    pokemon.level = newLevel;
    pokemon.stats = {
      maxHP: Math.floor((2 * base.hp + IV) * newLevel / 100) + newLevel + 10,
      atk:  Math.floor((2 * base.atk + IV) * newLevel / 100) + 5,
      def:  Math.floor((2 * base.def + IV) * newLevel / 100) + 5,
      spa:  Math.floor((2 * base.spa + IV) * newLevel / 100) + 5,
      spd:  Math.floor((2 * base.spd + IV) * newLevel / 100) + 5,
      spe:  Math.floor((2 * base.spe + IV) * newLevel / 100) + 5,
    };
    pokemon.currentHP = pokemon.stats.maxHP;
  },

  // 随机选3个不重复的训练家
  pickRandomTrainers(count) {
    return this.pickRandom([...this.NORMAL_TRAINERS], count);
  },

  // 计算玩家队伍种族值总和
  getPlayerPowerTotal(team) {
    return team.reduce((sum, p) => {
      return sum + this.getBaseStatTotal(p.baseStats);
    }, 0);
  },
};

window.GameData = GameData;
