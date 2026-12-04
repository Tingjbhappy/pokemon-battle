// === 入口文件 ===

window.addEventListener('DOMContentLoaded', () => {
  if (window.ModeUI) ModeUI.init();
  if (window.SelectUI) SelectUI.init();
  if (window.ChallengeUI) ChallengeUI.init();
  if (window.TeamShowcaseUI) TeamShowcaseUI.init();
  if (window.BattleController) BattleController.init();
  // 初始化精灵表动画系统（异步加载 sprites.json）
  if (window.SpriteAnimator) {
    SpriteAnimator.init();
  }

  // === DEBUG: 设置玩家2小火龙经验到可进化门槛-0.3，方便测试进化链路 ===
  // 小火龙(id:4) 进化门槛16，设置经验为15.7，一场PvP(0.5经验)后即可触发进化
  if (window.GameData && window.SelectUI) {
    // 确保玩家2预设0队伍中有小火龙
    const key = SelectUI.getPresetKey(2, 0);
    const raw = localStorage.getItem(key);
    let ids = [];
    if (raw) { try { ids = JSON.parse(raw); } catch {} }
    if (!ids.includes(4)) {
      ids.unshift(4);
      localStorage.setItem(key, JSON.stringify(ids));
    }
    // 设置玩家2小火龙经验为 15.7 (门槛16 - 0.3)
    GameData.setExp(2, 4, 15.7);
    console.log('[DEBUG] 玩家2小火龙经验已设为15.7，门槛16，一场PvP后即可进化');
  }
});
