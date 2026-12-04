/**
 * 进化动画模块
 * 在指定容器中播放精灵进化动画：旧形态闪烁变白淡出 → 全屏闪光 → 新形态闪现
 */
window.EvolutionAnimation = {
  /**
   * 播放进化动画
   * @param {Object} opts
   * @param {string} opts.oldSpriteId - 旧形态spriteId (如 '004')
   * @param {string} opts.newSpriteId - 新形态spriteId (如 '005')
   * @param {string} opts.oldName - 旧形态名称
   * @param {string} opts.newName - 新形态名称
   * @param {Function} opts.onComplete - 动画完成回调
   */
  play(opts) {
    const { oldSpriteId, newSpriteId, oldName, newName, onComplete } = opts;

    // 创建全屏覆盖层
    let overlay = document.getElementById('evo-animation-overlay');
    if (overlay) overlay.remove();

    overlay = document.createElement('div');
    overlay.id = 'evo-animation-overlay';
    overlay.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: #000; z-index: 99999;
      display: flex; align-items: center; justify-content: center;
      overflow: hidden;
    `;

    overlay.innerHTML = `
      <style>
        @keyframes evoFlicker {
          0%   { filter: brightness(1); }
          3%   { filter: brightness(1.5); }
          6%   { filter: brightness(1); }
          10%  { filter: brightness(2); }
          13%  { filter: brightness(1); }
          17%  { filter: brightness(2.5); }
          20%  { filter: brightness(1); }
          25%  { filter: brightness(3); }
          28%  { filter: brightness(1.2); }
          33%  { filter: brightness(3.5); }
          36%  { filter: brightness(1.5); }
          41%  { filter: brightness(4); }
          44%  { filter: brightness(2); }
          49%  { filter: brightness(5); }
          52%  { filter: brightness(3); }
          57%  { filter: brightness(6); }
          60%  { filter: brightness(4); }
          65%  { filter: brightness(8); }
          68%  { filter: brightness(6); }
          73%  { filter: brightness(12); }
          76%  { filter: brightness(10); }
          82%  { filter: brightness(20); }
          85%  { filter: brightness(10); }
          90%  { filter: brightness(30); opacity: 1; }
          93%  { filter: brightness(100); opacity: 0.8; }
          96%  { filter: brightness(100); opacity: 0.3; }
          100% { filter: brightness(100); opacity: 0; }
        }
        @keyframes evoReveal {
          0%   { opacity: 0; transform: scale(0.3); filter: brightness(5) blur(8px); }
          15%  { opacity: 0.8; transform: scale(0.4); filter: brightness(4) blur(6px); }
          30%  { opacity: 0.3; transform: scale(0.5); filter: brightness(3) blur(4px); }
          50%  { opacity: 1; transform: scale(0.7); filter: brightness(2) blur(2px); }
          70%  { opacity: 0.6; transform: scale(0.85); filter: brightness(1.5) blur(1px); }
          85%  { opacity: 1; transform: scale(1.05); filter: brightness(1.2) blur(0); }
          100% { opacity: 1; transform: scale(1); filter: brightness(1) blur(0); }
        }
        @keyframes flashAnim {
          0%   { opacity: 0; }
          10%  { opacity: 0.9; }
          25%  { opacity: 0.2; }
          35%  { opacity: 0.7; }
          50%  { opacity: 0.1; }
          60%  { opacity: 0.5; }
          70%  { opacity: 0.05; }
          80%  { opacity: 0.2; }
          100% { opacity: 0; }
        }
        @keyframes evoTextFade {
          0%   { opacity: 0; }
          100% { opacity: 1; }
        }
      </style>
      <div style="position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
        <div id="evo-anim-old" style="
          position: absolute; width: 256px; height: 256px;
          background-image: url('assets/sprites/front/${oldSpriteId}.png');
          background-size: contain; background-repeat: no-repeat; background-position: center;
          image-rendering: pixelated; z-index: 2; opacity: 1;
        "></div>
        <div id="evo-anim-new" style="
          position: absolute; width: 256px; height: 256px;
          background-image: url('assets/sprites/front/${newSpriteId}.png');
          background-size: contain; background-repeat: no-repeat; background-position: center;
          image-rendering: pixelated; z-index: 3; opacity: 0; transform: scale(0.5);
        "></div>
        <div id="evo-anim-flash" style="
          position: absolute; top: 0; left: 0; width: 100%; height: 100%;
          background: #fff; opacity: 0; z-index: 5; pointer-events: none;
        "></div>
        <div id="evo-anim-text" style="
          position: absolute; bottom: 15%; z-index: 10; font-size: 22px; font-weight: bold;
          color: #ffd700; text-shadow: 0 0 10px rgba(255,215,0,0.5);
          opacity: 0; text-align: center; font-family: 'Segoe UI', sans-serif;
        "></div>
      </div>
    `;

    document.body.appendChild(overlay);

    const spriteOld = overlay.querySelector('#evo-anim-old');
    const spriteNew = overlay.querySelector('#evo-anim-new');
    const flashOverlay = overlay.querySelector('#evo-anim-flash');
    const textEl = overlay.querySelector('#evo-anim-text');

    // 阶段1: 旧形态闪烁+变白+淡出 (5s，拉长闪烁过程)
    spriteOld.style.animation = 'evoFlicker 5s ease-in forwards';

    // 阶段2: 全屏闪光 + 新形态闪现 (2.5s)
    setTimeout(() => {
      flashOverlay.style.animation = 'flashAnim 2s ease-out forwards';
      spriteNew.style.animation = 'evoReveal 2.5s ease-out forwards';
    }, 4700);

    // 阶段3: 文字提示
    setTimeout(() => {
      textEl.textContent = `${oldName} 进化为 ${newName}！`;
      textEl.style.animation = 'evoTextFade 0.5s ease forwards';
    }, 6700);

    // 阶段4: 移除覆盖层 + 回调
    setTimeout(() => {
      overlay.remove();
      if (typeof onComplete === 'function') onComplete();
    }, 7800);
  }
};
