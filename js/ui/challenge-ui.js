// === 挑战模式UI ===
// 管理「挑战普通训练家」模式的界面显示

// 兼容某些环境下 window.SelectUI 未同步到全局词法作用域的情况
if (window.SelectUI && typeof SelectUI === 'undefined') {
  var SelectUI = window.SelectUI;
}

var ChallengeUI = {
  // 预生成的NPC列表（供小精灵选择界面展示）
  previewNPCs: null,
  previewMode: null,

  init() {
    this.betweenScreen = document.getElementById('between-screen');
    this.battleScreen = document.getElementById('battle-scene');
    this.selectScreen = document.getElementById('select-screen');
    this.gymVictoryScreen = document.getElementById('gym-victory-screen');
  },

  // 预生成NPC供小精灵选择界面展示（含完整队伍）
  preGenerateNPCs(mode) {
    try {
      this.previewMode = mode;
      if (!window.GameData || !window.GameData.pickRandomTrainers || !window.GameData.generateNPCTeam) {
        console.error('[ChallengeUI] GameData 方法缺失，无法生成NPC');
        this.previewNPCs = [];
        return;
      }
      const trainers = window.GameData.pickRandomTrainers(3);
      const difficulties = ['easy', 'normal', 'hard'];
      // 使用默认中等战力预生成队伍（玩家选好后不再重新生成）
      const defaultPower = 400;

      this.previewNPCs = trainers.map((trainerDef, i) => {
        const team = window.GameData.generateNPCTeam(trainerDef, difficulties[i], defaultPower);
        return {
          trainer: trainerDef,
          difficulty: difficulties[i],
          team: team,
        };
      });

      // 刷新NPC预览面板
      if (window.SelectUI) {
        window.SelectUI.updateNPCPreviewPanel();
      }
    } catch (e) {
      console.error('[ChallengeUI] 预生成NPC失败:', e);
      this.previewNPCs = [];
    }
  },

  // 显示预设队伍选择对话框
  async showPresetChoiceDialog(playerNum) {
    // 先用本地数据检查预设
    const collectPresets = () => {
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
      return presets;
    };

    // 后台同步云端数据（不阻塞弹窗显示）
    if (window.TeamSync) {
      (async () => {
        for (let slot = 0; slot < 3; slot++) {
          try {
            const result = await window.TeamSync.download(playerNum, slot);
            if (result.success && Array.isArray(result.ids)) {
              localStorage.setItem(window.SelectUI.getPresetKey(playerNum, slot), JSON.stringify(result.ids));
            }
          } catch {}
        }
      })();
    }

    const presets = collectPresets();

    if (presets.length === 0) return;

    // 创建对话框
    let dialog = document.getElementById('preset-choice-dialog');
    if (dialog) dialog.remove();

    dialog = document.createElement('div');
    dialog.id = 'preset-choice-dialog';
    dialog.className = 'preset-choice-dialog';
    dialog.innerHTML = `
      <div class="preset-choice-content">
        <h2>是否使用已存储的队伍？</h2>
        <div class="preset-choice-options">
          <button class="preset-choice-no" id="preset-choice-no-btn">否，手动选择</button>
          ${presets.map(p => `
            <button class="preset-choice-yes" data-slot="${p.slot}">
              使用预设${p.slot + 1}（${p.ids.length}只）
              <div class="preset-choice-preview">
                ${p.ids.slice(0, 5).map(id => {
                  const data = window.PokemonData.POKEMON_DATA.find(d => d.id === id);
                  return data ? `<div class="preset-preview-sprite" style="background-image: url('assets/sprites/front/${data.spriteId}.png')"></div>` : '';
                }).join('')}
              </div>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(dialog);

    // 动画显示
    requestAnimationFrame(() => dialog.classList.add('show'));

    // 否 — 关闭对话框，手动选择
    document.getElementById('preset-choice-no-btn').addEventListener('click', () => {
      this.closePresetDialog();
    });

    // 是 — 加载预设并直接开始挑战
    presets.forEach(p => {
      const btn = dialog.querySelector(`[data-slot="${p.slot}"]`);
      if (btn) {
        btn.addEventListener('click', async () => {
          try {
            // 加载预设队伍
            await window.SelectUI.applyPreset(playerNum, p.slot, p.ids, false);
            this.closePresetDialog();
            // 直接开始挑战
            this.startChallengeWithCurrentTeam();
          } catch (e) {
            console.error('[ChallengeUI] 使用预设失败:', e);
            this.closePresetDialog();
            if (window.SelectUI) window.SelectUI.showToast('加载预设失败: ' + (e.message || e));
          }
        });
      }
    });
  },

  closePresetDialog() {
    const dialog = document.getElementById('preset-choice-dialog');
    if (dialog) {
      dialog.classList.remove('show');
      setTimeout(() => dialog.remove(), 300);
    }
  },

  // 使用当前已选队伍直接开始挑战
  startChallengeWithCurrentTeam() {
    const playerNum = window.ModeUI.getChallengePlayer();
    const team = playerNum === 1 ? window.SelectUI.selectedP1 : window.SelectUI.selectedP2;
    if (team.length < 1) return;
    this.startChallengeFlow(window.ModeUI.getMode(), team);
  },

  // 进入挑战模式 — 显示NPC列表和选派界面
  startChallengeFlow(mode, playerTeam) {
    // 用预生成的训练家信息生成完整NPC
    const playerPower = window.GameData.getPlayerPowerTotal(playerTeam);
    window.ChallengeMode.startChallengeWithPreview(mode, playerTeam, this.previewNPCs, playerPower);
    this.showChallengeBetweenScreen();
  },

  // 显示挑战模式场间选派界面
  showChallengeBetweenScreen() {
    const cm = window.ChallengeMode;
    const state = cm.challengeState;
    if (!state) return;

    const npc = cm.getCurrentNPC();
    if (!npc) {
      this.showChallengeFinalResult();
      return;
    }

    const difficultyLabel = cm.getDifficultyLabel(npc.difficulty);
    const npcSprite = window.GameData.getNpcSprite(npc.trainer.sprite);

    // NPC自动选派（如果还没选）
    if (!npc.currentNPC || npc.currentNPC.currentHP <= 0) {
      cm.pickNextNPCPokemon();
    }

    this.selectScreen.style.display = 'none';
    this.selectScreen.classList.remove('active');
    this.battleScreen.style.display = 'none';
    this.betweenScreen.style.display = 'flex';
    this.betweenScreen.innerHTML = `
      <div class="between-content challenge-between">
        <div class="between-header">
          <button class="back-btn" id="challenge-abandon-btn">← 放弃挑战</button>
          <h2>挑战 ${npc.trainer.name} <span class="difficulty-tag difficulty-${npc.difficulty}">${difficultyLabel}</span></h2>
          <div class="challenge-progress">
            第 ${state.currentNPCIndex + 1} / ${state.npcs.length} 位训练家
          </div>
        </div>

        <div class="challenge-vs-layout">
          <!-- 玩家方 -->
          <div class="between-player between-p1">
            <h3>${state.playerName} (${state.playerAlive.filter(p => p.currentHP > 0).length}/${state.playerAlive.length}只存活)</h3>
            <div class="between-team" id="between-p1-team">
              ${state.playerAlive.map((p, i) => this.renderBetweenPokemon(p, i, 'player')).join('')}
            </div>
            ${state.activePlayer ? `<div class="active-pokemon">已派出: <strong>${state.activePlayer.name}</strong> (HP ${state.activePlayer.currentHP}/${state.activePlayer.stats.maxHP})</div>` : '<div class="active-pokemon waiting">选择你的宝可梦…</div>'}
            <!-- 道具使用区 -->
            <div class="item-use-section" id="item-use-section">
              ${this._renderItemUseSection(state)}
            </div>
          </div>

          <!-- NPC方 — 直接展示精灵 -->
          <div class="between-player between-p2 challenge-npc-side">
            <div class="npc-portrait-wrap">
              <div class="npc-portrait" style="background-image: url('${npcSprite}')"></div>
              <h3>${npc.trainer.name}</h3>
              <p class="npc-difficulty">${difficultyLabel}模式 · Lv.${npc.alive[0]?.level || 70}</p>
            </div>
            <div class="between-team npc-team-visible">
              ${npc.alive.map((p, i) => this.renderBetweenPokemon(p, i, 'npc')).join('')}
            </div>
            ${npc.currentNPC ? `<div class="active-pokemon npc-active">已派出: <strong>${npc.currentNPC.name}</strong></div>` : '<div class="active-pokemon waiting">等待对手派出…</div>'}
          </div>
        </div>

        <button id="start-challenge-battle-btn" class="start-round-btn" disabled>开始战斗</button>
      </div>
    `;

    // 绑定事件
    document.getElementById('start-challenge-battle-btn').addEventListener('click', () => this.beginChallengeBattle());
    document.getElementById('challenge-abandon-btn').addEventListener('click', () => this.abandonChallenge());

    // 绑定道具使用按钮
    this._bindItemUseButtons(state);

    // 如果NPC已自动选派，且玩家也已选，则启用按钮
    const btn = document.getElementById('start-challenge-battle-btn');
    if (btn) btn.disabled = !(state.activePlayer && npc.currentNPC);
  },

  // 渲染道具使用区域
  _renderItemUseSection(state) {
    if (!window.ItemData) return '';
    const playerNum = state.playerNum;
    const items = window.GameData.getItems(playerNum);
    const itemList = Object.entries(items).filter(([id, cnt]) => cnt > 0);
    
    if (itemList.length === 0) {
      return '<div class="item-empty" style="font-size:12px;color:#888;padding:6px 0">暂无道具</div>';
    }

    // 本场战斗已使用道具标记
    if (this._itemUsedThisBattle === undefined) this._itemUsedThisBattle = false;

    const usedTag = this._itemUsedThisBattle ? '<span style="color:#f44;font-size:11px">（本场已用）</span>' : '';
    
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

  // 绑定道具使用按钮事件
  _bindItemUseButtons(state) {
    const buttons = this.betweenScreen.querySelectorAll('.item-use-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this._itemUsedThisBattle) {
          this._showItemToast('本场战斗已使用过道具', '#f44');
          return;
        }
        const itemId = btn.dataset.itemId;
        this._showItemUseDialog(state, itemId);
      });
    });
  },

  // 显示道具使用选择对话框（选择对哪只精灵使用）
  _showItemUseDialog(state, itemId) {
    const item = window.ItemData.getItem(itemId);
    if (!item) return;
    const playerNum = state.playerNum;

    // 根据道具类型筛选可用精灵
    let targetList;
    if (item.megaEvolution) {
      // Mega进化徽记：只能对已阵亡且处于最高形态的拥有mega进化能力的精灵使用
      targetList = state.playerAlive
        .map((p, i) => ({ p, i }))
        .filter(({ p }) => {
          if (p.currentHP > 0) return false; // 必须已阵亡
          if (!window.MegaData) return false;
          // 检查是否是最高形态（没有进化路径）
          const hasEvo = window.PokemonData.EVOLUTION_DATA[p.id];
          if (hasEvo) return false; // 还能进化，不是最高形态
          // 检查是否已mega进化过（防止重复mega）
          if (p.isMega) return false;
          // 检查是否拥有mega进化能力
          return window.MegaData.hasMegaEvolution(p.id);
        });
    } else if (item.canRevive) {
      // 复活药剂：只能对已阵亡的精灵使用
      targetList = state.playerAlive
        .map((p, i) => ({ p, i }))
        .filter(({ p }) => p.currentHP <= 0);
    } else if (item.healRatio > 0) {
      // 恢复药：只能对存活且未满血的精灵使用
      targetList = state.playerAlive
        .map((p, i) => ({ p, i }))
        .filter(({ p }) => p.currentHP > 0 && p.currentHP < p.stats.maxHP);
    } else {
      this._showItemToast('该道具暂时无法使用', '#f44');
      return;
    }

    if (targetList.length === 0) {
      let msg;
      if (item.megaEvolution) {
        msg = '没有可Mega进化的精灵（需阵亡且为最高形态的特定精灵）';
      } else if (item.canRevive) {
        msg = '没有已阵亡的精灵';
      } else {
        msg = '所有精灵血量已满';
      }
      this._showItemToast(msg, '#f44');
      return;
    }

    // 创建选择浮层
    const dialog = document.createElement('div');
    dialog.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);z-index:9999;display:flex;align-items:center;justify-content:center';
    
    dialog.innerHTML = `
      <div style="background:#fff;border-radius:12px;padding:20px;width:380px;max-width:90vw">
        <h3 style="margin:0 0 12px;display:flex;align-items:center;gap:8px">
          <img src="${item.icon}" style="width:24px;height:24px">
          使用 ${item.name}
        </h3>
        <p style="font-size:13px;color:#666;margin:0 0 12px">${item.desc}</p>
        <p style="font-size:13px;margin:0 0 10px">选择目标精灵：</p>
        <div style="max-height:300px;overflow-y:auto">
          ${targetList.map(({ p, i }) => {
            const hpRatio = p.currentHP > 0 ? p.currentHP / p.stats.maxHP : 0;
            const hpColor = hpRatio > 0.5 ? '#4caf50' : hpRatio > 0.2 ? '#ff9800' : '#f44336';
            return `
              <div class="item-target-btn" data-index="${i}"
                style="display:flex;align-items:center;gap:8px;padding:8px;border:1px solid #eee;border-radius:8px;margin-bottom:6px;cursor:pointer"
                onmouseover="this.style.background='#f5f5f5'" onmouseout="this.style.background='#fff'">
                <div style="width:32px;height:32px;background:url('assets/sprites/front/${p.spriteId}.png') center/contain no-repeat"></div>
                <div style="flex:1">
                  <div style="font-weight:bold;font-size:13px">${p.name}</div>
                  <div style="font-size:11px;color:#666">HP ${p.currentHP}/${p.stats.maxHP}</div>
                  <div style="width:100%;height:4px;background:#e0e0e0;border-radius:2px;margin-top:2px">
                    <div style="width:${hpRatio*100}%;height:100%;background:${hpColor};border-radius:2px"></div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <button id="item-dialog-cancel" style="width:100%;padding:8px;margin-top:8px;background:#e0e0e0;border:none;border-radius:6px;cursor:pointer">取消</button>
      </div>
    `;
    document.body.appendChild(dialog);

    // 绑定选择
    dialog.querySelectorAll('.item-target-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index);
        const pokemon = state.playerAlive[idx];

        // Mega进化徽记特殊处理
        if (item.megaEvolution) {
          // 检查是否有多种mega形态（如喷火龙、超梦）
          const forms = window.MegaData.getMegaForms(pokemon.id);
          if (forms.length === 0) {
            this._showItemToast('该精灵无法Mega进化', '#f44');
            return;
          }
          dialog.remove();

          if (forms.length === 1) {
            // 只有一种mega形态，直接触发
            this._triggerMegaEvolution(state, idx, forms[0].megaForm, playerNum, item);
          } else {
            // 多种mega形态，让玩家选择
            this._showMegaFormSelectDialog(state, idx, forms, playerNum, item);
          }
          return;
        }

        const result = window.GameData.applyItem(playerNum, itemId, pokemon);
        if (result.success) {
          this._itemUsedThisBattle = true;
          const msg = result.revived
            ? `${item.name} 复活了 ${pokemon.name}，恢复 ${result.healAmount} HP`
            : `${item.name} 恢复了 ${pokemon.name} ${result.healAmount} HP`;
          this._showItemToast(msg, '#4caf50');
          dialog.remove();
          // 刷新界面（锦标赛模式刷新锦标赛场间页）
          this._refreshAfterItemUse();
        } else {
          this._showItemToast(result.reason || '使用失败', '#f44');
        }
      });
    });

    document.getElementById('item-dialog-cancel').addEventListener('click', () => dialog.remove());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.remove();
    });
  },

  // 显示道具使用提示
  _showItemToast(msg, color) {
    const toast = document.createElement('div');
    toast.style.cssText = `position:fixed;top:20px;left:50%;transform:translateX(-50%);background:${color || '#333'};color:#fff;padding:10px 20px;border-radius:8px;z-index:10000;font-size:14px;box-shadow:0 2px 8px rgba(0,0,0,0.3)`;
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
  },

  // 显示Mega形态选择对话框（当宝可梦有多种mega形态时）
  _showMegaFormSelectDialog(state, idx, forms, playerNum, item) {
    const pokemon = state.playerAlive[idx];
    const dialog = document.createElement('div');
    dialog.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);z-index:10001;display:flex;align-items:center;justify-content:center';

    dialog.innerHTML = `
      <div style="background:linear-gradient(135deg,#1a1a2e,#16213e);border:2px solid #ffd700;border-radius:16px;padding:24px;width:420px;max-width:90vw">
        <h3 style="margin:0 0 16px;color:#ffd700;text-align:center;font-size:18px">选择Mega进化形态</h3>
        <div style="display:flex;gap:12px;justify-content:center">
          ${forms.map(f => `
            <div class="mega-form-btn" data-form="${f.megaForm}"
              style="cursor:pointer;background:#fff;border:2px solid #ffd700;border-radius:12px;padding:16px;text-align:center;flex:1;transition:transform 0.2s"
              onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
              <div style="width:80px;height:80px;margin:0 auto 8px;background:url('assets/sprites/front/${f.spriteId}_${f.megaForm}.png') center/contain no-repeat;image-rendering:pixelated"></div>
              <div style="font-weight:bold;font-size:14px">${f.name}</div>
              <div style="font-size:11px;color:#666;margin-top:4px">${f.types.join('/')}</div>
            </div>
          `).join('')}
        </div>
        <button id="mega-form-cancel" style="width:100%;padding:8px;margin-top:16px;background:#333;color:#fff;border:none;border-radius:8px;cursor:pointer">取消</button>
      </div>
    `;
    document.body.appendChild(dialog);

    dialog.querySelectorAll('.mega-form-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const form = btn.dataset.form;
        dialog.remove();
        this._triggerMegaEvolution(state, idx, form, playerNum, item);
      });
    });

    dialog.querySelector('#mega-form-cancel').addEventListener('click', () => dialog.remove());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.remove();
    });
  },

  // 触发Mega进化：播放动画 + 替换精灵为mega形态
  _triggerMegaEvolution(state, idx, megaForm, playerNum, item) {
    const pokemon = state.playerAlive[idx];
    const oldName = pokemon.name;
    const oldSpriteId = pokemon.spriteId;

    // 创建mega形态精灵
    const megaPokemon = window.MegaData.createMegaPokemon(pokemon.id, megaForm);
    if (!megaPokemon) {
      this._showItemToast('Mega进化失败：数据错误', '#f44');
      return;
    }

    // 消耗道具
    window.GameData.useItem(playerNum, 'mega_emblem');
    this._itemUsedThisBattle = true;

    const newName = megaPokemon.name;
    const newSpriteId = megaPokemon.megaSpriteId;

    // 播放Mega进化动画
    if (window.MegaEvolutionAnimation) {
      window.MegaEvolutionAnimation.play({
        oldSpriteId: oldSpriteId,
        newSpriteId: newSpriteId,
        oldName: oldName,
        newName: newName,
        onComplete: () => {
          // 动画完成：保存原始精灵引用（用于战后恢复）
          megaPokemon._originalPokemon = JSON.parse(JSON.stringify(pokemon));
          // 在playerAlive中替换为mega形态（保持索引位置）
          state.playerAlive[idx] = megaPokemon;
          // 如果原来activePlayer就是这个位置，更新引用
          if (state.activePlayer === pokemon) {
            state.activePlayer = megaPokemon;
          }
          // playerTeam 与 playerAlive 可能是同一数组（锦标赛模式），需按索引同步
          if (state.playerTeam !== state.playerAlive) {
            const teamIdx = state.playerTeam.findIndex(p => p === pokemon || (p.id === pokemon.id && p.currentHP === pokemon.currentHP));
            if (teamIdx >= 0) {
              state.playerTeam[teamIdx] = megaPokemon;
            }
          }

          this._showItemToast(`${oldName} Mega进化为 ${newName}！满血参战！`, '#ffd700');
          // 刷新界面，mega形态精灵可直接选派上场
          this._refreshAfterItemUse();
        }
      });
    } else {
      // 无动画模块时直接替换
      megaPokemon._originalPokemon = JSON.parse(JSON.stringify(pokemon));
      state.playerAlive[idx] = megaPokemon;
      if (state.activePlayer === pokemon) {
        state.activePlayer = megaPokemon;
      }
      if (state.playerTeam !== state.playerAlive) {
        const teamIdx = state.playerTeam.findIndex(p => p === pokemon || (p.id === pokemon.id && p.currentHP === pokemon.currentHP));
        if (teamIdx >= 0) {
          state.playerTeam[teamIdx] = megaPokemon;
        }
      }
      this._showItemToast(`${oldName} Mega进化为 ${newName}！满血参战！`, '#ffd700');
      this._refreshAfterItemUse();
    }
  },

  // 使用道具后刷新当前场间界面（兼容锦标赛模式）
  _refreshAfterItemUse() {
    if (window.TournamentMode && window.TournamentMode.state) {
      if (window.TournamentUI) window.TournamentUI.showBetweenScreen();
    } else {
      this.showChallengeBetweenScreen();
    }
  },

  renderBetweenPokemon(p, i, side) {
    const fainted = p.currentHP <= 0;
    const hpRatio = p.currentHP > 0 ? p.currentHP / p.stats.maxHP : 0;
    const hpColor = hpRatio > 0.5 ? '#4caf50' : hpRatio > 0.2 ? '#ff9800' : '#f44336';
    const statusMap = { burn: '灼伤', poison: '中毒', paralyze: '麻痹', freeze: '冰冻', sleep: '睡眠', confuse: '混乱' };
    const tier = window.GameData.getTier(p);
    const cm = window.ChallengeMode;
    const isActive = (side === 'player' && cm.challengeState.activePlayer === p) ||
                     (side === 'npc' && cm.getCurrentNPC().currentNPC === p);

    const typeMap = {
      Normal: '一般', Fire: '火', Water: '水', Electric: '电', Grass: '草', Ice: '冰',
      Fighting: '格斗', Poison: '毒', Ground: '地面', Flying: '飞行', Psychic: '超能',
      Bug: '虫', Rock: '岩石', Ghost: '幽灵', Dragon: '龙', Dark: '恶', Steel: '钢', Fairy: '妖精'
    };
    const typeTags = (p.types || []).map(t => `<span class="bp-type type-${t.toLowerCase()}">${typeMap[t] || t}</span>`).join('');

    const megaSpriteId = p.isMega ? p.megaSpriteId : null;
    const displaySpriteId = megaSpriteId || p.spriteId;
    const megaBadge = p.isMega ? '<span style="background:#ffd700;color:#333;font-size:9px;padding:1px 4px;border-radius:3px;margin-left:4px;font-weight:bold">MEGA</span>' : '';

    return `
      <div class="between-pokemon ${fainted ? 'fainted' : ''} ${isActive ? 'active-selected' : ''} ${side === 'npc' ? 'npc-pokemon-visible' : ''}"
           onclick="${fainted || side !== 'player' ? '' : `window.ChallengeUI.selectPlayerPokemon(${i})`}">
        <div class="bp-sprite" style="background-image: url('assets/sprites/front/${displaySpriteId}.png')"></div>
        <div class="bp-name">${p.name}${megaBadge} <span class="tier-badge tier-${tier}">${tier}</span></div>
        <div class="bp-types">${typeTags}</div>
        <div class="bp-hp-bar"><div class="bp-hp-fill" style="width:${hpRatio*100}%;background:${hpColor}"></div></div>
        <div class="bp-hp">${p.currentHP}/${p.stats.maxHP}</div>
        ${p.status ? `<div class="bp-status status-${p.status}">${statusMap[p.status] || p.status}</div>` : ''}
        ${fainted ? '<div class="bp-fainted-label">已倒下</div>' : ''}
      </div>
    `;
  },

  // 玩家选择宝可梦
  selectPlayerPokemon(index) {
    const cm = window.ChallengeMode;
    const state = cm.challengeState;
    const pokemon = state.playerAlive[index];
    if (!pokemon || pokemon.currentHP <= 0) return;

    state.activePlayer = pokemon;

    // NPC自动选派（如果还没选）
    const npc = cm.getCurrentNPC();
    if (!npc.currentNPC || npc.currentNPC.currentHP <= 0) {
      cm.pickNextNPCPokemon();
    }

    // 刷新界面
    this.showChallengeBetweenScreen();
  },

  // 开始战斗
  beginChallengeBattle() {
    const cm = window.ChallengeMode;
    const state = cm.challengeState;
    const npc = cm.getCurrentNPC();

    if (!state.activePlayer || !npc.currentNPC) return;

    // 重置本场战斗道具使用标记
    this._itemUsedThisBattle = false;

    this.betweenScreen.style.display = 'none';
    this.battleScreen.style.display = 'flex';

    // 更新gameState供BattleController使用
    window.gameState = cm.getGameStateForBattle();

    window.BattleController.startBattle(state.activePlayer, npc.currentNPC, null);
  },

  // 战斗结束回调（由Controller调用）
  onChallengeBattleEnd(winner) {
    const cm = window.ChallengeMode;
    const state = cm.challengeState;
    const npc = cm.getCurrentNPC();
    state.battleCount++;

    state.weather = null;

    // 经验发放改为在挑战最终结果时，仅挑战成功才发放
    // NPC精灵失败后随机选下一只
    if (npc.currentNPC && npc.currentNPC.currentHP <= 0) {
      const alive = npc.alive.filter(p => p.currentHP > 0);
      if (alive.length > 0) {
        npc.currentNPC = alive[Math.floor(Math.random() * alive.length)];
      } else {
        npc.currentNPC = null;
      }
    }

    // Mega精灵战后恢复原形态（无论胜负）
    // Mega进化只持续一场战斗，战后恢复原形态并空血
    if (state.activePlayer && state.activePlayer.isMega) {
      const megaPkm = state.activePlayer;
      const originalPkm = megaPkm._originalPokemon;
      if (originalPkm) {
        // 找到playerAlive中mega精灵的索引
        const idx = state.playerAlive.findIndex(p => p === megaPkm || (p.isMega && p._originalPokemon === originalPkm));
        if (idx >= 0) {
          // 恢复原形态，设为空血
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
          // 同步playerTeam
          const teamIdx = state.playerTeam.findIndex(p => p === megaPkm || (p.isMega && p._originalPokemon === originalPkm));
          if (teamIdx >= 0) {
            state.playerTeam[teamIdx] = restored;
          }
        }
      }
      // 清空activePlayer，让玩家重新选派
      state.activePlayer = null;
    }
    // 也检查playerAlive中其他位置的mega精灵（可能在场间未被选上场就到下场了）
    state.playerAlive.forEach((p, i) => {
      if (p && p.isMega) {
        const originalPkm = p._originalPokemon;
        if (originalPkm) {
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
          state.playerAlive[i] = restored;
          const teamIdx = state.playerTeam.findIndex(tp => tp === p || (tp.isMega && tp._originalPokemon === originalPkm));
          if (teamIdx >= 0) {
            state.playerTeam[teamIdx] = restored;
          }
        }
      }
    });

    // 玩家精灵失败后需重新选择
    if (state.activePlayer && state.activePlayer.currentHP <= 0) {
      state.activePlayer = null;
    }

    // 检查NPC是否被击败
    if (npc.alive.every(p => p.currentHP <= 0)) {
      npc.defeated = true;
      state.victories++;

      // 每击败一个NPC立即发放对应难度经验（即使后续挑战失败也保留）
      if (state.playerTeam && state.playerTeam.length > 0) {
        this._expResults = window.GameData.grantBattleExp(
          state.playerNum, state.playerTeam, state.mode, npc.difficulty
        );
      }

      // 普通训练师模式：击败后玩家全部精灵回满血
      if (state.mode === 'trainer') {
        state.playerAlive.forEach(p => {
          p.currentHP = p.stats.maxHP;
          if (p.status) p.status = null;
        });

        // 道具抽奖：每击败一个训练师后单独出现道具抽奖页面
        const defeatedNpc = npc;
        const onComplete = () => {
          if (state.currentNPCIndex + 1 >= state.npcs.length) {
            this.showChallengeFinalResult();
          } else {
            this.showNPCDefeatedScreen();
          }
        };
        if (window.ItemLotteryUI) {
          window.ItemLotteryUI.show(
            defeatedNpc.difficulty,
            defeatedNpc.trainer.name,
            state.playerNum,
            onComplete
          );
        } else {
          onComplete();
        }
        return;
      }

      // 精英训练师模式：击败NPC后显示击败画面（含去抽奖按钮）
      if (state.mode === 'elite') {
        const defeatedNpc = npc;
        const onComplete = () => {
          if (state.currentNPCIndex + 1 >= state.npcs.length) {
            this.showChallengeFinalResult();
          } else {
            this.showNPCDefeatedScreen();
          }
        };
        // 先显示击败过渡画面，画面中有"去抽奖"按钮触发抽奖
        this._showTrainerDefeatedWithLottery(defeatedNpc, onComplete);
        return;
      }

      // 四天王模式：击败每位四天王后跳出奖励页面，随机获得一件道具
      if (state.mode === 'elitefour') {
        const defeatedNpc = npc;
        const onComplete = () => {
          if (state.currentNPCIndex + 1 >= state.npcs.length) {
            this.showChallengeFinalResult();
          } else {
            this.showNPCDefeatedScreen();
          }
        };
        if (window.EliteRewardUI) {
          window.EliteRewardUI.show(defeatedNpc.trainer.name, state.playerNum, onComplete);
        } else {
          onComplete();
        }
        return;
      }

      if (state.currentNPCIndex + 1 >= state.npcs.length) {
        this.showChallengeFinalResult();
        return;
      }

      this.showNPCDefeatedScreen();
      return;
    }

    // 玩家全军覆没
    if (state.playerAlive.every(p => p.currentHP <= 0)) {
      this.showChallengeFinalResult();
      return;
    }

    // 回到场间选派
    this.battleScreen.style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';
    this.showChallengeBetweenScreen();
  },

  // NPC被击败的过渡画面
  showNPCDefeatedScreen() {
    const cm = window.ChallengeMode;
    const state = cm.challengeState;
    const defeatedNpc = state.npcs[state.currentNPCIndex];
    const npcSprite = window.GameData.getNpcSprite(defeatedNpc.trainer.sprite);

    this.battleScreen.style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';
    this.betweenScreen.style.display = 'flex';
    this.betweenScreen.innerHTML = `
      <div class="challenge-transition">
        <div class="npc-defeated-banner">
          <div class="npc-portrait defeated" style="background-image: url('${npcSprite}')"></div>
          <h2>击败了 ${defeatedNpc.trainer.name}！</h2>
          <p class="victory-count">已击败 ${state.victories} / ${state.npcs.length} 位训练家</p>
          <div class="player-survivors">
            <h3>你的队伍</h3>
            <div class="survivor-list">
              ${state.playerAlive.map(p => {
                const hpRatio = p.currentHP > 0 ? p.currentHP / p.stats.maxHP : 0;
                const hpColor = hpRatio > 0.5 ? '#4caf50' : hpRatio > 0.2 ? '#ff9800' : '#f44336';
                const tier = window.GameData.getTier(p);
                return `
                  <div class="survivor-item ${p.currentHP <= 0 ? 'fainted' : ''}">
                    <div class="bp-sprite" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
                    <div class="bp-name">${p.name} <span class="tier-badge tier-${tier}">${tier}</span></div>
                    <div class="bp-hp-bar"><div class="bp-hp-fill" style="width:${hpRatio*100}%;background:${hpColor}"></div></div>
                    <div class="bp-hp">${p.currentHP}/${p.stats.maxHP}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
          <button id="challenge-next-btn" class="start-round-btn">继续挑战下一位</button>
          <button id="challenge-quit-btn" class="back-btn" style="margin-top:10px">结束挑战</button>
        </div>
      </div>
    `;

    document.getElementById('challenge-next-btn').addEventListener('click', () => {
      cm.advanceToNextNPC();
      this.showChallengeBetweenScreen();
    });
    document.getElementById('challenge-quit-btn').addEventListener('click', () => {
      this.showChallengeFinalResult();
    });
  },

  // 训练师模式击败NPC后的过渡画面（含去抽奖按钮）
  _showTrainerDefeatedWithLottery(defeatedNpc, onComplete) {
    const cm = window.ChallengeMode;
    const state = cm.challengeState;
    const npcSprite = window.GameData.getNpcSprite(defeatedNpc.trainer.sprite);
    const playerNum = state.playerNum;

    this.battleScreen.style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';
    this.betweenScreen.style.display = 'flex';
    this.betweenScreen.innerHTML = `
      <div class="challenge-transition">
        <div class="npc-defeated-banner">
          <div class="npc-portrait defeated" style="background-image: url('${npcSprite}')"></div>
          <h2>击败了 ${defeatedNpc.trainer.name}！</h2>
          <p class="victory-count">已击败 ${state.victories} / ${state.npcs.length} 位训练家</p>
          <div class="player-survivors">
            <h3>你的队伍</h3>
            <div class="survivor-list">
              ${state.playerAlive.map(p => {
                const hpRatio = p.currentHP > 0 ? p.currentHP / p.stats.maxHP : 0;
                const hpColor = hpRatio > 0.5 ? '#4caf50' : hpRatio > 0.2 ? '#ff9800' : '#f44336';
                const tier = window.GameData.getTier(p);
                return `
                  <div class="survivor-item ${p.currentHP <= 0 ? 'fainted' : ''}">
                    <div class="bp-sprite" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
                    <div class="bp-name">${p.name} <span class="tier-badge tier-${tier}">${tier}</span></div>
                    <div class="bp-hp-bar"><div class="bp-hp-fill" style="width:${hpRatio*100}%;background:${hpColor}"></div></div>
                    <div class="bp-hp">${p.currentHP}/${p.stats.maxHP}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
          <div class="trainer-defeated-actions">
            <button id="go-lottery-btn" class="start-round-btn lottery-btn-highlight">🎁 去抽奖</button>
            <button id="challenge-next-btn" class="back-btn">跳过抽奖</button>
            <button id="challenge-quit-btn" class="back-btn" style="margin-top:6px">结束挑战</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('go-lottery-btn').addEventListener('click', () => {
      if (window.LotteryUI) {
        window.LotteryUI.show(defeatedNpc.team, defeatedNpc.trainer, playerNum, onComplete);
      } else {
        onComplete();
      }
    });
    document.getElementById('challenge-next-btn').addEventListener('click', () => {
      onComplete();
    });
    document.getElementById('challenge-quit-btn').addEventListener('click', () => {
      this.showChallengeFinalResult();
    });
  },

  // 显示挑战最终结果
  showChallengeFinalResult() {
    const cm = window.ChallengeMode;
    const result = cm.getChallengeResult();
    const state = cm.challengeState;

    cm.recordChallengeResult();

    // 经验已在每次击败NPC时即时发放，此处不再重复
    // 根据模式生成特殊提示
    let specialBanner = '';
    let specialTitle = result.victory ? '挑战成功！' : '挑战失败';

    if (result.victory) {
      if (state.mode === 'gym') {
        const npc = state.npcs[0];
        if (npc && npc.trainer.badge) {
          const badgeName = npc.trainer.badge;
          const alreadyHasBadge = window.GameData.hasBadge(state.playerNum, badgeName);
          if (alreadyHasBadge) {
            // 已有徽章（再次挑战）— 不显示徽章获取横幅
            specialBanner = `<div class="badge-earned-banner"><p>再次击败了 ${npc.trainer.name}！</p></div>`;
          } else {
            // 初次获得徽章
            specialBanner = `
              <div class="badge-earned-banner">
                <img src="assets/badges/${badgeName}.png" alt="${badgeName}" class="badge-earned-img">
                <p>获得了 ${npc.trainer.name} 的徽章！</p>
              </div>
            `;
          }
          specialTitle = `击败了 ${npc.trainer.name}！`;
          // 道馆胜利 → 先展示馆主+徽章页面 → 点击继续后进入抽奖 → 抽奖结束显示最终结果
          this.showGymVictoryScreen(npc.trainer, () => {
            // 进入抽奖环节
            if (window.LotteryUI) {
              const onComplete = () => {
                this._renderChallengeFinalResult(result, state, specialTitle, specialBanner);
              };
              window.LotteryUI.show(npc.team, npc.trainer, state.playerNum, onComplete);
            } else {
              this._renderChallengeFinalResult(result, state, specialTitle, specialBanner);
            }
          });
          return;
        }
      } else if (state.mode === 'elitefour') {
        const npc = state.npcs[0];
        specialTitle = `击败了 ${npc.trainer.name}！`;
        const allDefeated = window.GameData.isAllEliteFourDefeated(state.playerNum);
        if (allDefeated) {
          specialBanner = `<div class="badge-earned-banner"><p>🎉 全部四天王已击败！小茂已解锁！</p></div>`;
        }
      } else if (state.mode === 'rival') {
        specialTitle = '击败了小茂！';
        // 检查是否首次击败（获得凭证）
        const hasCredential = window.GameData.getItemCount(state.playerNum, 'champion_credential');
        const credentialBanner = hasCredential > 0
          ? `<div style="margin-top:12px;padding:10px 20px;background:linear-gradient(135deg,#ffd700,#ffaa00);border-radius:8px;color:#fff;font-size:15px;box-shadow:0 2px 8px rgba(255,170,0,0.4)">
               <img src="assets/items/champion-credential.png" style="width:28px;height:28px;vertical-align:middle;margin-right:8px">
               获得「巅峰冠军凭证」×3！可参加巅峰锦标赛
             </div>`
          : '';
        specialBanner = `
          <div class="rival-defeated-banner">
            <h2>🎉 恭喜你获得最强小精灵训练师称号！ 🎉</h2>
            ${credentialBanner}
          </div>
        `;
      }
    }

    this.battleScreen.style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';
    this.betweenScreen.style.display = 'flex';

    // 四天王全部击败 / 击败小茂时播放通关 Ending BGM
    if (result.victory && (state.mode === 'rival' ||
        (state.mode === 'elitefour' && window.GameData.isAllEliteFourDefeated(state.playerNum)))) {
      if (window.AudioManager) {
        window.AudioManager.stopBGM();
        setTimeout(() => {
          if (window.AudioManager.playEndingBGM) window.AudioManager.playEndingBGM();
        }, 800);
      }
    }

    // 普通训练师模式：胜利播放胜利BGM，失败播放战败BGM（循环播放）
    if (state.mode === 'trainer') {
      if (window.AudioManager) {
        window.AudioManager.stopBGM();
        setTimeout(() => {
          if (result.victory) {
            if (window.AudioManager.playVictoryTrainerBGM) window.AudioManager.playVictoryTrainerBGM();
          } else {
            if (window.AudioManager.playDefeatBGM) window.AudioManager.playDefeatBGM();
          }
        }, 500);
      }
    }

    this._renderChallengeFinalResult(result, state, specialTitle, specialBanner);
  },

  // === 道馆胜利徽章展示页 ===
  // trainer: 馆主数据 { sprite, name, badge, typePref }
  // onContinue: 点击"继续"后的回调（显示最终结果页）
  showGymVictoryScreen(trainer, onContinue) {
    const badgeNames = {
      boulder: '灰色徽章', cascade: '华蓝徽章', thunder: '橙色徽章',
      rainbow: '彩虹徽章', soul: '粉红徽章', marsh: '黄金徽章',
      volcano: '深红徽章', earth: '绿色徽章',
    };
    const badgeName = trainer.badge;
    const leaderSprite = `assets/gym-leaders/${trainer.sprite}.png`;

    // 隐藏战斗场景和结算遮罩，并清除其他屏幕的 active 状态
    this.battleScreen.style.display = 'none';
    this.betweenScreen.style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';
    document.querySelectorAll('.screen').forEach(s => {
      if (s !== this.gymVictoryScreen) s.classList.remove('active');
    });

    // 填充馆主立绘与徽章
    const portraitEl = document.getElementById('gym-leader-portrait');
    portraitEl.style.backgroundImage = `url('${leaderSprite}')`;
    document.getElementById('gym-leader-name').textContent = `${trainer.name} 馆主`;
    document.getElementById('gym-victory-title').textContent = '恭喜挑战成功！';
    const badgeImg = document.getElementById('gym-badge-img');
    badgeImg.src = `assets/badges/${badgeName}.png`;
    badgeImg.alt = badgeName;
    document.getElementById('gym-badge-name').textContent = badgeNames[badgeName] || badgeName;

    // 显示页面（添加 active 类触发动画）
    this.gymVictoryScreen.style.display = 'flex';
    this.gymVictoryScreen.classList.add('active');

    // 播放道馆胜利 BGM（不循环，40秒片段）
    if (window.AudioManager) {
      window.AudioManager.stopBGM();
      setTimeout(() => {
        if (window.AudioManager.playFileBGM) {
          window.AudioManager.playFileBGM('assets/audio/gym_victory.m4a', false, () => {
            // BGM 结束后自动淡出，不自动跳转（等用户点击继续）
          });
        }
      }, 600);
    }

    // 绑定继续按钮（一次性）
    const continueBtn = document.getElementById('gym-victory-continue-btn');
    // 先移除旧监听器避免重复绑定
    const newBtn = continueBtn.cloneNode(true);
    continueBtn.parentNode.replaceChild(newBtn, continueBtn);
    newBtn.addEventListener('click', () => {
      // 停止 BGM
      if (window.AudioManager) window.AudioManager.stopBGM();
      // 隐藏展示页，恢复最终结果页显示
      this.gymVictoryScreen.style.display = 'none';
      this.gymVictoryScreen.classList.remove('active');
      this.battleScreen.style.display = 'none';
      document.getElementById('result-overlay').style.display = 'none';
      this.betweenScreen.style.display = 'flex';
      // 回调渲染最终结果页内容
      if (onContinue) onContinue();
    });
  },

  // 渲染挑战最终结果页（从 showChallengeFinalResult 拆出，供道馆胜利页继续按钮回调）
  _renderChallengeFinalResult(result, state, specialTitle, specialBanner) {
    // 收集已展示进化提示的精灵ID（同一只精灵只保留一个进化提示）
    const evoShownIds = new Set();
    const cm = window.ChallengeMode;

    // 确保最终结果页可见（抽奖 overlay 已关闭，此处显式恢复）
    this.battleScreen.style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';
    this.betweenScreen.style.display = 'flex';
    // 清除可能残留的道馆胜利页
    if (this.gymVictoryScreen) {
      this.gymVictoryScreen.style.display = 'none';
      this.gymVictoryScreen.classList.remove('active');
    }

    this.betweenScreen.innerHTML = `
      <div class="final-result challenge-final">
        <div class="final-winner">
          <h1>${specialTitle}</h1>
          ${specialBanner}
        </div>
        <div class="final-stats">
          <p>击败了 ${result.npcsDefeated} / ${result.totalNPCs} 位训练家</p>
          <p>总共进行了 ${result.battlesPlayed} 场战斗</p>
          <div class="final-teams">
            <div class="final-team">
              <h3>你的队伍</h3>
              <div class="final-team-sprites">
                ${state.playerAlive.map(p => `
                  <div class="final-team-sprite ${p.currentHP <= 0 ? 'fainted' : 'survived'}" title="${p.name} HP:${p.currentHP}/${p.stats.maxHP}" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
                `).join('')}
              </div>
              ${state.playerAlive.map(p => {
                const tier = window.GameData.getTier(p);
                const exp = window.GameData.getExp(state.playerNum, p.id);
                const evoData = window.PokemonData.EVOLUTION_DATA[p.id];
                const canEvolve = window.GameData.canEvolve(state.playerNum, p.id);
                // 同一只精灵只在第一次出现时显示进化提示
                const showEvoBadge = canEvolve && !evoShownIds.has(p.id);
                if (canEvolve) evoShownIds.add(p.id);
                const targetData = evoData ? window.PokemonData.POKEMON_DATA.find(d => d.id === evoData.to) : null;
                const evoBadge = showEvoBadge && targetData
                  ? `<span class="evo-sparkle-badge">⚡ 可进化为 ${targetData.name}!</span>`
                  : '';
                // 从 _expResults 中获取经验变化
                const expResult = (this._expResults || []).find(r => r.pokemonId === p.id);
                const expBefore = expResult ? expResult.expBefore : exp;
                const expGain = expResult ? (expResult.expAfter - expResult.expBefore) : 0;
                // 经验条计算
                let expBarHtml;
                if (evoData) {
                  const pct = Math.min(100, (exp / evoData.expLevel) * 100);
                  const beforePct = Math.min(100, (expBefore / evoData.expLevel) * 100);
                  expBarHtml = `
                    <div class="exp-bar-container">
                      <div class="exp-bar-track">
                        <div class="exp-bar-before" style="width: ${beforePct}%"></div>
                        <div class="exp-bar-after" style="width: ${pct}%"></div>
                      </div>
                      <span class="exp-bar-text">${exp.toFixed(1)} / ${evoData.expLevel}</span>
                      ${expGain > 0 ? `<span class="exp-gain-tag">+${expGain.toFixed(1)}</span>` : ''}
                    </div>
                  `;
                } else {
                  expBarHtml = `
                    <div class="exp-bar-container">
                      <div class="exp-bar-track">
                        <div class="exp-bar-final" style="width: 100%"></div>
                      </div>
                      <span class="exp-bar-text">MAX</span>
                    </div>
                  `;
                }
                return `
                  <div class="final-pokemon ${p.currentHP <= 0 ? 'fainted' : 'survived'} ${showEvoBadge ? 'evo-ready-pokemon' : ''}">
                    <div class="final-pokemon-header">
                      <span class="final-pokemon-name">${p.name}</span> <span class="tier-badge tier-${tier}">${tier}</span> — HP ${p.currentHP}/${p.stats.maxHP} ${p.status ? '(' + p.status + ')' : ''}
                      ${evoBadge}
                    </div>
                    <div class="final-pokemon-exp ${showEvoBadge ? 'can-evolve' : ''}">
                      ${expBarHtml}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
          <div class="challenge-npc-summary">
            <h3>挑战的训练家</h3>
            ${state.npcs.map((npc, i) => `
              <div class="npc-summary-item ${npc.defeated ? 'defeated' : 'not-defeated'}">
                <span>${i+1}. ${npc.trainer.name} (${cm.getDifficultyLabel(npc.difficulty)})</span>
                <span>${npc.defeated ? '✓ 已击败' : '✗ 未击败'}</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="challenge-final-buttons">
          <button id="challenge-records-btn" class="restart-btn">查看战斗记录</button>
          <button id="final-to-dex-btn" class="restart-btn dex-btn">前往图鉴进化</button>
          ${(state.mode === 'gym') ? `<button id="back-to-gym-btn" class="restart-btn">返回道馆选择</button>` : ''}
          ${(state.mode === 'elitefour' || state.mode === 'rival') ? `<button id="back-to-elitefour-btn" class="restart-btn">返回四天王选择</button>` : ''}
          <button id="back-to-mode-btn" class="restart-btn">返回模式选择</button>
        </div>
      </div>
    `;

    document.getElementById('back-to-mode-btn').addEventListener('click', () => {
      this.backToModeSelect();
    });

    // 跳转图鉴
    document.getElementById('final-to-dex-btn').addEventListener('click', () => {
      this.betweenScreen.style.display = 'none';
      document.getElementById('result-overlay').style.display = 'none';
      window.ChallengeMode.reset();
      if (window.AudioManager) window.AudioManager.stopBGM();
      window.ModeUI.selectMode('dex');
    });

    const backToGymBtn = document.getElementById('back-to-gym-btn');
    if (backToGymBtn) {
      backToGymBtn.addEventListener('click', () => {
        this.betweenScreen.style.display = 'none';
        window.ChallengeMode.reset();
        window.ModeUI.showGymSelectScreen(state.playerNum);
      });
    }

    const backToEliteFourBtn = document.getElementById('back-to-elitefour-btn');
    if (backToEliteFourBtn) {
      backToEliteFourBtn.addEventListener('click', () => {
        this.betweenScreen.style.display = 'none';
        window.ChallengeMode.reset();
        window.ModeUI.showEliteFourSelectScreen(state.playerNum);
      });
    }

    document.getElementById('challenge-records-btn').addEventListener('click', () => {
      this.showHistoryRecords();
    });

    // 检测可进化的精灵并弹出提示
    const expResults = this._expResults || [];
    const evolvable = expResults.filter(r => r.canEvolve);
    if (evolvable.length > 0) {
      setTimeout(() => {
        const names = evolvable.map(r => r.name).join('、');
        const targetNames = evolvable.map(r => {
          const targetData = window.PokemonData.POKEMON_DATA.find(d => d.id === r.evolution.to);
          return targetData ? targetData.name : '?';
        }).join('、');
        this.showConfirmDialog(`您的${names}小精灵即将进化为${targetNames}！是否现在进入图鉴及队伍编辑确认进化？`, () => {
          this.betweenScreen.style.display = 'none';
          document.getElementById('result-overlay').style.display = 'none';
          window.ChallengeMode.reset();
          // 进入图鉴模式
          window.ModeUI.selectMode('dex');
        });
      }, 1500);
    }
  },

  abandonChallenge() {
    // 使用自定义确认弹窗（confirm 在 WebView 中可能被阻止）
    this.showConfirmDialog('确定放弃当前挑战吗？', () => {
      this.showChallengeFinalResult();
    });
  },

  showConfirmDialog(msg, onConfirm) {
    // 移除已有弹窗
    const existing = document.getElementById('custom-confirm-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'custom-confirm-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:99999;';
    overlay.innerHTML = `
      <div style="background:linear-gradient(135deg,#1a1a2e,#16213e);border:2px solid #e94560;border-radius:16px;padding:30px 40px;text-align:center;max-width:90vw;box-shadow:0 8px 32px rgba(0,0,0,0.5);">
        <p style="color:#e2e8f0;font-size:18px;margin:0 0 24px;">${msg}</p>
        <div style="display:flex;gap:16px;justify-content:center;">
          <button id="confirm-yes-btn" style="padding:10px 28px;border:none;border-radius:8px;font-size:15px;cursor:pointer;background:#e94560;color:#fff;font-weight:bold;">确定</button>
          <button id="confirm-no-btn" style="padding:10px 28px;border:none;border-radius:8px;font-size:15px;cursor:pointer;background:rgba(255,255,255,0.15);color:#e2e8f0;">取消</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById('confirm-yes-btn').addEventListener('click', () => {
      overlay.remove();
      if (onConfirm) onConfirm();
    });
    document.getElementById('confirm-no-btn').addEventListener('click', () => {
      overlay.remove();
    });
    // 点击遮罩关闭
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
  },

  backToModeSelect() {
    window.ChallengeMode.reset();
    this.betweenScreen.style.display = 'none';
    document.getElementById('result-overlay').style.display = 'none';
    // 隐藏所有动态创建的screen（同时清除内联 display，避免遮挡黑屏）
    document.querySelectorAll('.screen').forEach(s => {
      s.classList.remove('active');
      s.style.display = '';
    });
    document.getElementById('mode-screen').classList.add('active');
    document.getElementById('mode-back-btn').style.display = 'none';

    if (window.SelectUI) {
      window.SelectUI.selectedP1 = [];
      window.SelectUI.selectedP2 = [];
      window.SelectUI.currentSelectingPlayer = 1;
      window.SelectUI.updateSlots();
      window.SelectUI.switchToPlayer(1);
      window.SelectUI.hideNPCPreviewPanel();
    }
    // 返回模式选择页：停止音乐
    if (window.AudioManager) window.AudioManager.stopBGM();
  },

  showHistoryRecords() {
    const records = window.GameData.getRecords();
    const winCounts = window.GameData.getWinCounts();

    const topPokemon = Object.entries(winCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([id, wins]) => {
        const data = window.PokemonData.POKEMON_DATA.find(p => p.id === parseInt(id));
        return data ? { name: data.name, spriteId: data.spriteId, wins, tier: window.GameData.getTier(data) } : null;
      })
      .filter(Boolean);

    this.betweenScreen.style.display = 'flex';
    this.betweenScreen.innerHTML = `
      <div class="history-records">
        <div class="history-header">
          <button class="back-btn" id="history-back-btn">← 返回</button>
          <h2>战斗记录</h2>
        </div>
        <div class="history-top-pokemon">
          <h3>胜场榜</h3>
          ${topPokemon.length > 0 ? `
            <div class="top-pokemon-list">
              ${topPokemon.map((p, i) => `
                <div class="top-pokemon-item">
                  <span class="rank">#${i+1}</span>
                  <div class="bp-sprite" style="background-image: url('assets/sprites/front/${p.spriteId}.png')"></div>
                  <span class="name">${p.name}</span>
                  <span class="tier-badge tier-${p.tier}">${p.tier}</span>
                  <span class="wins">${p.wins}胜</span>
                </div>
              `).join('')}
            </div>
          ` : '<p class="empty-hint">暂无胜场记录</p>'}
        </div>
        <div class="history-list">
          <h3>战斗历史</h3>
          ${records.length > 0 ? `
            <div class="record-items">
              ${records.map(r => {
                const date = new Date(r.date);
                const dateStr = `${date.getMonth()+1}/${date.getDate()} ${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
                const modeLabels = { trainer: '训练家挑战', gym: '道馆挑战', elite: '四天王挑战', pvp: '玩家对战' };
                const modeLabel = modeLabels[r.mode] || r.mode;
                const resultLabel = r.result === 'win' ? '<span class="result-win">胜利</span>' : '<span class="result-lose">失败</span>';
                return `
                  <div class="record-item">
                    <span class="record-date">${dateStr}</span>
                    <span class="record-mode">${modeLabel}</span>
                    <span class="record-detail">${r.npcsDefeated || 0}/${r.totalNPCs || 0} 训练家 · ${r.battlesPlayed || 0}场</span>
                    <span class="record-result">${resultLabel}</span>
                  </div>
                `;
              }).join('')}
            </div>
          ` : '<p class="empty-hint">暂无战斗记录</p>'}
        </div>
        <div class="history-actions">
          <button id="clear-records-btn" class="back-btn">清空记录</button>
        </div>
      </div>
    `;

    document.getElementById('history-back-btn').addEventListener('click', () => {
      this.showChallengeFinalResult();
    });
    document.getElementById('clear-records-btn').addEventListener('click', () => {
      this.showConfirmDialog('确定清空所有战斗记录吗？', () => {
        window.GameData.clearRecords();
        this.showHistoryRecords();
      });
    });
  },
};

window.ChallengeUI = ChallengeUI;
