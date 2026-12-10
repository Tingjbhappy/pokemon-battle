// === 入口文件 ===

window.addEventListener('DOMContentLoaded', async () => {
  // === 注册 Service Worker + 离线缓存 ===
  if ('serviceWorker' in navigator) {
    // 带版本号绕过 HTTP 缓存 + updateViaCache:'none' 绕过 SW 脚本自身的缓存
    // 否则旧 SW 的缓存优先策略会让新版 sw.js 永远装不上（死锁）
    navigator.serviceWorker.register('./sw.js?v=10', { updateViaCache: 'none' }).then(reg => {
      // 主动检查更新
      reg.update().catch(() => {});
      // 监听 SW 消息
      navigator.serviceWorker.addEventListener('message', (e) => {
        const msg = e.data;
        if (!msg) return;
        if (msg.type === 'sw-core-cached') {
          // 核心文件已缓存，开始缓存图片/音频
          startResourceCaching();
        } else if (msg.type === 'sw-cache-progress') {
          updateCacheProgress(msg.cached, msg.total);
        } else if (msg.type === 'sw-cache-done') {
          showCacheComplete(msg.cached, msg.total);
        } else if (msg.type === 'sw-new-version') {
          // 检测到新版本 → 提示用户刷新
          if (window.SelectUI && SelectUI.showToast) {
            SelectUI.showToast('检测到新版本，刷新页面后生效');
          }
        }
      });
      // 如果 SW 已激活，直接开始缓存
      if (reg.active) {
        startResourceCaching();
      }
    }).catch(() => {});
  }

  // === 开场页面 ===
  await new Promise(resolve => {
    const openingScreen = document.getElementById('opening-screen');
    if (!openingScreen) { resolve(); return; }

    let entered = false;
    let bgmStarted = false;

    const enterGame = () => {
      if (entered) return;
      entered = true;
      clearTimeout(autoTimer);
      // 淡出
      openingScreen.classList.add('hidden');
      // 停止开场BGM
      if (window.AudioManager) AudioManager.stopFileBGM();
      // 800ms后移除开场页（不启动模式选择BGM）
      setTimeout(() => {
        openingScreen.remove();
        resolve();
      }, 800);
    };

    // 播放开场BGM（循环）—— 浏览器要求用户交互，首次点击启动BGM
    if (window.AudioManager) {
      AudioManager.init();
      const startOpeningBGM = () => {
        if (bgmStarted) return;
        bgmStarted = true;
        if (AudioManager.playFileBGM) {
          AudioManager.playFileBGM('assets/opening/opening-bgm.m4a', true);
        }
      };
      // 尝试立即播放（部分浏览器允许）
      setTimeout(startOpeningBGM, 200);
      // 如果立即播放被阻止，首次点击时补播BGM（不进入游戏，让用户听BGM）
      openingScreen.addEventListener('click', startOpeningBGM, { once: true });
    }

    // 点击进入游戏：用第二次点击（或首次点击如果BGM已启动）
    openingScreen.addEventListener('click', () => {
      // 如果BGM还没启动，第一次点击只启动BGM不进入
      if (!bgmStarted) return;
      enterGame();
    });

    // 30秒后自动进入
    const autoTimer = setTimeout(enterGame, 30000);
  });

  if (window.ModeUI) ModeUI.init();
  if (window.SelectUI) SelectUI.init();
  if (window.ChallengeUI) ChallengeUI.init();
  if (window.TeamShowcaseUI) TeamShowcaseUI.init();
  if (window.BattleController) BattleController.init();
  // 初始化精灵表动画系统（异步加载 sprites.json）
  if (window.SpriteAnimator) {
    SpriteAnimator.init();
  }

  // 启动时从云端同步经验数据到本地（避免新设备/新浏览器打开时经验显示为0）
  if (window.TeamSync && TeamSync.downloadExpData) {
    try {
      const result = await TeamSync.downloadExpData();
      if (result.success && result.expData) {
        const localRaw = localStorage.getItem('pokemon_exp_data') || '{}';
        const localExp = JSON.parse(localRaw);
        // 云端数据覆盖本地空值；若本地已有值，保留本地（防止覆盖未同步的最新数据）
        const merged = { ...result.expData, ...localExp };
        localStorage.setItem('pokemon_exp_data', JSON.stringify(merged));
        console.log('[SYNC] 经验数据已从云端同步', merged);
      }
    } catch (e) {
      console.warn('[SYNC] 云端同步经验数据失败:', e);
    }
  }

  // 启动时从云端同步徽章数据到本地
  if (window.TeamSync && TeamSync.downloadBadges) {
    try {
      const result = await TeamSync.downloadBadges();
      if (result.success && result.badgeData) {
        const localRaw = localStorage.getItem('pokemon_badges') || '{}';
        const localBadges = JSON.parse(localRaw);
        // 合并：云端和本地的徽章取并集
        const merged = {};
        const allPlayers = new Set([...Object.keys(result.badgeData), ...Object.keys(localBadges)]);
        allPlayers.forEach(pn => {
          const cloud = result.badgeData[pn] || [];
          const local = localBadges[pn] || [];
          merged[pn] = [...new Set([...cloud, ...local])];
        });
        localStorage.setItem('pokemon_badges', JSON.stringify(merged));
        console.log('[SYNC] 徽章数据已从云端同步', merged);
      }
    } catch (e) {
      console.warn('[SYNC] 云端同步徽章数据失败:', e);
    }
  }

  // 启动时从云端同步精灵归属数据到本地
  if (window.TeamSync && TeamSync.downloadOwnership) {
    try {
      const result = await TeamSync.downloadOwnership();
      if (result.success && result.ownershipData) {
        localStorage.setItem('pokemon_ownership', JSON.stringify(result.ownershipData));
        console.log('[SYNC] 精灵归属数据已从云端同步', result.ownershipData);
      }
    } catch (e) {
      console.warn('[SYNC] 云端同步精灵归属数据失败:', e);
    }
  }

  // 启动时把本地数据回传云端（确保本设备上的新进度被上传）
  if (window.TeamSync) {
    try {
      // 经验数据
      const localExpRaw = localStorage.getItem('pokemon_exp_data') || '{}';
      const localExp = JSON.parse(localExpRaw);
      if (Object.keys(localExp).length > 0 && TeamSync.uploadExpData) {
        TeamSync.uploadExpData(localExp);
      }
      // 徽章数据
      const localBadgesRaw = localStorage.getItem('pokemon_badges') || '{}';
      const localBadges = JSON.parse(localBadgesRaw);
      if (Object.keys(localBadges).length > 0 && TeamSync.uploadBadges) {
        TeamSync.uploadBadges(localBadges);
      }
      // 胜场数据
      const localWinsRaw = localStorage.getItem('pokemon_win_counts') || '{}';
      const localWins = JSON.parse(localWinsRaw);
      if (Object.keys(localWins).length > 0 && TeamSync.uploadWinCounts) {
        TeamSync.uploadWinCounts(localWins);
      }
      // 队伍预设
      if (window.SelectUI) {
        for (let pn = 1; pn <= 2; pn++) {
          for (let slot = 0; slot < 3; slot++) {
            const key = SelectUI.getPresetKey(pn, slot);
            const raw = localStorage.getItem(key);
            if (raw) {
              try {
                const ids = JSON.parse(raw);
                if (Array.isArray(ids) && ids.length > 0) {
                  TeamSync.upload(pn, slot, ids);
                }
              } catch {}
            }
          }
        }
      }
      console.log('[SYNC] 本地数据已回传云端');
    } catch (e) {
      console.warn('[SYNC] 本地数据回传云端失败:', e);
    }
  }

  // === 一次性初始化标记（避免每次启动重复执行破坏云端数据） ===
  const INIT_FLAG_KEY = 'pokemon_init_flags';
  const initFlags = (() => {
    try { return JSON.parse(localStorage.getItem(INIT_FLAG_KEY) || '{}'); }
    catch { return {}; }
  })();
  const markInitDone = (name) => {
    initFlags[name] = true;
    try { localStorage.setItem(INIT_FLAG_KEY, JSON.stringify(initFlags)); } catch {}
  };

  // === 一次性迁移：将玩家二所有队伍中的火恐龙(id:5)替换为小火龙(id:4)，经验清零 ===
  if (!initFlags.charmanderMigrated && window.SelectUI && window.GameData && window.TeamSync) {
    const CHARMANDER_ID = 4;
    const CHARMELEON_ID = 5;
    let migrated = false;
    for (let slot = 0; slot < 3; slot++) {
      const key = SelectUI.getPresetKey(2, slot);
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          const ids = JSON.parse(raw);
          const idx = ids.indexOf(CHARMELEON_ID);
          if (idx !== -1) {
            ids[idx] = CHARMANDER_ID;
            localStorage.setItem(key, JSON.stringify(ids));
            TeamSync.upload(2, slot, ids);
            migrated = true;
            console.log(`[MIGRATE] 玩家二队伍${slot+1}: 火恐龙→小火龙 已替换`);
          }
        } catch {}
      }
    }
    if (migrated) {
      GameData.setExp(2, CHARMANDER_ID, 0);
      console.log('[MIGRATE] 玩家二小火龙经验已清零');
    }
    markInitDone('charmanderMigrated');
  }

  // === 一次性设置：玩家二所有队伍精灵经验设为1.5 ===
  if (!initFlags.p2ExpSet15 && window.SelectUI && window.GameData) {
    const TARGET_EXP = 1.5;
    let setIds = new Set();
    for (let slot = 0; slot < 3; slot++) {
      const key = SelectUI.getPresetKey(2, slot);
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          const ids = JSON.parse(raw);
          if (Array.isArray(ids)) {
            ids.forEach(id => setIds.add(id));
          }
        } catch {}
      }
    }
    if (setIds.size > 0) {
      setIds.forEach(id => {
        GameData.setExp(2, id, TARGET_EXP);
      });
      console.log(`[INIT] 玩家二 ${setIds.size} 只精灵经验已设置为 ${TARGET_EXP}`);
    }
    markInitDone('p2ExpSet15');
  }

  // === 一次性操作：删除玩家一所有徽章 ===
  if (!initFlags.p1BadgesCleared && window.GameData) {
    const badges = GameData.getAllBadges();
    if (badges['1'] && badges['1'].length > 0) {
      badges['1'] = [];
      localStorage.setItem(GameData.BADGE_KEY, JSON.stringify(badges));
      if (window.TeamSync && TeamSync.uploadBadges) TeamSync.uploadBadges(badges);
      console.log('[INIT] 玩家一所有徽章已删除');
    }
    markInitDone('p1BadgesCleared');
  }

  // === 一次性操作：玩家二所有队伍精灵经验设为3 ===
  if (!initFlags.p2ExpSet3 && window.SelectUI && window.GameData) {
    const TARGET_EXP_P2 = 3;
    let p2Ids = new Set();
    for (let slot = 0; slot < 3; slot++) {
      const key = SelectUI.getPresetKey(2, slot);
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          const ids = JSON.parse(raw);
          if (Array.isArray(ids)) {
            ids.forEach(id => p2Ids.add(id));
          }
        } catch {}
      }
    }
    if (p2Ids.size > 0) {
      p2Ids.forEach(id => {
        GameData.setExp(2, id, TARGET_EXP_P2);
      });
      console.log(`[INIT] 玩家二 ${p2Ids.size} 只精灵经验已设置为 ${TARGET_EXP_P2}`);
    }
    markInitDone('p2ExpSet3');
  }

  // === 数据补录：玩家二补发小刚的灰色徽章（iPad 上击败但未上传云端的结果） ===
  if (!initFlags.p2BoulderBadge && window.GameData) {
    try {
      const badges = GameData.getAllBadges();
      if (!badges['2']) badges['2'] = [];
      if (!badges['2'].includes('boulder')) {
        badges['2'].push('boulder');
        localStorage.setItem(GameData.BADGE_KEY, JSON.stringify(badges));
        if (window.TeamSync && TeamSync.uploadBadges) {
          TeamSync.uploadBadges(badges);
        }
        console.log('[INIT] 玩家二已补发小刚徽章（boulder）');
      }
    } catch (e) {
      console.warn('[INIT] 玩家二徽章补录失败:', e);
    }
    markInitDone('p2BoulderBadge');
  }
});

// === 离线缓存：收集所有资源URL并通知SW批量缓存 ===
let _cacheBar = null;
let _cacheDismissed = false;

function startResourceCaching() {
  if (_cacheDismissed) return;
  const urls = collectAllResourceUrls();
  if (urls.length === 0) return;

  // 检查是否已缓存过
  if (localStorage.getItem('offline_cache_done') === '1') return;

  showCacheBar();
  navigator.serviceWorker.ready.then(reg => {
    reg.active.postMessage({ type: 'cache-resources', urls });
  });
}

function collectAllResourceUrls() {
  const urls = [];
  // 精灵立绘 front/back
  for (let i = 1; i <= 151; i++) {
    const id = String(i).padStart(3, '0');
    urls.push(`assets/sprites/front/${id}.png`);
    urls.push(`assets/sprites/back/${id}.png`);
  }
  // 精灵头像
  for (let i = 1; i <= 151; i++) {
    const id = String(i).padStart(3, '0');
    urls.push(`assets/portraits/${id}.png`);
  }
  // 精灵叫声
  for (let i = 1; i <= 151; i++) {
    const id = String(i).padStart(3, '0');
    urls.push(`assets/cries/${id}.ogg`);
  }
  // BGM
  urls.push('assets/bgm/battle.m4a');
  urls.push('assets/bgm/victory.m4a');
  // 开场
  urls.push('assets/opening/opening-bgm.m4a');
  // 战斗背景
  const bgs = ['beige','grass','green','lightblue','plain','pool','purple','sand','water','white'];
  bgs.forEach(b => urls.push(`assets/bg/fgbg_${b}.png`));
  // 招式特效（部分常用的）
  // NPC portraits
  for (let i = 1; i <= 65; i++) {
    urls.push(`assets/npc-portraits/${i}.png`);
  }
  return urls;
}

function showCacheBar() {
  if (_cacheBar || _cacheDismissed) return;
  _cacheBar = document.createElement('div');
  _cacheBar.id = 'offline-cache-bar';
  _cacheBar.style.cssText = `
    position: fixed; bottom: 0; left: 0; right: 0;
    background: rgba(30,30,50,0.95); color: #fff;
    padding: 10px 16px; z-index: 99999;
    font-size: 13px; display: flex; align-items: center; gap: 12px;
    box-shadow: 0 -2px 10px rgba(0,0,0,0.3);
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
  `;
  _cacheBar.innerHTML = `
    <span style="white-space:nowrap">📦 离线缓存</span>
    <div style="flex:1;height:18px;background:rgba(255,255,255,0.15);border-radius:9px;overflow:hidden;position:relative">
      <div id="offline-cache-fill" style="width:0%;height:100%;background:linear-gradient(90deg,#4ecdc4,#45b7d1);border-radius:9px;transition:width 0.3s ease"></div>
      <div id="offline-cache-text" style="position:absolute;top:0;left:0;right:0;text-align:center;line-height:18px;font-size:11px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,0.5)">准备中...</div>
    </div>
    <button id="offline-cache-skip" style="background:none;border:1px solid rgba(255,255,255,0.3);color:rgba(255,255,255,0.6);border-radius:4px;padding:2px 10px;font-size:12px;cursor:pointer;white-space:nowrap">跳过</button>
  `;
  document.body.appendChild(_cacheBar);
  document.getElementById('offline-cache-skip').addEventListener('click', () => {
    _cacheDismissed = true;
    if (_cacheBar) { _cacheBar.remove(); _cacheBar = null; }
  });
}

function updateCacheProgress(cached, total) {
  const fill = document.getElementById('offline-cache-fill');
  const text = document.getElementById('offline-cache-text');
  if (!fill || !text) return;
  const pct = Math.round((cached / total) * 100);
  fill.style.width = pct + '%';
  text.textContent = `${cached} / ${total} (${pct}%)`;
}

function showCacheComplete(cached, total) {
  localStorage.setItem('offline_cache_done', '1');
  const fill = document.getElementById('offline-cache-fill');
  const text = document.getElementById('offline-cache-text');
  if (fill) fill.style.width = '100%';
  if (text) text.textContent = `✓ 完成 (${cached}/${total})`;
  setTimeout(() => {
    if (_cacheBar) { _cacheBar.style.transition = 'opacity 0.5s'; _cacheBar.style.opacity = '0'; }
    setTimeout(() => { if (_cacheBar) { _cacheBar.remove(); _cacheBar = null; } }, 500);
  }, 2000);
}

