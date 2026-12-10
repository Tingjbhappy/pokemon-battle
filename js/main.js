// === 入口文件 ===

window.addEventListener('DOMContentLoaded', async () => {
  // === 注册 Service Worker（加速二次加载） ===
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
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

  // === 一次性迁移：将玩家二所有队伍中的火恐龙(id:5)替换为小火龙(id:4)，经验清零 ===
  if (window.SelectUI && window.GameData && window.TeamSync) {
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
  }

  // === 一次性设置：玩家二所有队伍精灵经验设为1.5 ===
  if (window.SelectUI && window.GameData) {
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
  }

  // === 一次性操作：删除玩家一所有徽章 ===
  if (window.GameData) {
    const badges = GameData.getAllBadges();
    if (badges['1'] && badges['1'].length > 0) {
      badges['1'] = [];
      localStorage.setItem(GameData.BADGE_KEY, JSON.stringify(badges));
      if (window.TeamSync && TeamSync.uploadBadges) TeamSync.uploadBadges(badges);
      console.log('[INIT] 玩家一所有徽章已删除');
    }
  }

  // === 一次性操作：玩家二所有队伍精灵经验设为3 ===
  if (window.SelectUI && window.GameData) {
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
  }
});
