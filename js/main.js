// === 入口文件 ===

window.addEventListener('DOMContentLoaded', async () => {
  // === 注册 Service Worker（静默注册，无进度条） ===
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js?v=12', { updateViaCache: 'none' }).then(reg => {
      reg.update().catch(() => {});
      // SW 后台静默缓存资源，不显示任何UI
      if (reg.active) {
        startResourceCaching();
      } else {
        navigator.serviceWorker.addEventListener('message', (e) => {
          const msg = e.data;
          if (!msg) return;
          if (msg.type === 'sw-core-cached') {
            startResourceCaching();
          } else if (msg.type === 'sw-new-version') {
            if (window.SelectUI && window.SelectUI.showToast) {
              window.SelectUI.showToast('检测到新版本，刷新页面后生效');
            }
          }
        });
      }
    }).catch(() => {});
  }

  if (window.ModeUI) window.ModeUI.init();
  if (window.SelectUI) window.SelectUI.init();
  if (window.ChallengeUI) window.ChallengeUI.init();
  if (window.TeamShowcaseUI) window.TeamShowcaseUI.init();
  if (window.BattleController) window.BattleController.init();

  // === 音频初始化：移动端需要用户首次交互后才能播放 ===
  // 监听全局首次交互（click/touchend/keydown），恢复 AudioContext 并触发 BGM 文件加载
  if (window.AudioManager) {
    window.AudioManager.init();
    const _initAudioOnInteraction = () => {
      window.AudioManager.resume();
      if (window.PokemonBGM) {
        window.PokemonBGM.resume();
        // 用户交互后强制触发 BGM 文件的 load()（移动端 preload='auto' 不会自动加载）
        for (const key of Object.keys(window.PokemonBGM.audioFiles)) {
          const entry = window.PokemonBGM.audioFiles[key];
          if (entry && entry.el && !entry.loaded && entry.loading) {
            try { entry.el.load(); } catch {}
          }
        }
      }
      // 仅在首页（模式选择画面）可见时播放 Opening BGM
      const modeScreen = document.getElementById('mode-screen');
      if (modeScreen && modeScreen.classList.contains('active')) {
        if (window.AudioManager.playOpeningBGM) {
          window.AudioManager.playOpeningBGM();
        }
      }
    };
    document.addEventListener('click', _initAudioOnInteraction, { once: true });
    document.addEventListener('touchend', _initAudioOnInteraction, { once: true });
    document.addEventListener('keydown', _initAudioOnInteraction, { once: true });
  }
  // 初始化精灵表动画系统（异步加载 sprites.json）
  if (window.SpriteAnimator) {
    window.SpriteAnimator.init().then(() => {
      // 精灵表加载完成后，显示资源加载完成提示
      _showResourceReadyHint();
    });
  } else {
    _showResourceReadyHint();
  }

  // === 数据修复：补齐进化后精灵的归属（保证新形态出现在玩家图鉴中） ===
  // 场景：旧版本进化时未转移归属，导致队伍里是「火恐龙」但图鉴里没有
  try {
    let ownership = {};
    const ownRaw = localStorage.getItem('pokemon_ownership') || '{}';
    try { ownership = JSON.parse(ownRaw); } catch { ownership = {}; }
    let ownershipFixed = false;
    for (let pn = 1; pn <= 2; pn++) {
      for (let slot = 0; slot < 3; slot++) {
        const key = `pokemon_preset_p${pn}_s${slot}`;
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        try {
          const ids = JSON.parse(raw);
          if (!Array.isArray(ids)) continue;
          for (const id of ids) {
            // 队伍里的精灵如果还没有归属记录，补上当前玩家
            if (!ownership[String(id)]) {
              ownership[String(id)] = pn;
              ownershipFixed = true;
            }
          }
        } catch {}
      }
    }
    if (ownershipFixed) {
      localStorage.setItem('pokemon_ownership', JSON.stringify(ownership));
      console.log('[FIX] 已补齐队伍精灵的归属记录（进化后新形态加入图鉴）');
    }
  } catch (e) {
    console.warn('[FIX] 归属补齐失败:', e);
  }

  // 启动时从云端同步经验数据到本地（避免新设备/新浏览器打开时经验显示为0）
  if (window.TeamSync && window.TeamSync.downloadExpData) {
    try {
      const result = await window.TeamSync.downloadExpData();
      if (result.success && result.expData) {
        // 剥离徽章特殊键（__badges__），避免污染本地经验数据
        const cloudExp = { ...result.expData };
        delete cloudExp.__badges__;
        const localRaw = localStorage.getItem('pokemon_exp_data') || '{}';
        const localExp = JSON.parse(localRaw);
        // 合并：经验只增不减，取云端和本地的较大值
        const merged = { ...cloudExp };
        for (const key of Object.keys(localExp)) {
          if (key === '__badges__') continue;
          const localVal = parseFloat(localExp[key]) || 0;
          const cloudVal = parseFloat(merged[key]) || 0;
          merged[key] = Math.max(localVal, cloudVal);
        }
        localStorage.setItem('pokemon_exp_data', JSON.stringify(merged));
        console.log('[SYNC] 经验数据已从云端同步', merged);
      }
    } catch (e) {
      console.warn('[SYNC] 云端同步经验数据失败:', e);
    }
  }

  // 启动时从云端同步徽章数据到本地
  if (window.TeamSync && window.TeamSync.downloadBadges) {
    try {
      const result = await window.TeamSync.downloadBadges();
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

  // 启动时从云端同步精灵归属数据到本地（合并：本地新增优先，不被云端覆盖）
  if (window.TeamSync && window.TeamSync.downloadOwnership) {
    try {
      const result = await window.TeamSync.downloadOwnership();
      if (result.success && result.ownershipData) {
        const localRaw = localStorage.getItem('pokemon_ownership') || '{}';
        const localOwnership = JSON.parse(localRaw);
        // 合并：云端为基准，本地新增覆盖（避免本地新增归属丢失）
        const merged = { ...result.ownershipData, ...localOwnership };
        localStorage.setItem('pokemon_ownership', JSON.stringify(merged));
        console.log('[SYNC] 精灵归属数据已从云端同步', merged);
      }
    } catch (e) {
      console.warn('[SYNC] 云端同步精灵归属数据失败:', e);
    }
  }

  // 启动时从云端同步抽奖保底次数到本地（取较大值，避免跨设备丢失）
  if (window.TeamSync && window.TeamSync.downloadPityCount) {
    try {
      const result = await window.TeamSync.downloadPityCount();
      if (result.success && typeof result.pityCount === 'number') {
        const localPity = parseInt(localStorage.getItem('lottery_pity_count') || '0', 10);
        const mergedPity = Math.max(localPity, result.pityCount);
        localStorage.setItem('lottery_pity_count', String(mergedPity));
        console.log('[SYNC] 抽奖保底次数已从云端同步', { local: localPity, cloud: result.pityCount, merged: mergedPity });
      }
    } catch (e) {
      console.warn('[SYNC] 云端同步保底次数失败:', e);
    }
  }

  // 从云端同步抽奖历史记录
  if (window.TeamSync && window.TeamSync.downloadLotteryHistory) {
    try {
      const result = await window.TeamSync.downloadLotteryHistory();
      if (result.success && result.historyData) {
        const localHistory = window.LotteryUI ? window.LotteryUI.getHistory() : [];
        // 合并：按时间戳去重，云端+本地取并集后按时间倒序排列
        const all = [...result.historyData, ...localHistory];
        const seen = new Set();
        const merged = all
          .filter(r => { const k = `${r.time}-${r.pokemonId}`; if (seen.has(k)) return false; seen.add(k); return true; })
          .sort((a, b) => b.time - a.time)
          .slice(0, 100);
        localStorage.setItem('lottery_history', JSON.stringify(merged));
        console.log('[SYNC] 抽奖历史已从云端同步', merged.length, '条');
      }
    } catch (e) {
      console.warn('[SYNC] 云端同步抽奖历史失败:', e);
    }
  }

  // 从云端同步道具背包数据
  if (window.TeamSync && window.TeamSync.downloadItems) {
    try {
      const result = await window.TeamSync.downloadItems();
      if (result.success && result.itemsData) {
        const localRaw = localStorage.getItem('pokemon_items') || '{}';
        const localItems = JSON.parse(localRaw);
        // 合并：取两者中数量较大值（避免覆盖）
        const merged = {};
        const allPlayers = new Set([...Object.keys(result.itemsData), ...Object.keys(localItems)]);
        allPlayers.forEach(pn => {
          const cloud = result.itemsData[pn] || {};
          const local = localItems[pn] || {};
          const allItemIds = new Set([...Object.keys(cloud), ...Object.keys(local)]);
          const playerMerged = {};
          allItemIds.forEach(id => {
            playerMerged[id] = Math.max(cloud[id] || 0, local[id] || 0);
          });
          merged[pn] = playerMerged;
        });
        localStorage.setItem('pokemon_items', JSON.stringify(merged));
        console.log('[SYNC] 道具数据已从云端同步', merged);
      }
    } catch (e) {
      console.warn('[SYNC] 云端同步道具数据失败:', e);
    }
  }

  // 从云端同步进化数据
  if (window.TeamSync && window.TeamSync.downloadEvoData) {
    try {
      const result = await window.TeamSync.downloadEvoData();
      if (result.success && result.evoData) {
        const localDone = JSON.parse(localStorage.getItem('pokemon_evo_done') || '{}');
        const localDeclined = JSON.parse(localStorage.getItem('pokemon_evo_declined') || '{}');
        // 合并：云端的进化记录补充到本地（本地优先，避免重复进化）
        const mergedDone = { ...result.evoData.done, ...localDone };
        const mergedDeclined = { ...result.evoData.declined, ...localDeclined };
        localStorage.setItem('pokemon_evo_done', JSON.stringify(mergedDone));
        localStorage.setItem('pokemon_evo_declined', JSON.stringify(mergedDeclined));
        console.log('[SYNC] 进化数据已从云端同步');
      }
    } catch (e) {
      console.warn('[SYNC] 云端同步进化数据失败:', e);
    }
  }

  // 从云端同步挑战进度（四天王+小茂）
  if (window.TeamSync && window.TeamSync.downloadChallengeProgress) {
    try {
      const result = await window.TeamSync.downloadChallengeProgress();
      if (result.success && result.progressData) {
        const localRaw = localStorage.getItem('pokemon_challenge_progress') || '{}';
        const localProgress = JSON.parse(localRaw);
        // 合并：elite4Defeated 取并集，rivalDefeated 取或
        const merged = {};
        const allPlayers = new Set([...Object.keys(result.progressData), ...Object.keys(localProgress)]);
        allPlayers.forEach(pn => {
          const cloud = result.progressData[pn] || { elite4Defeated: [], rivalDefeated: false };
          const local = localProgress[pn] || { elite4Defeated: [], rivalDefeated: false };
          merged[pn] = {
            elite4Defeated: [...new Set([...(cloud.elite4Defeated || []), ...(local.elite4Defeated || [])])],
            rivalDefeated: !!(cloud.rivalDefeated || local.rivalDefeated),
          };
        });
        localStorage.setItem('pokemon_challenge_progress', JSON.stringify(merged));
        console.log('[SYNC] 挑战进度已从云端同步', merged);
      }
    } catch (e) {
      console.warn('[SYNC] 云端同步挑战进度失败:', e);
    }
  }

  // 启动时从云端同步所有预设队伍到本地（确保新设备/清缓存后能加载队伍）
  // 保护：本地已有队伍时不覆盖，避免本地进化结果被云端旧数据回退
  if (window.TeamSync) {
    for (let pn = 1; pn <= 2; pn++) {
      for (let slot = 0; slot < 3; slot++) {
        try {
          const key = `pokemon_preset_p${pn}_s${slot}`;
          const localRaw = localStorage.getItem(key);
          const hasLocal = (() => {
            if (!localRaw) return false;
            try {
              const ids = JSON.parse(localRaw);
              return Array.isArray(ids) && ids.length > 0;
            } catch { return false; }
          })();
          const result = await window.TeamSync.download(pn, slot);
          if (result.success && Array.isArray(result.ids) && result.ids.length > 0) {
            if (!hasLocal) {
              // 本地无队伍 → 用云端填充（新设备场景）
              localStorage.setItem(key, JSON.stringify(result.ids));
            } else {
              // 本地已有队伍 → 仅当云端数据与本地不同且云端包含新内容时才更新
              // 简单策略：本地优先，保留本地（进化结果不丢）
            }
          }
        } catch (e) {
          console.warn(`[SYNC] 同步预设队伍 p${pn}_s${slot} 失败:`, e);
        }
      }
    }
    console.log('[SYNC] 预设队伍已从云端同步');
  }

  // 启动时把本地数据回传云端（确保本设备上的新进度被上传）
  if (window.TeamSync) {
    try {
      const uploadTasks = [];
      // 经验数据
      const localExpRaw = localStorage.getItem('pokemon_exp_data') || '{}';
      const localExp = JSON.parse(localExpRaw);
      // 徽章数据（注意：经验与徽章共用云端 exp_data 表的同一行，
      // 必须串行上传，否则并发写入会互相覆盖）
      const localBadgesRaw = localStorage.getItem('pokemon_badges') || '{}';
      const localBadges = JSON.parse(localBadgesRaw);
      if (Object.keys(localExp).length > 0 && window.TeamSync.uploadExpData) {
        uploadTasks.push(
          window.TeamSync.uploadExpData(localExp).then(async r => {
            // 等经验上传完成后再传徽章，确保两段数据都保留
            if (Object.keys(localBadges).length > 0 && window.TeamSync.uploadBadges) {
              const br = await window.TeamSync.uploadBadges(localBadges);
              return { exp: r, badges: br };
            }
            return { exp: r, badges: null };
          })
        );
      } else if (Object.keys(localBadges).length > 0 && window.TeamSync.uploadBadges) {
        uploadTasks.push(window.TeamSync.uploadBadges(localBadges));
      }
      // 胜场数据
      const localWinsRaw = localStorage.getItem('pokemon_win_counts') || '{}';
      const localWins = JSON.parse(localWinsRaw);
      if (Object.keys(localWins).length > 0 && window.TeamSync.uploadWinCounts) {
        uploadTasks.push(window.TeamSync.uploadWinCounts(localWins));
      }
      // 抽奖保底次数
      const localPity = parseInt(localStorage.getItem('lottery_pity_count') || '0', 10);
      if (localPity > 0 && window.TeamSync.uploadPityCount) {
        uploadTasks.push(window.TeamSync.uploadPityCount(localPity));
      }
      // 精灵归属数据（之前遗漏，导致本地归属变化未上传）
      const localOwnershipRaw = localStorage.getItem('pokemon_ownership') || '{}';
      const localOwnership = JSON.parse(localOwnershipRaw);
      if (Object.keys(localOwnership).length > 0 && window.TeamSync.uploadOwnership) {
        uploadTasks.push(window.TeamSync.uploadOwnership(localOwnership));
      }
      // 队伍预设
      for (let pn = 1; pn <= 2; pn++) {
        for (let slot = 0; slot < 3; slot++) {
          const key = `pokemon_preset_p${pn}_s${slot}`;
          const raw = localStorage.getItem(key);
          if (raw) {
            try {
              const ids = JSON.parse(raw);
              if (Array.isArray(ids) && ids.length > 0) {
                uploadTasks.push(window.TeamSync.upload(pn, slot, ids));
              }
            } catch {}
          }
        }
      }
      // 抽奖历史
      const localHistoryRaw = localStorage.getItem('lottery_history') || '[]';
      const localHistory = JSON.parse(localHistoryRaw);
      if (Array.isArray(localHistory) && localHistory.length > 0 && window.TeamSync.uploadLotteryHistory) {
        uploadTasks.push(window.TeamSync.uploadLotteryHistory(localHistory));
      }
      // 道具背包
      const localItemsRaw = localStorage.getItem('pokemon_items') || '{}';
      const localItems = JSON.parse(localItemsRaw);
      if (Object.keys(localItems).length > 0 && window.TeamSync.uploadItems) {
        uploadTasks.push(window.TeamSync.uploadItems(localItems));
      }
      // 进化数据（done + declined）
      const localEvoDone = JSON.parse(localStorage.getItem('pokemon_evo_done') || '{}');
      const localEvoDeclined = JSON.parse(localStorage.getItem('pokemon_evo_declined') || '{}');
      if (Object.keys(localEvoDone).length > 0 || Object.keys(localEvoDeclined).length > 0) {
        if (window.TeamSync.uploadEvoData) {
          uploadTasks.push(window.TeamSync.uploadEvoData({ done: localEvoDone, declined: localEvoDeclined }));
        }
      }
      // 挑战进度（四天王+小茂）
      const localChallengeRaw = localStorage.getItem('pokemon_challenge_progress') || '{}';
      const localChallenge = JSON.parse(localChallengeRaw);
      if (Object.keys(localChallenge).length > 0 && window.TeamSync.uploadChallengeProgress) {
        uploadTasks.push(window.TeamSync.uploadChallengeProgress(localChallenge));
      }
      // 等待所有上传完成，确保失败可见
      const results = await Promise.all(uploadTasks);
      const failed = results.filter(r => r && r.success === false);
      if (failed.length > 0) {
        console.warn(`[SYNC] 本地数据回传云端：${failed.length}/${results.length} 项失败（已进入离线队列待重试）`);
      } else {
        console.log(`[SYNC] 本地数据已回传云端（${results.length} 项全部成功）`);
      }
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
  if (!initFlags.charmanderMigrated && window.GameData && window.TeamSync) {
    const CHARMANDER_ID = 4;
    const CHARMELEON_ID = 5;
    let migrated = false;
    for (let slot = 0; slot < 3; slot++) {
      const key = `pokemon_preset_p2_s${slot}`;
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          const ids = JSON.parse(raw);
          const idx = ids.indexOf(CHARMELEON_ID);
          if (idx !== -1) {
            ids[idx] = CHARMANDER_ID;
            localStorage.setItem(key, JSON.stringify(ids));
            window.TeamSync.upload(2, slot, ids);
            migrated = true;
            console.log(`[MIGRATE] 玩家二队伍${slot+1}: 火恐龙→小火龙 已替换`);
          }
        } catch {}
      }
    }
    if (migrated) {
      window.GameData.setExp(2, CHARMANDER_ID, 0);
      console.log('[MIGRATE] 玩家二小火龙经验已清零');
    }
    markInitDone('charmanderMigrated');
  }

  // === 一次性设置：玩家二所有队伍精灵经验设为1.5 ===
  if (!initFlags.p2ExpSet15 && window.GameData) {
    const TARGET_EXP = 1.5;
    let setIds = new Set();
    for (let slot = 0; slot < 3; slot++) {
      const key = `pokemon_preset_p2_s${slot}`;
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
        window.GameData.setExp(2, id, TARGET_EXP);
      });
      console.log(`[INIT] 玩家二 ${setIds.size} 只精灵经验已设置为 ${TARGET_EXP}`);
    }
    markInitDone('p2ExpSet15');
  }

  // === 一次性操作：删除玩家一所有徽章 ===
  if (!initFlags.p1BadgesCleared && window.GameData) {
    const badges = window.GameData.getAllBadges();
    if (badges['1'] && badges['1'].length > 0) {
      badges['1'] = [];
      localStorage.setItem(window.GameData.BADGE_KEY, JSON.stringify(badges));
      if (window.TeamSync && window.TeamSync.uploadBadges) window.TeamSync.uploadBadges(badges);
      console.log('[INIT] 玩家一所有徽章已删除');
    }
    markInitDone('p1BadgesCleared');
  }

  // === 一次性操作：玩家二所有队伍精灵经验设为3 ===
  if (!initFlags.p2ExpSet3 && window.GameData) {
    const TARGET_EXP_P2 = 3;
    let p2Ids = new Set();
    for (let slot = 0; slot < 3; slot++) {
      const key = `pokemon_preset_p2_s${slot}`;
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
        window.GameData.setExp(2, id, TARGET_EXP_P2);
      });
      console.log(`[INIT] 玩家二 ${p2Ids.size} 只精灵经验已设置为 ${TARGET_EXP_P2}`);
    }
    markInitDone('p2ExpSet3');
  }

  // === 数据补录：玩家二补发小刚的灰色徽章（iPad 上击败但未上传云端的结果） ===
  if (!initFlags.p2BoulderBadge && window.GameData) {
    try {
      const badges = window.GameData.getAllBadges();
      if (!badges['2']) badges['2'] = [];
      if (!badges['2'].includes('boulder')) {
        badges['2'].push('boulder');
        localStorage.setItem(window.GameData.BADGE_KEY, JSON.stringify(badges));
        if (window.TeamSync && window.TeamSync.uploadBadges) {
          window.TeamSync.uploadBadges(badges);
        }
        console.log('[INIT] 玩家二已补发小刚徽章（boulder）');
      }
    } catch (e) {
      console.warn('[INIT] 玩家二徽章补录失败:', e);
    }
    markInitDone('p2BoulderBadge');
  }

  // === 一次性操作：玩家二补发草系道馆徽章（rainbow） ===
  if (!initFlags.p2RainbowBadge && window.GameData) {
    try {
      const badges = window.GameData.getAllBadges();
      if (!badges['2']) badges['2'] = [];
      if (!badges['2'].includes('rainbow')) {
        badges['2'].push('rainbow');
        localStorage.setItem(window.GameData.BADGE_KEY, JSON.stringify(badges));
        if (window.TeamSync && window.TeamSync.uploadBadges) {
          window.TeamSync.uploadBadges(badges);
        }
        console.log('[INIT] 玩家二已补发莉佳徽章（rainbow）');
      }
    } catch (e) {
      console.warn('[INIT] 玩家二彩虹徽章补录失败:', e);
    }
    markInitDone('p2RainbowBadge');
  }
});

// === 离线缓存：静默收集资源URL并通知SW批量缓存（无进度条UI） ===
let _cacheDone = false;

function startResourceCaching() {
  const urls = collectAllResourceUrls();
  if (urls.length === 0) return;
  if (localStorage.getItem('offline_cache_done') === '1') {
    // 已缓存过，直接显示加载完成提示
    _showResourceReadyHint();
    return;
  }
  navigator.serviceWorker.ready.then(reg => {
    reg.active.postMessage({ type: 'cache-resources', urls });
  });
  // 监听缓存完成消息
  navigator.serviceWorker.addEventListener('message', (e) => {
    const msg = e.data;
    if (msg && msg.type === 'sw-cache-done') {
      localStorage.setItem('offline_cache_done', '1');
      _showResourceReadyHint();
    }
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
  // BGM（文件名必须与 pokemon-bgm.js 中 loadAudioFile 的路径完全一致）
  urls.push('assets/bgm/battle-gsc.m4a');
  urls.push('assets/bgm/battle-wild-frlg.m4a');
  urls.push('assets/bgm/battle-trainer-frlg.m4a');
  urls.push('assets/bgm/select-cerulean.m4a');
  urls.push('assets/bgm/ending-gen1.m4a');
  urls.push('assets/bgm/opening-yellow.m4a');
  urls.push('assets/bgm/victory-trainer.m4a');
  urls.push('assets/bgm/defeat-challenge.m4a');
  // 战斗背景
  const bgs = ['beige','grass','green','lightblue','plain','pool','purple','sand','water','white'];
  bgs.forEach(b => urls.push(`assets/bg/fgbg_${b}.png`));
  // NPC portraits
  for (let i = 1; i <= 65; i++) {
    urls.push(`assets/npc-portraits/${i}.png`);
  }
  return urls;
}

// === 资源加载完成提示：浮现文字后淡出 ===
function _showResourceReadyHint() {
  if (_cacheDone) return;
  _cacheDone = true;

  const hint = document.createElement('div');
  hint.id = 'resource-ready-hint';
  hint.textContent = '资源加载完成';
  hint.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(0, 0, 0, 0.75);
    color: #fff;
    padding: 16px 32px;
    border-radius: 12px;
    font-size: 18px;
    font-weight: bold;
    z-index: 99998;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.5s ease;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    letter-spacing: 2px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  `;
  document.body.appendChild(hint);

  // 触发重排后显示
  requestAnimationFrame(() => {
    hint.style.opacity = '1';
    // 1.5秒后淡出
    setTimeout(() => {
      hint.style.opacity = '0';
      setTimeout(() => hint.remove(), 500);
    }, 1500);
  });
}

