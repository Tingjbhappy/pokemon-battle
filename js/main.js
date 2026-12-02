// === 入口文件 ===

window.addEventListener('DOMContentLoaded', () => {
  window.SelectUI.init();
  window.BattleController.init();
  // 初始化精灵表动画系统（异步加载 sprites.json）
  if (window.SpriteAnimator) {
    SpriteAnimator.init();
  }
});
