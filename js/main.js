// === 入口文件 ===

window.addEventListener('DOMContentLoaded', async () => {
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
});
