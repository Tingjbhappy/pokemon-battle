// === 小精灵选择界面 ===

var SelectUI = {
  selectedP1: [],
  selectedP2: [],
  currentSelectingPlayer: 1,
  maxTeamSize: 6,
  searchQuery: '',
  selectedDetailId: null,
  dexBrowseMode: false,  // 图鉴浏览模式：只查看不编辑队伍
  
  init() {
    this.gridEl = document.getElementById('pokemon-grid');
    this.detailEl = document.getElementById('pokemon-detail');
    this.detailContentEl = document.getElementById('pokemon-detail-content');
    this.listViewEl = document.getElementById('pokemon-list-view');
    this.activeSlotsEl = document.getElementById('active-slots');
    this.activeCountEl = document.getElementById('active-count');
    this.startBtn = document.getElementById('start-battle-btn');
    this.currentPlayerEl = document.getElementById('current-player');
    this.selectScreen = document.getElementById('select-screen');
    this.battleScreen = document.getElementById('battle-scene');
    this.betweenScreen = document.getElementById('between-screen');
    this.searchInput = document.getElementById('pokemon-search');
    this.clearSearchBtn = document.getElementById('clear-search-btn');
    this.switchP1Btn = document.getElementById('switch-to-p1');
    this.switchP2Btn = document.getElementById('switch-to-p2');
    this.trainerSpriteActive = document.getElementById('trainer-sprite-active');
    this.trainerLabelActive = document.getElementById('trainer-label-active');
    this.trainerNameActive = document.getElementById('trainer-name-active');
    this.detailBackBtn = document.getElementById('detail-back-btn');
    
    // 初始化音频系统
    if (window.AudioManager) {
      window.AudioManager.init();
      // 音频按钮事件
      const bgmBtn = document.getElementById('btn-bgm');
      const sfxBtn = document.getElementById('btn-sfx');
      const cryBtn = document.getElementById('btn-cry');
      if (bgmBtn) bgmBtn.addEventListener('click', () => {
        const on = window.AudioManager.toggleBGM();
        bgmBtn.classList.toggle('muted', !on);
        if (on) window.AudioManager.startSelectBGM();
      });
      if (sfxBtn) sfxBtn.addEventListener('click', () => {
        const on = window.AudioManager.toggleSFX();
        sfxBtn.classList.toggle('muted', !on);
      });
      if (cryBtn) cryBtn.addEventListener('click', () => {
        const on = window.AudioManager.toggleCry();
        cryBtn.classList.toggle('muted', !on);
      });
      // 用户首次点击时恢复音频上下文（不立即播放BGM，等进入小精灵选择页面再播放）
      document.addEventListener('click', function startAudio() {
        window.AudioManager.resume();
        document.removeEventListener('click', startAudio);
      });
    }
    
    this.renderGrid();
    this.updateSlots();
    
    // 开始战斗
    this.startBtn.addEventListener('click', () => this.startBattle());
    
    // 搜索框
    this.searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.trim();
      this.clearSearchBtn.style.display = this.searchQuery ? 'block' : 'none';
      this.renderGrid();
    });
    
    // 清除搜索
    this.clearSearchBtn.addEventListener('click', () => {
      this.searchInput.value = '';
      this.searchQuery = '';
      this.clearSearchBtn.style.display = 'none';
      this.renderGrid();
      this.searchInput.focus();
    });

    // 返回列表按钮
    if (this.detailBackBtn) {
      this.detailBackBtn.addEventListener('click', () => this.backToList());
    }

    // 玩家切换按钮
    this.switchP1Btn.addEventListener('click', () => this.switchToPlayer(1));
    this.switchP2Btn.addEventListener('click', () => this.switchToPlayer(2));
    
    // 初始化只显示玩家1的队伍栏
    this.switchToPlayer(1);
  },
  
  // === 搜索过滤 ===
  getFilteredPokemon() {
    let baseList = window.PokemonData.POKEMON_DATA;

    // 队伍编辑模式：只显示归属当前玩家的精灵
    if (!this.dexBrowseMode && window.ModeUI && window.ModeUI.getMode() === 'team-edit') {
      const player = this.currentSelectingPlayer;
      baseList = baseList.filter(p => this.getPokemonOwner(p.id) === player);
    }

    if (!this.searchQuery) return baseList;
    const q = this.searchQuery.toLowerCase();
    return baseList.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.enName.toLowerCase().includes(q) ||
      String(p.id).padStart(3, '0').includes(q) ||
      String(p.id).includes(q) ||
      p.types.some(t => this.typeName(t).includes(q) || t.toLowerCase().includes(q))
    );
  },
  
  // === 渲染宝可梦卡片网格 ===
  renderGrid() {
    this.gridEl.innerHTML = '';
    const list = this.getFilteredPokemon();
    
    if (list.length === 0) {
      this.gridEl.innerHTML = '<div class="no-results">没有找到匹配的宝可梦</div>';
      return;
    }
    
    for (const data of list) {
      const card = document.createElement('div');
      card.className = 'pokemon-card';

      if (this.dexBrowseMode) {
        // 图鉴浏览模式：显示归属标记，所有精灵都可点击
        const owner = this.getPokemonOwner(data.id);
        if (owner === 1) card.classList.add('owned-p1');
        else if (owner === 2) card.classList.add('owned-p2');
      } else {
        // 队伍编辑模式：高亮已选中精灵
        const currentTeam = this.currentSelectingPlayer === 1 ? this.selectedP1 : this.selectedP2;
        if (currentTeam.some(p => p.id === data.id)) {
          card.classList.add('selected');
        }
      }

      card.innerHTML = `
        <div class="sprite-container" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>
        <div class="card-name">${data.name}</div>
        <div class="card-dex">#${String(data.id).padStart(3, '0')}</div>
        <div class="card-types">${data.types.map(t => `<span class="type-badge type-${t.toLowerCase()}">${this.typeName(t)}</span>`).join('')}</div>
      `;

      if (this.dexBrowseMode) {
        card.addEventListener('click', () => this.showDetail(data));
      } else {
        // 队伍编辑模式：列表已只显示归属自己的精灵，直接可点击
        card.addEventListener('click', () => this.showDetail(data));
      }
      this.gridEl.appendChild(card);
    }
  },
  
  typeName(type) {
    const names = {
      Normal: '无', Fire: '火', Water: '水', Electric: '电', Grass: '草',
      Ice: '冰', Fighting: '格斗', Poison: '毒', Ground: '地', Flying: '飞',
      Psychic: '超', Bug: '虫', Rock: '岩', Ghost: '鬼', Dragon: '龙', Dark: '恶', Steel: '钢'
    };
    return names[type] || type;
  },
  
  // === 详情面板 ===
  showDetail(data) {
    this.selectedDetailId = data.id;
    const PD = window.PokemonData;
    const maxHP = PD.calcMaxHP(data.baseStats.hp);
    const atk = PD.calcStat(data.baseStats.atk);
    const def = PD.calcStat(data.baseStats.def);
    const spa = PD.calcStat(data.baseStats.spa);
    const spd = PD.calcStat(data.baseStats.spd);
    const spe = PD.calcStat(data.baseStats.spe);
    
    const movesHtml = data.moves.map(id => {
      const m = window.Moves[id];
      if (!m) return '';
      const catLabel = m.category === 'Status' ? '变化' : (m.category === 'Physical' ? '物理' : '特殊');
      const powerLabel = m.category === 'Status' ? '—' : m.power;
      const effDesc = m.effect && m.effect !== 'none' ? this.getEffectDesc(m.effect) : '';
      return `<div class="move-detail">
        <span class="move-name">${m.name}</span>
        <span class="move-type type-badge type-${m.type.toLowerCase()}">${this.typeName(m.type)}</span>
        <span class="move-cat">${catLabel}</span>
        <span class="move-power">${powerLabel}</span>
        <span class="move-acc">${m.accuracy}%</span>
        <span class="move-pp">PP${m.pp}</span>
        ${effDesc ? `<span class="move-eff">${effDesc}</span>` : ''}
      </div>`;
    }).join('');
    
    // 检查当前宝可梦在各队伍中的状态
    const inP1 = this.selectedP1.some(p => p.id === data.id);
    const inP2 = this.selectedP2.some(p => p.id === data.id);
    const currentTeam = this.currentSelectingPlayer === 1 ? this.selectedP1 : this.selectedP2;
    const inCurrent = this.currentSelectingPlayer === 1 ? inP1 : inP2;
    
    let actionBtn;
    if (this.dexBrowseMode) {
      // 图鉴浏览模式：显示归属信息和设置归属按钮
      const owner = this.getPokemonOwner(data.id);
      if (owner === 0) {
        // 无归属，可设置归属
        actionBtn = `<div class="detail-owner-section">
          <p class="owner-info">当前归属: <strong>无主</strong></p>
          <button class="select-btn owner-btn" onclick="window.SelectUI.setPokemonOwner(${data.id}, 1)">归属玩家1</button>
          <button class="select-btn owner-btn" onclick="window.SelectUI.setPokemonOwner(${data.id}, 2)">归属玩家2</button>
        </div>`;
      } else {
        actionBtn = `<div class="detail-owner-section">
          <p class="owner-info">当前归属: <strong>玩家${owner}</strong></p>
          <button class="select-btn owner-btn" onclick="window.SelectUI.setPokemonOwner(${data.id}, ${owner === 1 ? 2 : 1})">改为归属玩家${owner === 1 ? 2 : 1}</button>
          <button class="select-btn owner-btn owner-remove" onclick="window.SelectUI.setPokemonOwner(${data.id}, 0)">取消归属</button>
        </div>`;
      }
    } else if (inCurrent) {
      actionBtn = `<button class="select-btn remove-from-team" onclick="window.SelectUI.removePokemonById(${data.id})">从队伍中移除</button>`;
    } else if (currentTeam.length >= this.maxTeamSize) {
      actionBtn = `<button class="select-btn disabled" disabled>队伍已满</button>`;
    } else {
      // 队伍编辑模式：列表已只显示归属当前玩家的精灵，直接可加入
      actionBtn = `<button class="select-btn" onclick="window.SelectUI.selectPokemon(${data.id})">加入${this.currentSelectingPlayer === 1 ? '玩家1' : '玩家2'}队伍</button>`;
    }
    
    this.detailContentEl.innerHTML = `
      <div class="detail-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>
      <div class="detail-header">
        <h3>${data.name} <span class="dex-num">#${String(data.id).padStart(3, '0')}</span></h3>
        <div class="detail-types">${data.types.map(t => `<span class="type-badge type-${t.toLowerCase()}">${this.typeName(t)}</span>`).join('')}</div>
      </div>
      <div class="ability">特性: <strong>${data.abilityName}</strong> <span class="ability-en">(${data.ability})</span></div>
      <div class="detail-wins">累计胜场: <strong>${this.getPokemonWinCount(data.id)}</strong> 场</div>
      ${this.getEvolutionHtml(data)}
      <div class="stats-grid">
        <div class="stat-row"><span class="stat-label">HP</span><div class="stat-bar"><div class="stat-fill" style="width:${data.baseStats.hp/255*100}%;background:#42b">${data.baseStats.hp}</div></div></div>
        <div class="stat-row"><span class="stat-label">攻击</span><div class="stat-bar"><div class="stat-fill" style="width:${data.baseStats.atk/255*100}%;background:#e44">${data.baseStats.atk}</div></div></div>
        <div class="stat-row"><span class="stat-label">防御</span><div class="stat-bar"><div class="stat-fill" style="width:${data.baseStats.def/255*100}%;background:#fa0">${data.baseStats.def}</div></div></div>
        <div class="stat-row"><span class="stat-label">特攻</span><div class="stat-bar"><div class="stat-fill" style="width:${data.baseStats.spa/255*100}%;background:#a3f">${data.baseStats.spa}</div></div></div>
        <div class="stat-row"><span class="stat-label">特防</span><div class="stat-bar"><div class="stat-fill" style="width:${data.baseStats.spd/255*100}%;background:#0b0">${data.baseStats.spd}</div></div></div>
        <div class="stat-row"><span class="stat-label">速度</span><div class="stat-bar"><div class="stat-fill" style="width:${data.baseStats.spe/255*100}%;background:#9cf">${data.baseStats.spe}</div></div></div>
      </div>
      <div class="lv70-stats">
        Lv70 → HP:${maxHP} 攻:${atk} 防:${def} 特攻:${spa} 特防:${spd} 速:${spe}
      </div>
      <div class="moves-list">
        <h4>配招 (Lv70升级技能)</h4>
        ${movesHtml}
      </div>
      ${actionBtn}
    `;

    // 切换到详情视图
    this.showDetailView();
  },

  // 获取精灵胜场数
  getPokemonWinCount(id) {
    if (!window.GameData) return 0;
    const counts = window.GameData.getWinCounts();
    return counts[id] || 0;
  },

  // 获取进化信息HTML
  getEvolutionHtml(data) {
    const evoData = window.PokemonData.EVOLUTION_DATA[data.id];
    if (!evoData) {
      return '<div class="detail-evolution final">进化阶段: <strong>最终形态</strong></div>';
    }
    const target = window.PokemonData.POKEMON_DATA.find(d => d.id === evoData.to);
    const targetName = target ? target.name : '?';
    const targetSprite = target ? target.spriteId : '';
    // 检查当前玩家经验（优先用图鉴模式选择的玩家）
    const playerNum = (window.ModeUI && (window.ModeUI.challengePlayer || window.ModeUI.dexSelectedPlayer)) || this.currentSelectingPlayer || 1;
    const currentExp = window.GameData.getExp(playerNum, data.id);
    const canEvolve = currentExp >= evoData.expLevel;
    const evoBtn = canEvolve
      ? `<button class="evo-evolve-btn" onclick="window.SelectUI.triggerEvolution(${data.id}, ${evoData.to}, ${playerNum})">进化！</button>`
      : '';
    return `
      <div class="detail-evolution ${canEvolve ? 'can-evolve' : ''}">
        <div class="evo-chain">
          <div class="evo-chain-current">
            <div class="evo-chain-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>
            <span>${data.name}</span>
          </div>
          <div class="evo-chain-arrow">→ Lv${evoData.expLevel}</div>
          <div class="evo-chain-next">
            <div class="evo-chain-sprite" style="background-image: url('assets/sprites/front/${targetSprite}.png')"></div>
            <span>${targetName}</span>
          </div>
        </div>
        <div class="evo-exp-info">
          下一阶段进化所需经验: <strong>${evoData.expLevel}</strong>
          ${canEvolve
            ? `<span class="evo-ready">已达进化条件! (当前经验: ${currentExp.toFixed(1)})</span>`
            : `<span class="evo-progress">当前经验: ${currentExp.toFixed(1)} / ${evoData.expLevel}</span>`
          }
        </div>
        ${evoBtn}
      </div>
    `;
  },

  // 触发进化（从图鉴详情页）
  // 进化后将所有玩家所有队伍中的该精灵都替换为进化后形态
  async triggerEvolution(oldId, newId, playerNum) {
    const oldData = window.PokemonData.POKEMON_DATA.find(d => d.id === oldId);
    const newData = window.PokemonData.POKEMON_DATA.find(d => d.id === newId);
    if (!oldData || !newData) return;

    // 后台同步所有玩家所有队伍数据（不阻塞进化流程）
    // 保护：本地已有队伍时不覆盖，避免云端旧数据回退掉本地的进化结果
    if (window.TeamSync) {
      (async () => {
        for (let pn = 1; pn <= 2; pn++) {
          for (let slot = 0; slot < 3; slot++) {
            try {
              const key = this.getPresetKey(pn, slot);
              // 检查本地是否已有队伍
              let hasLocal = false;
              const localRaw = localStorage.getItem(key);
              if (localRaw) {
                try {
                  const ids = JSON.parse(localRaw);
                  hasLocal = Array.isArray(ids) && ids.length > 0;
                } catch {}
              }
              const result = await window.TeamSync.download(pn, slot);
              if (result.success && Array.isArray(result.ids) && result.ids.length > 0 && !hasLocal) {
                // 仅在本地无队伍时用云端填充
                localStorage.setItem(key, JSON.stringify(result.ids));
              }
            } catch {}
          }
        }
      })();
    }

    // 统计所有玩家所有队伍中含该精灵的槽位
    const affectedSlots = []; // {playerNum, slot}
    for (let pn = 1; pn <= 2; pn++) {
      for (let slot = 0; slot < 3; slot++) {
        const key = this.getPresetKey(pn, slot);
        const raw = localStorage.getItem(key);
        if (raw) {
          try {
            const ids = JSON.parse(raw);
            if (Array.isArray(ids) && ids.includes(oldId)) {
              affectedSlots.push({ playerNum: pn, slot });
            }
          } catch {}
        }
      }
    }
    if (affectedSlots.length === 0) {
      this.showToast(`该精灵不在任何队伍中，无法进化`);
      return;
    }

    // 关闭详情浮层
    this.backToList();

    // 播放进化动画
    window.EvolutionAnimation.play({
      oldSpriteId: oldData.spriteId,
      newSpriteId: newData.spriteId,
      oldName: oldData.name,
      newName: newData.name,
      onComplete: () => {
        // 对所有受影响的队伍槽位执行进化
        let evolvedCount = 0;
        for (const { playerNum: pn, slot } of affectedSlots) {
          if (window.GameData.evolvePokemon(pn, slot, oldId, newId)) {
            evolvedCount++;
            // 同步到云端数据库（确保进化结果持久化，不仅在本次缓存中生效）
            if (window.TeamSync) {
              const key = this.getPresetKey(pn, slot);
              const raw = localStorage.getItem(key);
              if (raw) {
                try {
                  const ids = JSON.parse(raw);
                  window.TeamSync.upload(pn, slot, ids);
                } catch {}
              }
            }
          }
        }

        if (evolvedCount > 0) {
          // 刷新所有玩家的内存队伍数据（从 localStorage 重新加载）
          for (const pn of [1, 2]) {
            const team = pn === 1 ? this.selectedP1 : this.selectedP2;
            // 找到该玩家所有受影响的槽位
            const slots = [0, 1, 2];
            // 如果当前编辑的队伍就是该玩家，用 editSlot 的数据
            for (const s of slots) {
              const key = this.getPresetKey(pn, s);
              const raw = localStorage.getItem(key);
              if (raw) {
                try {
                  const ids = JSON.parse(raw);
                  // 如果当前编辑槽位就是 s，更新内存队伍
                  if (window.ModeUI && window.ModeUI.challengePlayer === pn && window.ModeUI.dexSelectedSlot === s) {
                    team.length = 0;
                    for (const id of ids) {
                      const pokemon = window.PokemonData.createPokemon(id);
                      if (pokemon) team.push(pokemon);
                    }
                  }
                } catch {}
              }
            }
          }

          // 同步更新当前正在编辑的队伍（如果有）
          if (window.ModeUI) {
            const editPlayer = window.ModeUI.challengePlayer || playerNum;
            const editSlot = window.ModeUI.dexSelectedSlot;
            if (editSlot != null) {
              // 检查当前编辑的队伍是否受影响
              const affected = affectedSlots.find(s => s.playerNum === editPlayer && s.slot === editSlot);
              if (affected) {
                const team = editPlayer === 1 ? this.selectedP1 : this.selectedP2;
                team.length = 0;
                const key = this.getPresetKey(editPlayer, editSlot);
                const raw = localStorage.getItem(key);
                if (raw) {
                  try {
                    const ids = JSON.parse(raw);
                    for (const id of ids) {
                      const pokemon = window.PokemonData.createPokemon(id);
                      if (pokemon) team.push(pokemon);
                    }
                  } catch {}
                }
              }
            }
          }

          // 刷新 UI（队伍槽位 + 精灵列表网格）
          this.updateSlots();
          this.renderGrid();

          // 图鉴浏览模式也刷新已绑定列表
          if (this.dexBrowseMode) {
            this.renderOwnedPokemonList();
          }

          this.showToast(`${oldData.name} 已进化为 ${newData.name}！`);
        }
      }
    });
  },

  // 切换到详情视图（浮层覆盖）
  showDetailView() {
    if (this.detailEl) this.detailEl.classList.add('view-active');
  },

  // 返回列表视图
  backToList() {
    if (this.detailEl) this.detailEl.classList.remove('view-active');
    this.selectedDetailId = null;
  },

  closeDetail() {
    this.backToList();
  },

  getEffectDesc(eff) {
    const map = {
      'burn_chance:10': '10%灼伤', 'burn_chance:30': '30%灼伤',
      'freeze_chance:10': '10%冰冻',
      'paralyze': '麻痹', 'paralyze_chance:10': '10%麻痹', 'paralyze_chance:100': '必麻痹',
      'poison': '中毒', 'poison_chance:30': '30%中毒',
      'confuse': '混乱',
      'flinch_chance:30': '30%畏缩',
      'stat_atk_up:1': '攻击+1', 'stat_def_up:1': '防御+1',
      'stat_spa_up:1': '特攻+1', 'stat_spd_up:1': '特防+1', 'stat_spe_up:2': '速度+2',
      'stat_atk_down:1': '攻-1', 'stat_atk_down:2': '攻-2',
      'stat_def_down:1': '防-1', 'stat_def_down:2': '防-2',
      'stat_spe_down:1': '速-1', 'stat_acc_down:1': '命中-1',
      'heal_half': '回复50%HP', 'heal_full_sleep': '满血+睡眠',
      'sleep': '睡眠', 'two_turn': '两回合', 'multi_hit': '2-5连击',
      'fixed_damage:20': '固定20伤害', 'ohko': '一击必杀',
      'protect': '保护', 'weather_rain': '降雨5回合',
      'safeguard': '5回合免疫异常', 'recoil_percent:25': '25%反弹',
      'recoil_percent:33': '33%反弹', 'trap': '困住',
      'lock_on': '锁定必中', 'tri_attack': '随机异常',
      'stat_spa_up_confuse:1': '特攻+1+混乱',
      'stat_def_down:1_chance:20': '20%防-1',
      'mirror_move': '模仿对方', 'spikes': '撒菱',
      'explosion': '自身倒下'
    };
    return map[eff] || '';
  },
  
  // === 选入宝可梦 ===
  selectPokemon(id) {
    const currentTeam = this.currentSelectingPlayer === 1 ? this.selectedP1 : this.selectedP2;
    if (currentTeam.length >= this.maxTeamSize) {
      this.showToast(`${this.currentSelectingPlayer === 1 ? '玩家1' : '玩家2'}队伍已满(${this.maxTeamSize}只)`);
      return;
    }
    // 同一玩家不能选同一只
    if (currentTeam.some(p => p.id === id)) {
      this.showToast('已经选过这只宝可梦了');
      return;
    }
    // 两个玩家不能选同一只
    const otherTeam = this.currentSelectingPlayer === 1 ? this.selectedP2 : this.selectedP1;
    if (otherTeam.some(p => p.id === id)) {
      this.showToast('这只宝可梦已被对方选中');
      return;
    }
    
    const pokemon = window.PokemonData.createPokemon(id);
    currentTeam.push(pokemon);
    this.updateSlots();
    this.renderGrid();
    
    // 刷新详情面板按钮
    const data = window.PokemonData.POKEMON_DATA.find(p => p.id === id);
    if (data) this.showDetail(data);
    
    // 自动切换: 当前玩家选满后切换到另一个玩家
    if (currentTeam.length >= this.maxTeamSize) {
      if (this.currentSelectingPlayer === 1) {
        this.switchToPlayer(2);
      } else {
        this.checkReady();
      }
    }
  },
  
  removePokemonById(id) {
    const team = this.currentSelectingPlayer === 1 ? this.selectedP1 : this.selectedP2;
    const idx = team.findIndex(p => p.id === id);
    if (idx >= 0) {
      team.splice(idx, 1);
      this.updateSlots();
      this.renderGrid();
      const data = window.PokemonData.POKEMON_DATA.find(p => p.id === id);
      if (data) this.showDetail(data);
    }
  },

  // === 图鉴浏览模式控制 ===
  setDexBrowseMode(enabled) {
    this.dexBrowseMode = enabled;
  },

  // === 精灵归属管理 ===
  // 获取精灵归属：0=无主, 1=玩家1, 2=玩家2
  getPokemonOwner(pokemonId) {
    const raw = localStorage.getItem('pokemon_ownership');
    if (!raw) return 0;
    try {
      const data = JSON.parse(raw);
      return data[String(pokemonId)] || 0;
    } catch { return 0; }
  },

  // 设置精灵归属
  setPokemonOwner(pokemonId, owner) {
    this._writeOwnership(pokemonId, owner);
    // 刷新详情页和已绑定列表
    const pokemonData = window.PokemonData.POKEMON_DATA.find(p => p.id === pokemonId);
    if (pokemonData) this.showDetail(pokemonData);
    if (this.dexBrowseMode) {
      this.renderOwnedPokemonList();
      this.renderGrid();
    }
  },

  // 写入归属数据（无 UI 副作用，供进化等数据层调用）
  _writeOwnership(pokemonId, owner) {
    let data = {};
    const raw = localStorage.getItem('pokemon_ownership');
    if (raw) { try { data = JSON.parse(raw); } catch {} }
    if (owner === 0) {
      delete data[String(pokemonId)];
    } else {
      data[String(pokemonId)] = owner;
    }
    localStorage.setItem('pokemon_ownership', JSON.stringify(data));
    // 即时上传归属数据到云端
    if (window.TeamSync && window.TeamSync.uploadOwnership) {
      window.TeamSync.uploadOwnership(data);
    }
    return data;
  },

  // 转移精灵归属：旧形态 → 新形态（进化时调用，无 UI 副作用）
  transferOwnership(oldId, newId) {
    const owner = this.getPokemonOwner(oldId);
    if (!owner) return false;
    this._writeOwnership(newId, owner);
    return true;
  },
  
  // === 队伍槽位上移/下移(调整出战队列顺序) ===
  movePokemon(playerNum, index, direction) {
    const team = playerNum === 1 ? this.selectedP1 : this.selectedP2;
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= team.length) return;
    [team[index], team[newIndex]] = [team[newIndex], team[index]];
    this.updateSlots();
  },
  
  // === 切换当前选择的玩家 ===
  switchToPlayer(num) {
    this.currentSelectingPlayer = num;
    this.currentPlayerEl.textContent = `正在选择: 玩家${num}`;
    this.currentPlayerEl.className = `current-player player-${num}`;

    // 更新切换按钮状态
    this.switchP1Btn.classList.toggle('active', num === 1);
    this.switchP2Btn.classList.toggle('active', num === 2);

    // 动态更新左侧队伍栏的训练师信息
    if (num === 1) {
      this.trainerSpriteActive.style.backgroundImage = "url('assets/trainers/trainer-male.png?v=2')";
      this.trainerLabelActive.textContent = '玩家1';
      this.trainerNameActive.textContent = '宠物小精灵训练师 - 超';
    } else {
      this.trainerSpriteActive.style.backgroundImage = "url('assets/trainers/trainer-female.png?v=2')";
      this.trainerLabelActive.textContent = '玩家2';
      this.trainerNameActive.textContent = '宠物小精灵训练师 - 图南';
    }
    // 更新队伍栏的玩家样式
    const panel = document.getElementById('team-panel-active');
    if (panel) panel.className = `team-panel player-${num}`;

    this.renderGrid();
    this.updateSlots();
    
    // 切换玩家时回到列表视图
    this.backToList();
  },
  
  // === 更新队伍槽位显示 ===
  updateSlots() {
    // 图鉴浏览模式：渲染已绑定精灵列表
    if (this.dexBrowseMode) {
      this.renderOwnedPokemonList();
      return;
    }
    const team = this.currentSelectingPlayer === 1 ? this.selectedP1 : this.selectedP2;
    this.renderSlots(this.activeSlotsEl, team, this.currentSelectingPlayer);
    this.activeCountEl.textContent = team.length;
    this.checkReady();
  },

  // === 渲染已绑定精灵列表（图鉴浏览模式） ===
  renderOwnedPokemonList() {
    if (!this.dexBrowseMode) return;
    const playerNum = this.currentSelectingPlayer;
    const owned = window.PokemonData.POKEMON_DATA.filter(p => this.getPokemonOwner(p.id) === playerNum);

    // 更新标题和计数
    const panel = document.getElementById('team-panel-active');
    if (panel) panel.className = `team-panel player-${playerNum}`;
    if (this.activeCountEl) this.activeCountEl.textContent = owned.length;

    if (!this.activeSlotsEl) return;
    this.activeSlotsEl.innerHTML = '';

    if (owned.length === 0) {
      this.activeSlotsEl.innerHTML = '<div class="owned-empty">暂无绑定精灵<br>请在右侧列表中设置归属</div>';
      return;
    }

    for (const data of owned) {
      const slot = document.createElement('div');
      slot.className = 'team-slot filled owned-slot';
      slot.innerHTML = `
        <div class="slot-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>
        <div class="slot-info">
          <div class="slot-name">${data.name}</div>
          <div class="slot-types">${data.types.map(t => `<span class="type-badge type-${t.toLowerCase()}" style="font-size:9px;padding:1px 4px">${this.typeName(t)}</span>`).join('')}</div>
        </div>
        <div class="slot-actions">
          <button class="slot-remove" onclick="window.SelectUI.unbindPokemon(${data.id})">×</button>
        </div>
      `;
      slot.addEventListener('click', () => this.showDetail(data));
      this.activeSlotsEl.appendChild(slot);
    }

    // 全员经验+1按钮
    const expBtn = document.createElement('button');
    expBtn.className = 'select-btn exp-add-btn';
    expBtn.style.cssText = 'width:100%;margin-top:8px;padding:8px;background:#4caf50;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:13px';
    expBtn.textContent = `玩家${playerNum} 全员经验+1`;
    expBtn.addEventListener('click', () => this.addExpToAllPokemon(playerNum));
    this.activeSlotsEl.appendChild(expBtn);

    // 抽奖历史按钮
    const lotteryBtn = document.createElement('button');
    lotteryBtn.className = 'select-btn';
    lotteryBtn.style.cssText = 'width:100%;margin-top:6px;padding:8px;background:#9b59b6;color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:13px';
    lotteryBtn.textContent = '🎲 抽奖历史';
    lotteryBtn.addEventListener('click', () => this.showLotteryHistory());
    this.activeSlotsEl.appendChild(lotteryBtn);
  },

  // 展示抽奖历史记录浮层
  showLotteryHistory() {
    let panel = document.getElementById('lottery-history-panel');
    if (panel) panel.remove();

    panel = document.createElement('div');
    panel.id = 'lottery-history-panel';
    panel.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box';
    panel.addEventListener('click', (e) => {
      if (e.target === panel) panel.remove();
    });

    const history = window.LotteryUI ? window.LotteryUI.getHistory() : [];
    const totalWins = history.length;

    let listHtml;
    if (history.length === 0) {
      listHtml = '<div style="text-align:center;color:#888;padding:40px 0">暂无中奖记录<br><span style="font-size:12px">击败道馆馆主后抽奖即可获得</span></div>';
    } else {
      listHtml = history.map(r => {
        const date = new Date(r.time);
        const dateStr = `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
        const guaranteedTag = r.guaranteed ? '<span style="color:#f1c40f;font-size:11px"> 保底</span>' : '';
        return `
          <div style="display:flex;align-items:center;gap:10px;padding:10px;border-bottom:1px solid #eee">
            <div style="width:40px;height:40px;flex-shrink:0;background:url('assets/sprites/front/${r.spriteId}.png') center/contain no-repeat"></div>
            <div style="flex:1;min-width:0">
              <div style="font-weight:bold;font-size:14px">${r.pokemonName}${guaranteedTag}</div>
              <div style="font-size:12px;color:#666">${dateStr} · ${r.trainerName}</div>
            </div>
          </div>
        `;
      }).join('');
    }

    panel.innerHTML = `
      <div style="background:#fff;border-radius:12px;width:420px;max-width:100%;max-height:80vh;display:flex;flex-direction:column;overflow:hidden">
        <div style="padding:16px 20px;background:linear-gradient(135deg,#9b59b6,#8e44ad);color:#fff;display:flex;justify-content:space-between;align-items:center">
          <div>
            <div style="font-size:18px;font-weight:bold">🎲 抽奖历史</div>
            <div style="font-size:12px;opacity:0.8">累计中奖 ${totalWins} 次</div>
          </div>
          <button id="lottery-history-close" style="background:none;border:none;color:#fff;font-size:22px;cursor:pointer">×</button>
        </div>
        <div style="overflow-y:auto;flex:1">${listHtml}</div>
      </div>
    `;
    document.body.appendChild(panel);
    document.getElementById('lottery-history-close').addEventListener('click', () => panel.remove());
  },

  // 给指定玩家的所有绑定精灵经验+1并上传云端
  addExpToAllPokemon(playerNum) {
    const allIds = new Set();
    // 收集所有队伍槽位中的精灵ID
    for (let slot = 0; slot < 3; slot++) {
      const raw = localStorage.getItem(this.getPresetKey(playerNum, slot));
      if (raw) {
        try { JSON.parse(raw).forEach(id => allIds.add(id)); } catch {}
      }
    }
    // 也收集归属该玩家的所有精灵
    try {
      const ownership = JSON.parse(localStorage.getItem('pokemon_ownership') || '{}');
      for (const [pid, owner] of Object.entries(ownership)) {
        if (owner === playerNum) allIds.add(parseInt(pid));
      }
    } catch {}

    if (allIds.size === 0) {
      this.showToast(`玩家${playerNum}没有精灵`);
      return;
    }

    // 加经验
    for (const id of allIds) {
      window.GameData.addExp(playerNum, id, 1);
    }

    const idList = [...allIds];
    this.showToast(`玩家${playerNum}的 ${idList.length} 只精灵经验各+1，正在上传云端...`);
    console.log(`[addExp] 玩家${playerNum}精灵经验+1:`, idList);
  },

  // 取消精灵归属（图鉴浏览模式）
  unbindPokemon(pokemonId) {
    this.setPokemonOwner(pokemonId, 0);
    this.renderOwnedPokemonList();
    this.renderGrid();
  },
  
  renderSlots(container, team, playerNum) {
    container.innerHTML = '';
    for (let i = 0; i < this.maxTeamSize; i++) {
      const slot = document.createElement('div');
      slot.className = 'team-slot';
      if (team[i]) {
        const p = team[i];
        slot.classList.add('filled');
        slot.innerHTML = `
          <div class="slot-order">${i + 1}</div>
          <div class="slot-sprite" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
          <div class="slot-info">
            <div class="slot-name">${p.name}</div>
            <div class="slot-types">${p.types.map(t => `<span class="type-badge type-${t.toLowerCase()}" style="font-size:9px;padding:1px 4px">${this.typeName(t)}</span>`).join('')}</div>
          </div>
          <div class="slot-actions">
            <button class="slot-move-btn up" onclick="window.SelectUI.movePokemon(${playerNum}, ${i}, -1)" ${i === 0 ? 'disabled' : ''}>▲</button>
            <button class="slot-move-btn down" onclick="window.SelectUI.movePokemon(${playerNum}, ${i}, 1)" ${i === team.length - 1 ? 'disabled' : ''}>▼</button>
            <button class="slot-remove" onclick="window.SelectUI.removePokemon(${playerNum}, ${i})">×</button>
          </div>
        `;
      } else {
        slot.innerHTML = '<div class="slot-empty">空位</div>';
      }
      container.appendChild(slot);
    }
  },
  
  removePokemon(playerNum, index) {
    const team = playerNum === 1 ? this.selectedP1 : this.selectedP2;
    team.splice(index, 1);
    this.updateSlots();
    this.renderGrid();
    if (this.selectedDetailId) {
      const data = window.PokemonData.POKEMON_DATA.find(p => p.id === this.selectedDetailId);
      if (data) this.showDetail(data);
    }
  },
  
  // === Toast 提示 ===
  showToast(msg) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  },
  
  // === 常用队伍预设（localStorage 持久化） ===
  getPresetKey(player, slot) {
    return `pokemon_preset_p${player}_s${slot}`;
  },

  async savePreset(player, slot) {
    const team = player === 1 ? this.selectedP1 : this.selectedP2;
    if (team.length === 0) {
      this.showToast('当前队伍为空，无法保存');
      return;
    }
    const ids = team.map(p => p.id);
    // 本地保存
    try {
      localStorage.setItem(this.getPresetKey(player, slot), JSON.stringify(ids));
      this.updatePresetButtons();
    } catch(e) {}
    // 上传到云端
    if (window.TeamSync) {
      this.showToast(`正在上传玩家${player}预设${slot + 1}...`);
      const result = await window.TeamSync.upload(player, slot, ids);
      if (result.success) {
        this.showToast(`玩家${player} 预设${slot + 1} 已保存并上传云端（${ids.length}只）`);
      } else {
        this.showToast(`本地已保存，云端上传失败: ${result.error}`);
      }
    } else {
      this.showToast(`玩家${player} 预设${slot + 1} 已保存（${ids.length}只）`);
    }
  },

  async loadPreset(player, slot) {
    // 优先用本地数据（本地编辑优先，不被云端覆盖）
    let ids;
    let fromCloud = false;
    try {
      const raw = localStorage.getItem(this.getPresetKey(player, slot));
      if (raw) {
        ids = JSON.parse(raw);
      }
    } catch(e) {}

    // 本地无数据时才从云端拉取
    if (!Array.isArray(ids) || ids.length === 0) {
      if (window.TeamSync) {
        this.showToast(`本地无此预设，正在从云端拉取玩家${player}预设${slot + 1}...`);
        const cloudResult = await window.TeamSync.download(player, slot);
        if (cloudResult.success && Array.isArray(cloudResult.ids) && cloudResult.ids.length > 0) {
          ids = cloudResult.ids;
          fromCloud = true;
          // 保存到本地
          localStorage.setItem(this.getPresetKey(player, slot), JSON.stringify(ids));
        }
      }
    }

    if (!Array.isArray(ids) || ids.length === 0) {
      this.showToast(`玩家${player} 预设${slot + 1} 为空`);
      return;
    }
    await this.applyPreset(player, slot, ids, fromCloud);
  },

  // 应用预设（ids -> 重建队伍）
  async applyPreset(player, slot, ids, fromCloud) {
    if (!Array.isArray(ids) || ids.length === 0) {
      this.showToast('预设数据无效');
      return;
    }
    
    // 切换到对应玩家
    if (this.currentSelectingPlayer !== player) {
      this.switchToPlayer(player);
    }
    
    // 检查与对方队伍的冲突
    const otherTeam = player === 1 ? this.selectedP2 : this.selectedP1;
    const conflicts = ids.filter(id => otherTeam.some(p => p.id === id));
    if (conflicts.length > 0) {
      this.showToast(`与对方队伍冲突（${conflicts.length}只重复），请先调整`);
      return;
    }
    
    // 清空当前队伍并重建
    const team = player === 1 ? this.selectedP1 : this.selectedP2;
    team.length = 0;
    for (const id of ids) {
      try {
        const pokemon = window.PokemonData.createPokemon(id);
        if (pokemon) team.push(pokemon);
      } catch (e) {
        console.error('[applyPreset] createPokemon 失败, id=', id, e);
      }
    }
    console.log('[applyPreset] 加载完成, player=', player, 'team.length=', team.length);
    
    this.updateSlots();
    this.renderGrid();
    const source = fromCloud ? '云端' : '本地';
    this.showToast(`已加载${source}预设${slot + 1}（${team.length}只）`);
    
    // 刷新详情面板
    if (this.selectedDetailId) {
      const data = window.PokemonData.POKEMON_DATA.find(p => p.id === this.selectedDetailId);
      if (data) this.showDetail(data);
    }
  },

  updatePresetButtons() {
    for (let player = 1; player <= 2; player++) {
      for (let slot = 0; slot < 3; slot++) {
        const hasData = !!localStorage.getItem(this.getPresetKey(player, slot));
        const loadBtn = document.querySelector(`.preset-load-btn[data-player="${player}"][data-slot="${slot}"]`);
        if (loadBtn) {
          loadBtn.classList.toggle('has-data', hasData);
        }
      }
    }
  },

  checkReady() {
    const mode = window.ModeUI ? window.ModeUI.getMode() : null;

    // 图鉴模式：始终可点（完成编辑）
    if (mode === 'dex') {
      this.startBtn.disabled = false;
      return;
    }

    // 队伍编辑模式：始终可点（允许空队伍直接完成编辑退出）
    // 双保险：既看 mode，也看按钮文案（避免 mode 未同步时的误判）
    if (mode === 'team-edit' || this.startBtn.textContent === '完成编辑') {
      this.startBtn.disabled = false;
      return;
    }

    if (mode === 'trainer' || mode === 'elite' || mode === 'elitefour' || mode === 'gym') {
      const playerNum = window.ModeUI.getChallengePlayer();
      const team = playerNum === 1 ? this.selectedP1 : this.selectedP2;
      this.startBtn.disabled = team.length < 1;
      return;
    }
    
    // PvP模式：当前正在选择的玩家至少1只
    const playerNum = this.currentSelectingPlayer;
    const team = playerNum === 1 ? this.selectedP1 : this.selectedP2;
    this.startBtn.disabled = team.length < 1;
  },

  // === NPC预览面板（挑战模式小精灵选择时展示3个NPC） ===
  showNPCPreviewPanel() {
    let panel = document.getElementById('npc-preview-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'npc-preview-panel';
      panel.className = 'npc-preview-panel';
      // 插入到详情面板后面
      const detail = document.getElementById('pokemon-detail');
      if (detail && detail.parentNode) {
        detail.parentNode.appendChild(panel);
      } else {
        document.querySelector('.select-main').appendChild(panel);
      }
    }
    panel.style.display = 'block';
    this.updateNPCPreviewPanel();
  },

  hideNPCPreviewPanel() {
    const panel = document.getElementById('npc-preview-panel');
    if (panel) panel.style.display = 'none';
  },

  updateNPCPreviewPanel() {
    const panel = document.getElementById('npc-preview-panel');
    if (!panel || panel.style.display === 'none') return;
    const npcs = window.ChallengeUI ? window.ChallengeUI.previewNPCs : null;
    if (!npcs || npcs.length === 0) {
      panel.innerHTML = '<p class="npc-preview-empty">等待生成对手…</p>';
      return;
    }

    const cm = window.ChallengeMode;
    const expandedIdx = this._expandedNPCIdx;

    panel.innerHTML = `
      <h3 class="npc-preview-title">挑战对手</h3>
      <div class="npc-preview-list">
        ${npcs.map((npc, i) => {
          const sprite = window.GameData.getNpcSprite(npc.trainer.sprite);
          const diffLabel = cm ? cm.getDifficultyLabel(npc.difficulty) : '';
          const isExpanded = expandedIdx === i;

          let pokemonHtml = '';
          if (isExpanded && npc.team) {
            pokemonHtml = `
              <div class="npc-team-expand">
                ${npc.team.map((p, pi) => {
                  const tier = window.GameData.getTier(p);
                  return `
                    <div class="npc-team-pokemon" onclick="window.SelectUI.showNPCPokemonDetail(${i}, ${pi})">
                      <div class="npc-team-sprite" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
                      <div class="npc-team-info">
                        <span class="npc-team-name">${p.name}</span>
                        <span class="tier-badge tier-${tier}">${tier}</span>
                        <span class="npc-team-level">Lv.${p.level || 70}</span>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            `;
          }

          return `
            <div class="npc-preview-card npc-preview-${npc.difficulty} ${isExpanded ? 'expanded' : ''}"
                 onclick="window.SelectUI.toggleNPCExpand(${i})">
              <div class="npc-preview-num">第${i+1}战</div>
              <div class="npc-preview-portrait" style="background-image: url('${sprite}')"></div>
              <div class="npc-preview-info">
                <div class="npc-preview-name">${npc.trainer.name}</div>
                <div class="difficulty-tag difficulty-${npc.difficulty}">${diffLabel}</div>
              </div>
              <div class="npc-preview-pokemon">
                <span class="npc-preview-hint">${npc.team ? npc.team.length : 6}只精灵 ▼</span>
              </div>
            </div>
            ${pokemonHtml}
          `;
        }).join('')}
      </div>
    `;
  },

  // 展开/折叠NPC精灵列表
  toggleNPCExpand(idx) {
    if (this._expandedNPCIdx === idx) {
      this._expandedNPCIdx = null;
    } else {
      this._expandedNPCIdx = idx;
    }
    this.updateNPCPreviewPanel();
  },

  // 查看NPC精灵详情（在详情视图中展示）
  showNPCPokemonDetail(npcIdx, pokemonIdx) {
    const npcs = window.ChallengeUI ? window.ChallengeUI.previewNPCs : null;
    if (!npcs || !npcs[npcIdx] || !npcs[npcIdx].team) return;
    const p = npcs[npcIdx].team[pokemonIdx];
    if (!p) return;

    // 用原始数据查找对应的POKEMON_DATA来复用showDetail
    const data = window.PokemonData.POKEMON_DATA.find(d => d.id === p.id);
    if (data) {
      this.showDetail(data);
    }
  },

  showToast(msg, duration) {
    duration = duration || 2500;
    let toast = document.getElementById('sync-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'sync-toast';
      toast.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%) scale(0.8);background:rgba(0,0,0,0.85);color:#fff;padding:15px 30px;border-radius:10px;font-size:14px;z-index:99999;opacity:0;transition:all 0.3s;pointer-events:none;text-align:center;max-width:90vw;';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = '1';
    toast.style.transform = 'translate(-50%,-50%) scale(1)';
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translate(-50%,-50%) scale(0.8)';
    }, duration);
  },
  
  async startBattle() {
    const mode = window.ModeUI ? window.ModeUI.getMode() : null;
    const returnTarget = window.ModeUI ? window.ModeUI.editReturnTarget : 'mode';

    // 图鉴浏览模式：上传归属数据后返回
    if (this.dexBrowseMode) {
      const raw = localStorage.getItem('pokemon_ownership');
      let ownershipData = {};
      if (raw) { try { ownershipData = JSON.parse(raw); } catch {} }
      if (window.TeamSync && window.TeamSync.uploadOwnership) {
        this.showToast('正在上传归属数据…');
        window.TeamSync.uploadOwnership(ownershipData).then(result => {
          if (result && result.success) {
            this.showToast('归属数据已同步到云端');
          } else {
            this.showToast('归属数据已保存（云端同步失败）');
          }
        });
      } else {
        this.showToast('归属数据已保存');
      }
      this.dexBrowseMode = false;
      this.selectScreen.classList.remove('active');
      setTimeout(() => {
        if (window.ModeUI) window.ModeUI.backToMode();
      }, 600);
      return;
    }

    // 队伍编辑模式：保存队伍后返回
    if (mode === 'team-edit') {
      const playerNum = window.ModeUI.challengePlayer || 1;
      const slot = window.ModeUI.dexSelectedSlot != null ? window.ModeUI.dexSelectedSlot : 0;
      const team = playerNum === 1 ? this.selectedP1 : this.selectedP2;
      const ids = team.map(p => p.id);
      // 保存到 localStorage
      const key = this.getPresetKey(playerNum, slot);
      try {
        localStorage.setItem(key, JSON.stringify(ids));
      } catch {}
      // 上传云端
      if (window.TeamSync) {
        window.TeamSync.upload(playerNum, slot, ids);
      }
      const teamLabel = `玩家${playerNum} 队伍${slot + 1}`;
      this.showToast(`${teamLabel} 已保存（${ids.length}只）`);

      // 清理编辑状态后返回
      this.selectScreen.classList.remove('active');
      setTimeout(() => {
        if (window.ModeUI) window.ModeUI.backToMode();
      }, 800);
      return;
    }

    // PvP队伍编辑：保存后返回PvP概览页
    if (returnTarget === 'pvp-overview') {
      const playerNum = window.ModeUI.challengePlayer || 1;
      const slot = window.ModeUI.dexSelectedSlot != null ? window.ModeUI.dexSelectedSlot : 0;
      const team = playerNum === 1 ? this.selectedP1 : this.selectedP2;
      const ids = team.map(p => p.id);
      const key = this.getPresetKey(playerNum, slot);
      try {
        localStorage.setItem(key, JSON.stringify(ids));
      } catch {}
      if (window.TeamSync) {
        window.TeamSync.upload(playerNum, slot, ids);
      }
      this.showToast(`已保存 玩家${playerNum} 队伍${slot + 1}（${ids.length}只）`);

      this.selectScreen.classList.remove('active');
      setTimeout(() => {
        if (window.ModeUI) window.ModeUI.showPvpTeamOverview();
      }, 800);
      return;
    }

    // 战斗模式的队伍编辑：确认队伍后保存并返回队伍展示页面
    if (returnTarget === 'showcase') {
      const playerNum = (mode === 'pvp')
        ? this.currentSelectingPlayer
        : window.ModeUI.getChallengePlayer();
      const team = playerNum === 1 ? this.selectedP1 : this.selectedP2;

      // 保存队伍到 localStorage（用当前选定的 slot，允许空列表）
      const slot = window.ModeUI.dexSelectedSlot != null ? window.ModeUI.dexSelectedSlot : 0;
      const ids = team.map(p => p.id);
      const key = this.getPresetKey(playerNum, slot);
      try {
        localStorage.setItem(key, JSON.stringify(ids));
      } catch {}
      if (window.TeamSync) {
        window.TeamSync.upload(playerNum, slot, ids);
      }

      // PvP：检查对方是否也有队伍
      if (mode === 'pvp') {
        const oppNum = playerNum === 1 ? 2 : 1;
        const oppHasPreset = await window.ModeUI.checkHasPreset(oppNum);
        if (!oppHasPreset) {
          this.showToast(`已保存 玩家${playerNum} 队伍${slot + 1}，即将选择玩家${oppNum}队伍`);
          this.selectScreen.classList.remove('active');
          setTimeout(() => {
            window.ModeUI.challengePlayer = oppNum;
            window.ModeUI._pvpSelectingPlayer = oppNum;
            window.ModeUI.showPvpTeamSelect();
          }, 1500);
          return;
        }
      }

      // 锦标赛模式：编辑完队伍后直接启动锦标赛，跳过队伍展示页
      if (mode === 'tournament' && window.TournamentUI) {
        const team = playerNum === 1 ? this.selectedP1 : this.selectedP2;
        if (team && team.length > 0) {
          this.selectScreen.classList.remove('active');
          window.TournamentUI.startTournament(playerNum, team);
          return;
        }
      }

      // 进入队伍展示页面
      this.selectScreen.classList.remove('active');
      if (window.TeamShowcaseUI) window.TeamShowcaseUI.show();
      return;
    }

    // 默认（无模式或返回模式选择）：直接返回模式选择
    this.selectScreen.classList.remove('active');
    if (window.ModeUI) window.ModeUI.backToMode();
  },
  
  deepClonePokemon(p) {
    return JSON.parse(JSON.stringify(p));
  },
  
  // === 场间选派界面 ===
  showBetweenScreen() {
    const gs = window.gameState;
    this.betweenScreen.style.display = 'flex';
    this.betweenScreen.innerHTML = `
      <div class="between-content">
        <div class="between-header">
          <button class="back-btn" id="back-to-select-from-between">← 返回队伍选择</button>
          <h2>第${gs.battleCount + 1}场战斗 — 选派宝可梦</h2>
        </div>
        <p class="between-hint">双方各选择一只宝可梦派出，HP和异常状态会继承上一场战斗</p>
        <div class="between-players">
          <div class="between-player between-p1">
            <h3>玩家1 剩余队伍 (${gs.p1Alive.filter(p => p.currentHP > 0).length}/${gs.p1Alive.length}只存活)</h3>
            <div class="between-team" id="between-p1-team">
              ${gs.p1Alive.map((p, i) => this.renderBetweenPokemon(p, i, 1)).join('')}
            </div>
            ${gs.activeP1 ? `<div class="active-pokemon">已派出: <strong>${gs.activeP1.name}</strong> (HP ${gs.activeP1.currentHP}/${gs.activeP1.stats.maxHP})</div>` : '<div class="active-pokemon waiting">等待选择…</div>'}
          </div>
          <div class="between-player between-p2">
            <h3>玩家2 剩余队伍 (${gs.p2Alive.filter(p => p.currentHP > 0).length}/${gs.p2Alive.length}只存活)</h3>
            <div class="between-team" id="between-p2-team">
              ${gs.p2Alive.map((p, i) => this.renderBetweenPokemon(p, i, 2)).join('')}
            </div>
            ${gs.activeP2 ? `<div class="active-pokemon">已派出: <strong>${gs.activeP2.name}</strong> (HP ${gs.activeP2.currentHP}/${gs.activeP2.stats.maxHP})</div>` : '<div class="active-pokemon waiting">等待选择…</div>'}
          </div>
        </div>
        <button id="start-round-btn" class="start-round-btn" disabled>开始战斗</button>
      </div>
    `;
    
    document.getElementById('start-round-btn').addEventListener('click', () => this.beginBattle());
    document.getElementById('back-to-select-from-between').addEventListener('click', () => this.backToPvpTeamOverview());
  },
  
  renderBetweenPokemon(p, i, playerNum) {
    const fainted = p.currentHP <= 0;
    const hpRatio = p.currentHP / p.stats.maxHP;
    const hpColor = hpRatio > 0.5 ? '#4caf50' : hpRatio > 0.2 ? '#ff9800' : '#f44336';
    const statusMap = { burn: '灼伤', poison: '中毒', paralyze: '麻痹', freeze: '冰冻', sleep: '睡眠', confuse: '混乱' };

    const typeMap = {
      Normal: '一般', Fire: '火', Water: '水', Electric: '电', Grass: '草', Ice: '冰',
      Fighting: '格斗', Poison: '毒', Ground: '地面', Flying: '飞行', Psychic: '超能',
      Bug: '虫', Rock: '岩石', Ghost: '幽灵', Dragon: '龙', Dark: '恶', Steel: '钢', Fairy: '妖精'
    };
    const typeTags = (p.types || []).map(t => `<span class="bp-type type-${t.toLowerCase()}">${typeMap[t] || t}</span>`).join('');

    return `
      <div class="between-pokemon ${fainted ? 'fainted' : ''} ${p === window.gameState.activeP1 || p === window.gameState.activeP2 ? 'active-selected' : ''}" 
           onclick="${fainted ? '' : `window.SelectUI.selectForBattle(${playerNum}, ${i})`}">
        <div class="bp-sprite" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
        <div class="bp-name">${p.name}</div>
        <div class="bp-types">${typeTags}</div>
        <div class="bp-hp-bar"><div class="bp-hp-fill" style="width:${hpRatio*100}%;background:${hpColor}"></div></div>
        <div class="bp-hp">${p.currentHP}/${p.stats.maxHP}</div>
        ${p.status ? `<div class="bp-status status-${p.status}">${statusMap[p.status] || p.status}</div>` : ''}
        ${fainted ? '<div class="bp-fainted-label">已倒下</div>' : ''}
      </div>
    `;
  },
  
  selectForBattle(playerNum, index) {
    const gs = window.gameState;
    const team = playerNum === 1 ? gs.p1Alive : gs.p2Alive;
    const pokemon = team[index];
    
    if (!pokemon || pokemon.currentHP <= 0) return;
    
    if (playerNum === 1) {
      gs.activeP1 = pokemon;
    } else {
      gs.activeP2 = pokemon;
    }
    
    // 刷新界面
    this.showBetweenScreen();
    
    // 检查是否双方都已选
    const btn = document.getElementById('start-round-btn');
    btn.disabled = !(gs.activeP1 && gs.activeP2);
  },
  
  beginBattle() {
    const gs = window.gameState;
    if (!gs.activeP1 || !gs.activeP2) return;
    
    this.betweenScreen.style.display = 'none';
    this.battleScreen.style.display = 'flex';
    
    window.BattleController.startBattle(gs.activeP1, gs.activeP2, gs.weather);
  },
  
  // === 战斗结束后回到场间 ===
  onBattleEnd(winner) {
    const gs = window.gameState;
    gs.battleCount++;
    
    // 天气继承(如果还有回合)
    gs.weather = null;

    // PvP经验发放改为在最终胜负确定后，仅给胜方精灵发放
    // 检查胜负
    if (gs.p1Alive.every(p => p.currentHP <= 0)) {
      this.showFinalResult('P2');
      return;
    }
    if (gs.p2Alive.every(p => p.currentHP <= 0)) {
      this.showFinalResult('P1');
      return;
    }
    
    // 回到场间选派
    gs.activeP1 = null;
    gs.activeP2 = null;
    this.battleScreen.style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';
    this.showBetweenScreen();
  },
  
  showFinalResult(winner) {
    const gs = window.gameState;
    const winnerIsP1 = winner === 'P1';
    const winnerName = winnerIsP1 ? gs.p1Name : gs.p2Name;
    const winnerGender = winnerIsP1 ? gs.p1Gender : gs.p2Gender;
    const winnerSprite = winnerGender === 'male' ? 'trainer-male.png?v=2' : 'trainer-female.png?v=2';

    // 记录胜方存活精灵的胜场+发放经验（同步到数据库）
    if (window.GameData) {
      const winnerTeam = winnerIsP1 ? gs.p1Team : gs.p2Team;
      const winnerAliveIds = winnerTeam.filter(p => p.currentHP > 0).map(p => p.id);
      if (winnerAliveIds.length > 0) {
        // 记录胜场
        window.GameData.recordWin(winnerAliveIds);
        // 仅给胜方存活精灵发放经验（经验按playerNum-pokemonId存储，天然覆盖该玩家所有队伍中的同只精灵）
        const winnerNum = winnerIsP1 ? 1 : 2;
        for (const pokemonId of winnerAliveIds) {
          window.GameData.addExp(winnerNum, pokemonId, 0.5);
        }
      }
    }

    this.battleScreen.style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';
    this.betweenScreen.style.display = 'flex';

    // 收集已展示进化提示的精灵ID（同一只精灵只保留一个进化提示）
    const evoShownIds = new Set();
    const renderFinalPokemon = (p, playerNum) => {
      const exp = window.GameData.getExp(playerNum, p.id);
      const evoData = window.PokemonData.EVOLUTION_DATA[p.id];
      const evoInfo = evoData ? `进化门槛: ${evoData.expLevel}` : '已最终形态';
      const canEvolve = evoData && exp >= evoData.expLevel;
      // 同一只精灵只在第一次出现时显示进化提示
      const showEvoBadge = canEvolve && !evoShownIds.has(p.id);
      if (canEvolve) evoShownIds.add(p.id);
      const targetData = evoData ? window.PokemonData.POKEMON_DATA.find(d => d.id === evoData.to) : null;
      const evoBadge = showEvoBadge && targetData
        ? `<span class="evo-sparkle-badge">⚡ 可进化为 ${targetData.name}!</span>`
        : '';
      return `
        <div class="final-pokemon ${p.currentHP <= 0 ? 'fainted' : 'survived'} ${showEvoBadge ? 'evo-ready-pokemon' : ''}">
          ${p.name} — HP ${p.currentHP}/${p.stats.maxHP} ${p.status ? '(' + p.status + ')' : ''}
          <span class="exp-info ${showEvoBadge ? 'can-evolve' : ''}">经验: ${exp.toFixed(1)} | ${evoInfo}${showEvoBadge ? ' ⬆可进化!' : ''}</span>
          ${evoBadge}
        </div>
      `;
    };

    this.betweenScreen.innerHTML = `
      <div class="final-result">
        <div class="final-winner">
          <div class="final-trainer-sprite" style="background-image: url('assets/trainers/${winnerSprite}?v=2')"></div>
          <h1>${winnerName} 获得最终胜利！</h1>
        </div>
        <div class="final-stats">
          <p>总共进行了 ${gs.battleCount} 场战斗</p>
          <div class="final-teams">
            <div class="final-team">
              <h3>${gs.p1Name}</h3>
              <div class="final-team-sprites">
                ${gs.p1Team.map(p => `
                  <div class="final-team-sprite ${p.currentHP <= 0 ? 'fainted' : 'survived'}" title="${p.name} HP:${p.currentHP}/${p.stats.maxHP}" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
                `).join('')}
              </div>
              ${gs.p1Team.map(p => renderFinalPokemon(p, 1)).join('')}
            </div>
            <div class="final-team">
              <h3>${gs.p2Name}</h3>
              <div class="final-team-sprites">
                ${gs.p2Team.map(p => `
                  <div class="final-team-sprite ${p.currentHP <= 0 ? 'fainted' : 'survived'}" title="${p.name} HP:${p.currentHP}/${p.stats.maxHP}" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
                `).join('')}
              </div>
              ${gs.p2Team.map(p => renderFinalPokemon(p, 2)).join('')}
            </div>
          </div>
        </div>
        <div class="final-result-buttons">
          <button id="final-to-mode-btn" class="restart-btn">返回首页</button>
        </div>
      </div>
    `;
    document.getElementById('final-to-mode-btn').addEventListener('click', () => {
      this.betweenScreen.style.display = 'none';
      const overlay = document.getElementById('result-overlay');
      if (overlay) { overlay.style.display = 'none'; overlay.classList.remove('show'); }
      if (window.AudioManager) window.AudioManager.stopBGM();
      if (window.ModeUI) window.ModeUI.backToMode();
    });
  },

  // PvP模式：从场间界面返回队伍选择页
  backToPvpTeamOverview() {
    // 隐藏战斗和场间界面
    this.battleScreen.style.display = 'none';
    this.betweenScreen.style.display = 'none';
    const overlay = document.getElementById('result-overlay');
    if (overlay) {
      overlay.style.display = 'none';
      overlay.classList.remove('show');
    }
    // 重置游戏状态
    const gs = window.gameState;
    if (gs) {
      gs.p1Team = [];
      gs.p2Team = [];
      gs.p1Alive = [];
      gs.p2Alive = [];
      gs.activeP1 = null;
      gs.activeP2 = null;
      gs.battleCount = 0;
      gs.weather = null;
    }
    // 清空日志
    const logEl = document.getElementById('battle-log-content');
    if (logEl) logEl.innerHTML = '';
    // 返回队伍选择页
    if (window.ModeUI) window.ModeUI.showPvpTeamOverview();
  },

  resetToSelectScreen() {
    // 重置游戏状态
    const gs = window.gameState;
    gs.p1Team = [];
    gs.p2Team = [];
    gs.p1Alive = [];
    gs.p2Alive = [];
    gs.activeP1 = null;
    gs.activeP2 = null;
    gs.battleCount = 0;
    gs.weather = null;

    // 清空日志
    const logEl = document.getElementById('battle-log-content');
    if (logEl) logEl.innerHTML = '';

    // 隐藏战斗和场间界面, 显示小精灵选择界面
    this.battleScreen.style.display = 'none';
    this.betweenScreen.style.display = 'none';
    this.selectScreen.style.display = 'flex';
    const overlay = document.getElementById('result-overlay');
    if (overlay) {
      overlay.style.display = 'none';
      overlay.classList.remove('show');
    }

    // 重置小精灵选择状态
    this.currentSelectingPlayer = 1;
    this.selectedP1 = [];
    this.selectedP2 = [];
    this.searchQuery = '';
    this.selectedDetailId = null;

    const searchInput = document.getElementById('pokemon-search');
    if (searchInput) searchInput.value = '';
    if (this.clearSearchBtn) this.clearSearchBtn.style.display = 'none';

    // 玩家切换按钮复位
    // 切换回玩家1
    this.switchToPlayer(1);

    this.checkReady();

    // 清空详情面板，回到列表视图
    this.backToList();
  }
};

window.SelectUI = SelectUI;
