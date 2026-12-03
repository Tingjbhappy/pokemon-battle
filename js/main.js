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
});
