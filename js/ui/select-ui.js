// === 选机界面 ===

const SelectUI = {
  selectedP1: [],
  selectedP2: [],
  currentSelectingPlayer: 1,
  maxTeamSize: 5,
  searchQuery: '',
  selectedDetailId: null,
  
  init() {
    this.gridEl = document.getElementById('pokemon-grid');
    this.detailEl = document.getElementById('pokemon-detail');
    this.p1SlotsEl = document.getElementById('p1-slots');
    this.p2SlotsEl = document.getElementById('p2-slots');
    this.p1CountEl = document.getElementById('p1-count');
    this.p2CountEl = document.getElementById('p2-count');
    this.startBtn = document.getElementById('start-battle-btn');
    this.currentPlayerEl = document.getElementById('current-player');
    this.selectScreen = document.getElementById('select-screen');
    this.battleScreen = document.getElementById('battle-scene');
    this.betweenScreen = document.getElementById('between-screen');
    this.searchInput = document.getElementById('pokemon-search');
    this.clearSearchBtn = document.getElementById('clear-search-btn');
    this.switchP1Btn = document.getElementById('switch-to-p1');
    this.switchP2Btn = document.getElementById('switch-to-p2');
    this.trainerP1El = document.getElementById('trainer-p1');
    this.trainerP2El = document.getElementById('trainer-p2');
    
    // 初始化音频系统
    if (window.AudioManager) {
      AudioManager.init();
      // 音频按钮事件
      const bgmBtn = document.getElementById('btn-bgm');
      const sfxBtn = document.getElementById('btn-sfx');
      const cryBtn = document.getElementById('btn-cry');
      if (bgmBtn) bgmBtn.addEventListener('click', () => {
        const on = AudioManager.toggleBGM();
        bgmBtn.classList.toggle('muted', !on);
        if (on) AudioManager.startSelectBGM();
      });
      if (sfxBtn) sfxBtn.addEventListener('click', () => {
        const on = AudioManager.toggleSFX();
        sfxBtn.classList.toggle('muted', !on);
      });
      if (cryBtn) cryBtn.addEventListener('click', () => {
        const on = AudioManager.toggleCry();
        cryBtn.classList.toggle('muted', !on);
      });
      // 用户首次点击时启动选机BGM
      document.addEventListener('click', function startAudio() {
        AudioManager.resume();
        if (AudioManager.bgmEnabled) AudioManager.startSelectBGM();
        document.removeEventListener('click', startAudio);
      });
    }
    
    this.renderGrid();
    this.updateSlots();
    
    // 开始战斗
    this.startBtn.addEventListener('click', () => this.startBattle());
    
    // 分享队伍
    const shareBtn = document.getElementById('share-team-btn');
    if (shareBtn) shareBtn.addEventListener('click', () => this.shareTeam());
    
    // 导入队伍
    const importBtn = document.getElementById('import-team-btn');
    if (importBtn) importBtn.addEventListener('click', () => this.importTeam());
    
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
    
    // 玩家切换按钮
    this.switchP1Btn.addEventListener('click', () => this.switchToPlayer(1));
    this.switchP2Btn.addEventListener('click', () => this.switchToPlayer(2));
    
    // 常用队伍预设按钮
    document.querySelectorAll('.preset-save-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.savePreset(parseInt(btn.dataset.player), parseInt(btn.dataset.slot));
      });
    });
    document.querySelectorAll('.preset-load-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.loadPreset(parseInt(btn.dataset.player), parseInt(btn.dataset.slot));
      });
    });
    
    // 初始化只显示玩家1的队伍栏
    this.switchToPlayer(1);
    this.updatePresetButtons();
  },
  
  // === 搜索过滤 ===
  getFilteredPokemon() {
    if (!this.searchQuery) return window.PokemonData.POKEMON_DATA;
    const q = this.searchQuery.toLowerCase();
    return window.PokemonData.POKEMON_DATA.filter(p => 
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
      
      // 高亮已选中的宝可梦(当前玩家)
      const currentTeam = this.currentSelectingPlayer === 1 ? this.selectedP1 : this.selectedP2;
      if (currentTeam.some(p => p.id === data.id)) {
        card.classList.add('selected');
      }
      // 标记另一个玩家已选的(不可重复选)
      const otherTeam = this.currentSelectingPlayer === 1 ? this.selectedP2 : this.selectedP1;
      if (otherTeam.some(p => p.id === data.id)) {
        card.classList.add('taken-by-other');
      }
      
      card.innerHTML = `
        <div class="sprite-container" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>
        <div class="card-name">${data.name}</div>
        <div class="card-dex">#${String(data.id).padStart(3, '0')}</div>
        <div class="card-types">${data.types.map(t => `<span class="type-badge type-${t.toLowerCase()}">${this.typeName(t)}</span>`).join('')}</div>
      `;
      card.addEventListener('click', () => this.showDetail(data));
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
    if (inCurrent) {
      actionBtn = `<button class="select-btn remove-from-team" onclick="SelectUI.removePokemonById(${data.id})">从队伍中移除</button>`;
    } else if ((this.currentSelectingPlayer === 1 ? inP2 : inP1)) {
      actionBtn = `<button class="select-btn disabled" disabled>已被对方选中</button>`;
    } else if (currentTeam.length >= this.maxTeamSize) {
      actionBtn = `<button class="select-btn disabled" disabled>队伍已满</button>`;
    } else {
      actionBtn = `<button class="select-btn" onclick="SelectUI.selectPokemon(${data.id})">加入${this.currentSelectingPlayer === 1 ? '玩家1' : '玩家2'}队伍</button>`;
    }
    
    this.detailEl.innerHTML = `
      <div class="detail-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>
      <div class="detail-header">
        <h3>${data.name} <span class="dex-num">#${String(data.id).padStart(3, '0')}</span></h3>
        <button class="detail-close-btn" onclick="SelectUI.closeDetail()">×</button>
        <div class="detail-types">${data.types.map(t => `<span class="type-badge type-${t.toLowerCase()}">${this.typeName(t)}</span>`).join('')}</div>
      </div>
      <div class="ability">特性: <strong>${data.abilityName}</strong> <span class="ability-en">(${data.ability})</span></div>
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
  },
  
  closeDetail() {
    this.selectedDetailId = null;
    this.detailEl.innerHTML = '<p style="color:#888;text-align:center;padding:20px">点击宝可梦查看详情</p>';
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
      'mirror_move': '模仿对方', 'spikes': '撒菱'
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

    // 高亮当前训练师
    if (this.trainerP1El) this.trainerP1El.classList.toggle('active', num === 1);
    if (this.trainerP2El) this.trainerP2El.classList.toggle('active', num === 2);
    
    // 只显示当前玩家的队伍栏，隐藏另一方以节省空间
    const sidebarP1 = document.querySelector('.team-sidebar:first-child');
    const sidebarP2 = document.querySelector('.team-sidebar:last-child');
    if (sidebarP1) sidebarP1.classList.toggle('sidebar-hidden', num !== 1);
    if (sidebarP2) sidebarP2.classList.toggle('sidebar-hidden', num !== 2);
    
    this.renderGrid();
    
    // 刷新详情面板
    if (this.selectedDetailId) {
      const data = window.PokemonData.POKEMON_DATA.find(p => p.id === this.selectedDetailId);
      if (data) this.showDetail(data);
    }
  },
  
  // === 更新队伍槽位显示 ===
  updateSlots() {
    this.renderSlots(this.p1SlotsEl, this.selectedP1, 1);
    this.renderSlots(this.p2SlotsEl, this.selectedP2, 2);
    this.p1CountEl.textContent = this.selectedP1.length;
    this.p2CountEl.textContent = this.selectedP2.length;
    this.checkReady();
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
            <button class="slot-move-btn up" onclick="SelectUI.movePokemon(${playerNum}, ${i}, -1)" ${i === 0 ? 'disabled' : ''}>▲</button>
            <button class="slot-move-btn down" onclick="SelectUI.movePokemon(${playerNum}, ${i}, 1)" ${i === team.length - 1 ? 'disabled' : ''}>▼</button>
            <button class="slot-remove" onclick="SelectUI.removePokemon(${playerNum}, ${i})">×</button>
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
    // 只存储 id 列表（spriteId/name 可从数据重建）
    const ids = team.map(p => p.id);
    try {
      localStorage.setItem(this.getPresetKey(player, slot), JSON.stringify(ids));
      this.showToast(`玩家${player} 预设${slot + 1} 已保存（${ids.length}只）`);
      this.updatePresetButtons();
    } catch(e) {
      this.showToast('保存失败：浏览器不支持本地存储');
      return;
    }
    // 询问是否上传到云端
    if (window.TeamSync) {
      const upload = confirm(`是否将玩家${player}的队伍上传到云端？\n上传后可在其他设备上导入。`);
      if (upload) {
        this.showToast('正在上传队伍...');
        // 只上传当前玩家的队伍，对方位置存null
        const p1Data = player === 1 ? ids : (this.selectedP2.length > 0 ? this.selectedP2.map(p => p.id) : []);
        const p2Data = player === 2 ? ids : (this.selectedP1.length > 0 ? this.selectedP1.map(p => p.id) : []);
        const result = await TeamSync.share(p1Data, p2Data, player);
        if (result.success) {
          this.showToast(`上传成功！队伍码: ${result.code}（已复制）`, 4000);
          try { await navigator.clipboard.writeText(result.code); } catch(_){}
        } else {
          this.showToast('上传失败: ' + result.error);
        }
      }
    }
  },

  loadPreset(player, slot) {
    let ids;
    try {
      const raw = localStorage.getItem(this.getPresetKey(player, slot));
      if (!raw) {
        this.showToast(`玩家${player} 预设${slot + 1} 为空`);
        return;
      }
      ids = JSON.parse(raw);
    } catch(e) {
      this.showToast('读取预设失败');
      return;
    }
    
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
      const pokemon = window.PokemonData.createPokemon(id);
      if (pokemon) team.push(pokemon);
    }
    
    this.updateSlots();
    this.renderGrid();
    this.showToast(`已加载玩家${player} 预设${slot + 1}（${team.length}只）`);
    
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
    const p1Ready = this.selectedP1.length >= 1;
    const p2Ready = this.selectedP2.length >= 1;
    this.startBtn.disabled = !(p1Ready && p2Ready);
  },

  // 分享队伍到云端（保留按钮但改为提示走保存预设）
  async shareTeam() {
    this.showToast('请在队伍栏点"存1/存2/存3"保存\n保存后会提示上传云端');
  },

  // 从云端导入队伍
  async importTeam() {
    const code = prompt('请输入6位队伍码:');
    if (!code) return;
    this.showToast('正在导入队伍...');
    const result = await TeamSync.import(code);
    if (result.success) {
      // 用ID列表重建队伍
      const p1Ids = result.player1 || [];
      const p2Ids = result.player2 || [];
      
      // 重建玩家1队伍
      this.selectedP1.length = 0;
      for (const id of p1Ids) {
        const pokemon = window.PokemonData.createPokemon(id);
        if (pokemon) this.selectedP1.push(pokemon);
      }
      
      // 重建玩家2队伍
      this.selectedP2.length = 0;
      for (const id of p2Ids) {
        const pokemon = window.PokemonData.createPokemon(id);
        if (pokemon) this.selectedP2.push(pokemon);
      }
      
      this.currentPlayer = 1;
      this.updateCurrentPlayerUI();
      this.updateSlots();
      this.renderGrid();
      this.checkReady();
      
      const total = this.selectedP1.length + this.selectedP2.length;
      this.showToast(`导入成功！玩家1: ${this.selectedP1.length}只, 玩家2: ${this.selectedP2.length}只`, 3000);
    } else {
      this.showToast('导入失败: ' + result.error);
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
  
  startBattle() {
    if (this.selectedP1.length < 1 || this.selectedP2.length < 1) return;
    
    // 初始化游戏状态
    window.gameState = {
      p1Team: this.selectedP1.map(p => ({ ...p })),
      p2Team: this.selectedP2.map(p => ({ ...p })),
      p1Alive: this.selectedP1.map(p => this.deepClonePokemon(p)),
      p2Alive: this.selectedP2.map(p => this.deepClonePokemon(p)),
      activeP1: null,
      activeP2: null,
      p1Name: '宠物小精灵训练师 - 超',
      p2Name: '宠物小精灵训练师 - 图南',
      p1Gender: 'male',
      p2Gender: 'female',
      battleCount: 0,
      weather: null
    };
    
    this.selectScreen.style.display = 'none';
    this.betweenScreen.style.display = 'flex';
    this.showBetweenScreen();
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
          <button class="back-btn" id="back-to-select-from-between">← 返回选机</button>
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
    document.getElementById('back-to-select-from-between').addEventListener('click', () => this.resetToSelectScreen());
  },
  
  renderBetweenPokemon(p, i, playerNum) {
    const fainted = p.currentHP <= 0;
    const hpRatio = p.currentHP / p.stats.maxHP;
    const hpColor = hpRatio > 0.5 ? '#4caf50' : hpRatio > 0.2 ? '#ff9800' : '#f44336';
    const statusMap = { burn: '灼伤', poison: '中毒', paralyze: '麻痹', freeze: '冰冻', sleep: '睡眠', confuse: '混乱' };
    
    return `
      <div class="between-pokemon ${fainted ? 'fainted' : ''} ${p === window.gameState.activeP1 || p === window.gameState.activeP2 ? 'active-selected' : ''}" 
           onclick="${fainted ? '' : `SelectUI.selectForBattle(${playerNum}, ${i})`}">
        <div class="bp-sprite" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
        <div class="bp-name">${p.name}</div>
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

    this.battleScreen.style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';
    this.betweenScreen.style.display = 'flex';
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
              ${gs.p1Team.map(p => `
                <div class="final-pokemon ${p.currentHP <= 0 ? 'fainted' : 'survived'}">
                  ${p.name} — HP ${p.currentHP}/${p.stats.maxHP} ${p.status ? '(' + p.status + ')' : ''}
                </div>
              `).join('')}
            </div>
            <div class="final-team">
              <h3>${gs.p2Name}</h3>
              <div class="final-team-sprites">
                ${gs.p2Team.map(p => `
                  <div class="final-team-sprite ${p.currentHP <= 0 ? 'fainted' : 'survived'}" title="${p.name} HP:${p.currentHP}/${p.stats.maxHP}" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
                `).join('')}
              </div>
              ${gs.p2Team.map(p => `
                <div class="final-pokemon ${p.currentHP <= 0 ? 'fainted' : 'survived'}">
                  ${p.name} — HP ${p.currentHP}/${p.stats.maxHP} ${p.status ? '(' + p.status + ')' : ''}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
        <button id="back-to-select-btn" class="restart-btn">返回选机界面</button>
      </div>
    `;
    document.getElementById('back-to-select-btn').addEventListener('click', () => {
      this.resetToSelectScreen();
    });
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

    // 隐藏战斗和场间界面, 显示选机界面
    this.battleScreen.style.display = 'none';
    this.betweenScreen.style.display = 'none';
    this.selectScreen.style.display = 'flex';
    const overlay = document.getElementById('result-overlay');
    if (overlay) {
      overlay.style.display = 'none';
      overlay.classList.remove('show');
    }

    // 重置选机状态
    this.currentSelectingPlayer = 1;
    this.selectedP1 = [];
    this.selectedP2 = [];
    this.searchQuery = '';
    this.selectedDetailId = null;

    const searchInput = document.getElementById('pokemon-search');
    if (searchInput) searchInput.value = '';
    if (this.clearSearchBtn) this.clearSearchBtn.style.display = 'none';

    // 玩家切换按钮复位
    if (this.switchP1Btn) this.switchP1Btn.classList.add('active');
    if (this.switchP2Btn) this.switchP2Btn.classList.remove('active');
    if (this.currentPlayerEl) {
      this.currentPlayerEl.textContent = '正在选择: 玩家1';
      this.currentPlayerEl.className = 'current-player player-1';
    }
    if (this.trainerP1El) this.trainerP1El.classList.add('active');
    if (this.trainerP2El) this.trainerP2El.classList.remove('active');

    // 恢复只显示玩家1的队伍栏
    const sidebarP1 = document.querySelector('.team-sidebar:first-child');
    const sidebarP2 = document.querySelector('.team-sidebar:last-child');
    if (sidebarP1) sidebarP1.classList.remove('sidebar-hidden');
    if (sidebarP2) sidebarP2.classList.add('sidebar-hidden');

    // 重新渲染
    this.renderGrid();
    this.updateSlots();
    this.checkReady();

    // 恢复选机BGM
    if (window.AudioManager && AudioManager.bgmEnabled) {
      AudioManager.stopBGM();
      AudioManager.startSelectBGM();
    }

    // 清空详情面板
    this.detailEl.innerHTML = '<p style="color:#888;text-align:center;padding:20px">点击宝可梦查看详情</p>';
  }
};

window.SelectUI = SelectUI;
