/**
 * Mega进化动画模块
 * 比普通进化更炫酷的动画效果：
 * 阶段1: 精灵球图标旋转发光，能量汇聚
 * 阶段2: 彩虹光环扩散 + 旧形态震动
 * 阶段3: 强烈白光爆发 + 新形态从光芒中显现
 * 阶段4: Mega标记闪光 + 文字提示
 */
window.MegaEvolutionAnimation = {
  /**
   * 播放Mega进化动画
   * @param {Object} opts
   * @param {string} opts.oldSpriteId - 旧形态spriteId (如 '006')
   * @param {string} opts.newSpriteId - mega形态spriteId (如 '006_mega_x')
   * @param {string} opts.oldName - 旧形态名称
   * @param {string} opts.newName - mega形态名称
   * @param {Function} opts.onComplete - 动画完成回调
   */
  play(opts) {
    const { oldSpriteId, newSpriteId, oldName, newName, onComplete } = opts;

    let overlay = document.getElementById('mega-evo-overlay');
    if (overlay) overlay.remove();

    overlay = document.createElement('div');
    overlay.id = 'mega-evo-overlay';
    overlay.style.cssText = `
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: #000; z-index: 99999;
      display: flex; align-items: center; justify-content: center;
      overflow: hidden;
    `;

    overlay.innerHTML = `
      <style>
        @keyframes megaRotate {
          0%   { transform: rotate(0deg) scale(0.5); opacity: 0; filter: brightness(1); }
          20%  { transform: rotate(72deg) scale(1); opacity: 1; filter: brightness(2); }
          40%  { transform: rotate(144deg) scale(1.2); opacity: 0.8; filter: brightness(3); }
          60%  { transform: rotate(216deg) scale(1.5); opacity: 0.6; filter: brightness(5); }
          80%  { transform: rotate(288deg) scale(2); opacity: 0.3; filter: brightness(8); }
          100% { transform: rotate(360deg) scale(2.5); opacity: 0; filter: brightness(12); }
        }
        @keyframes megaRingPulse {
          0%   { transform: scale(0); opacity: 1; border-width: 20px; }
          30%  { transform: scale(1.5); opacity: 0.8; border-width: 15px; }
          60%  { transform: scale(3); opacity: 0.4; border-width: 10px; }
          100% { transform: scale(5); opacity: 0; border-width: 5px; }
        }
        @keyframes megaRingPulse2 {
          0%   { transform: scale(0); opacity: 0; border-width: 15px; }
          20%  { transform: scale(0); opacity: 0; border-width: 15px; }
          50%  { transform: scale(2); opacity: 0.6; border-width: 12px; }
          100% { transform: scale(4); opacity: 0; border-width: 8px; }
        }
        @keyframes megaShake {
          0%, 100% { transform: translateX(0) translateY(0); filter: brightness(1); }
          10% { transform: translateX(-8px) translateY(-4px); filter: brightness(1.5) hue-rotate(20deg); }
          20% { transform: translateX(8px) translateY(4px); filter: brightness(2) hue-rotate(40deg); }
          30% { transform: translateX(-6px) translateY(-6px); filter: brightness(2.5) hue-rotate(60deg); }
          40% { transform: translateX(6px) translateY(6px); filter: brightness(3) hue-rotate(80deg); }
          50% { transform: translateX(-10px) translateY(-2px); filter: brightness(3.5) hue-rotate(100deg); }
          60% { transform: translateX(10px) translateY(2px); filter: brightness(4) hue-rotate(120deg); }
          70% { transform: translateX(-4px) translateY(-8px); filter: brightness(5) hue-rotate(140deg); }
          80% { transform: translateX(4px) translateY(8px); filter: brightness(6) hue-rotate(160deg); }
          90% { transform: translateX(-2px) translateY(-2px); filter: brightness(8) hue-rotate(180deg); }
        }
        @keyframes megaFlash {
          0%   { opacity: 0; }
          10%  { opacity: 0.3; }
          25%  { opacity: 0.9; }
          40%  { opacity: 0.2; }
          55%  { opacity: 1; }
          70%  { opacity: 0.1; }
          85%  { opacity: 0.5; }
          100% { opacity: 0; }
        }
        @keyframes megaReveal {
          0%   { opacity: 0; transform: scale(0.1); filter: brightness(10) blur(12px); }
          15%  { opacity: 0.5; transform: scale(0.3); filter: brightness(8) blur(8px); }
          30%  { opacity: 0.2; transform: scale(0.5); filter: brightness(6) blur(6px); }
          50%  { opacity: 0.9; transform: scale(0.8); filter: brightness(4) blur(3px); }
          70%  { opacity: 0.4; transform: scale(1.1); filter: brightness(2) blur(1px); }
          85%  { opacity: 1; transform: scale(1.05); filter: brightness(1.5) blur(0); }
          100% { opacity: 1; transform: scale(1); filter: brightness(1) blur(0); }
        }
        @keyframes megaParticleOrbit {
          0%   { transform: rotate(0deg) translateX(80px) rotate(0deg); opacity: 1; }
          100% { transform: rotate(360deg) translateX(120px) rotate(-360deg); opacity: 0; }
        }
        @keyframes megaTextPop {
          0%   { opacity: 0; transform: scale(0.3) translateY(20px); }
          40%  { opacity: 1; transform: scale(1.3) translateY(0); }
          60%  { opacity: 1; transform: scale(1.0) translateY(0); }
          100% { opacity: 1; transform: scale(1.0) translateY(0); }
        }
        @keyframes megaGlow {
          0%   { text-shadow: 0 0 5px #ffd700, 0 0 10px #ffd700; }
          50%  { text-shadow: 0 0 20px #ffd700, 0 0 40px #ff6b00, 0 0 60px #ff0000; }
          100% { text-shadow: 0 0 15px #ffd700, 0 0 25px #ffd700; }
        }
        @keyframes megaSymbol {
          0%   { opacity: 0; transform: scale(0) rotate(-180deg); }
          60%  { opacity: 0.8; transform: scale(1.5) rotate(0deg); }
          80%  { opacity: 1; transform: scale(1.2) rotate(0deg); }
          100% { opacity: 0.7; transform: scale(1) rotate(0deg); }
        }
      </style>
      <div style="position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
        <!-- 阶段1: 精灵球旋转 -->
        <div id="mega-anim-ball" style="
          position: absolute; width: 64px; height: 64px; z-index: 10;
          opacity: 0;
        ">
          <div style="width:100%;height:100%;border-radius:50%;background:linear-gradient(180deg,#ff4444 0%,#ff4444 50%,#fff 50%,#fff 100%);border:4px solid #333;position:relative;box-shadow:0 0 30px #ffd700">
            <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:20px;height:20px;background:#fff;border:3px solid #333;border-radius:50%"></div>
          </div>
        </div>

        <!-- 能量光环 -->
        <div id="mega-anim-ring1" style="
          position: absolute; width: 100px; height: 100px; z-index: 5;
          border: 20px solid transparent; border-radius: 50%;
          border-top-color: #ffd700; border-right-color: #ff6b00;
          border-bottom-color: #ff0000; border-left-color: #9400d3;
          opacity: 0;
        "></div>
        <div id="mega-anim-ring2" style="
          position: absolute; width: 80px; height: 80px; z-index: 5;
          border: 15px solid transparent; border-radius: 50%;
          border-top-color: #00ffff; border-right-color: #00ff00;
          border-bottom-color: #ffff00; border-left-color: #ff00ff;
          opacity: 0;
        "></div>

        <!-- 粒子轨道 -->
        <div id="mega-anim-particles" style="position:absolute;width:0;height:0;z-index:6"></div>

        <!-- 旧形态精灵 -->
        <div id="mega-anim-old" style="
          position: absolute; width: 256px; height: 256px;
          background-image: url('assets/sprites/front/${oldSpriteId}.png');
          background-size: contain; background-repeat: no-repeat; background-position: center;
          image-rendering: pixelated; z-index: 8; opacity: 0;
        "></div>

        <!-- 白光层 -->
        <div id="mega-anim-flash" style="
          position: absolute; top: 0; left: 0; width: 100%; height: 100%;
          background: radial-gradient(circle, #fff 0%, #ffd700 30%, transparent 70%);
          opacity: 0; z-index: 9; pointer-events: none;
        "></div>

        <!-- 新形态(mega)精灵 -->
        <div id="mega-anim-new" style="
          position: absolute; width: 256px; height: 256px;
          background-image: url('assets/sprites/front/${newSpriteId}.png');
          background-size: contain; background-repeat: no-repeat; background-position: center;
          image-rendering: pixelated; z-index: 11; opacity: 0; transform: scale(0.3);
        "></div>

        <!-- Mega符号 -->
        <div id="mega-anim-symbol" style="
          position: absolute; top: 20%; z-index: 12;
          font-size: 48px; font-weight: 900; color: #ffd700;
          text-shadow: 0 0 10px #ff6b00, 2px 2px 0 #333;
          opacity: 0; font-family: 'Segoe UI', sans-serif;
        ">Ω</div>

        <!-- 文字提示 -->
        <div id="mega-anim-text" style="
          position: absolute; bottom: 15%; z-index: 13;
          font-size: 24px; font-weight: bold;
          color: #ffd700; text-shadow: 0 0 10px rgba(255,215,0,0.5);
          opacity: 0; text-align: center; font-family: 'Segoe UI', sans-serif;
        "></div>
      </div>
    `;

    document.body.appendChild(overlay);

    const ball = overlay.querySelector('#mega-anim-ball');
    const ring1 = overlay.querySelector('#mega-anim-ring1');
    const ring2 = overlay.querySelector('#mega-anim-ring2');
    const particlesEl = overlay.querySelector('#mega-anim-particles');
    const spriteOld = overlay.querySelector('#mega-anim-old');
    const flashOverlay = overlay.querySelector('#mega-anim-flash');
    const spriteNew = overlay.querySelector('#mega-anim-new');
    const symbolEl = overlay.querySelector('#mega-anim-symbol');
    const textEl = overlay.querySelector('#mega-anim-text');

    // 创建粒子
    for (let i = 0; i < 12; i++) {
      const particle = document.createElement('div');
      particle.style.cssText = `
        position: absolute; width: 6px; height: 6px; border-radius: 50%;
        background: ${['#ffd700','#ff6b00','#ff0000','#9400d3','#00ffff','#00ff00'][i % 6]};
        animation: megaParticleOrbit ${1.5 + i * 0.1}s linear infinite;
        animation-delay: ${i * 0.08}s;
        box-shadow: 0 0 8px currentColor;
      `;
      particlesEl.appendChild(particle);
    }

    // === 阶段1: 精灵球旋转 + 光环扩散 (0~2s) ===
    ball.style.animation = 'megaRotate 2s ease-in forwards';
    ring1.style.animation = 'megaRingPulse 2s ease-out forwards';
    ring2.style.animation = 'megaRingPulse2 2s ease-out forwards 0.3s';

    // === 阶段2: 旧形态显现并震动 + 变色 (1.5s~4s) ===
    setTimeout(() => {
      spriteOld.style.transition = 'opacity 0.3s';
      spriteOld.style.opacity = '1';
      spriteOld.style.animation = 'megaShake 2.5s ease-in forwards';
    }, 1500);

    // === 阶段3: 强烈白光爆发 + 旧形态消失 + 新形态显现 (3.5s~6s) ===
    setTimeout(() => {
      flashOverlay.style.animation = 'megaFlash 2s ease-out forwards';
      // 停止旧形态震动动画，在白光中淡出消失
      spriteOld.style.animation = 'none';
      spriteOld.style.transition = 'opacity 0.5s ease-out, filter 0.5s ease-out';
      spriteOld.style.opacity = '0';
      spriteOld.style.filter = 'brightness(15) blur(8px)';
      spriteNew.style.animation = 'megaReveal 2.5s ease-out forwards';
    }, 3500);

    // === 阶段4: Mega符号 + 文字提示 (5.5s~8s) ===
    setTimeout(() => {
      symbolEl.style.animation = 'megaSymbol 0.8s ease-out forwards';
      textEl.textContent = `${oldName} Mega进化为 ${newName}！`;
      textEl.style.animation = 'megaTextPop 0.6s ease-out forwards, megaGlow 2s ease-in-out infinite alternate 0.6s';
    }, 5500);

    // === 结束: 移除覆盖层 ===
    setTimeout(() => {
      overlay.remove();
      if (typeof onComplete === 'function') onComplete();
    }, 8000);
  }
};
