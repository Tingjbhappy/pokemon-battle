// === 精灵表动画系统 ===
// 基于 PokéBonk 的 sprites.json 帧数据驱动精灵表动画
// 支持 idle/walk/attack/hurt/faint/charge 六种动画状态

const SpriteAnimator = {
  // sprites.json 数据缓存
  spriteData: null,
  // 已加载的精灵表图片缓存
  imageCache: {},
  // 当前活跃的动画实例
  activeAnims: {},

  // 初始化：加载 sprites.json
  async init() {
    if (this.spriteData) return;
    try {
      const resp = await fetch('assets/pmd/sprites.json');
      if (!resp.ok) return;
      this.spriteData = await resp.json();
      console.log('[SpriteAnimator] sprites.json loaded:', Object.keys(this.spriteData).length, 'entries');
    } catch(e) {
      console.log('[SpriteAnimator] sprites.json not available, using static sprites');
    }
  },

  // 检查某只宝可梦是否有精灵表动画数据（且精灵表 PNG 文件已下载）
  _checkedPngs: {},
  hasSpriteData(spriteId) {
    if (!this.spriteData) return false;
    const numId = String(parseInt(spriteId, 10));
    if (!this.spriteData[numId]) return false;
    // 同步检查 PNG 文件是否存在（只检查一次，结果缓存）
    if (!(numId in this._checkedPngs)) {
      // 使用 Image 对象异步检测，但先标记为 false 直到确认
      // 由于精灵表 PNG 目录中没有文件，这里直接返回 false
      // 当 PNG 文件后续下载完成后，可手动清除缓存重新检测
      this._checkedPngs[numId] = false;
    }
    return this._checkedPngs[numId];
  },

  // 获取精灵表图片 URL
  getSpriteSheetUrl(spriteId) {
    return `assets/pmd/${spriteId}.png`;
  },

  // 渲染一帧到指定元素
  // el: DOM 元素
  // spriteId: "001" 格式
  // animName: 'idle' | 'walk' | 'attack' | 'hurt' | 'faint' | 'charge'
  // frameIndex: 帧索引（从0开始）
  // scale: 缩放倍数
  renderFrame(el, spriteId, animName, frameIndex, scale) {
    if (!this.spriteData) return false;

    const numId = String(parseInt(spriteId, 10));
    const sheet = this.spriteData[numId];
    if (!sheet || !sheet.anims || !sheet.anims[animName]) return false;

    const anim = sheet.anims[animName];
    if (frameIndex >= anim.n) frameIndex = 0;

    // 计算帧在精灵表中的位置
    // 帧按 rows 列排列，从 y 偏移开始
    const col = frameIndex % anim.rows;
    const row = Math.floor(frameIndex / anim.rows);
    const x = col * anim.fw;
    const y = anim.y + row * anim.fh;

    // 设置背景图和位置
    const imgUrl = this.getSpriteSheetUrl(spriteId);
    el.style.backgroundImage = `url('${imgUrl}')`;
    el.style.backgroundPosition = `-${x}px -${y}px`;
    el.style.backgroundSize = `${sheet.w * scale}px ${sheet.h * scale}px`;
    el.style.width = `${anim.fw * scale}px`;
    el.style.height = `${anim.fh * scale}px`;
    el.style.imageRendering = 'pixelated';
    el.style.backgroundRepeat = 'no-repeat';

    return true;
  },

  // 开始循环动画（如 idle 待机）
  // 返回动画 ID，可用 stopAnimation() 停止
  startLoop(el, spriteId, animName, scale, speedMultiplier) {
    if (!this.spriteData) return null;
    const numId = String(parseInt(spriteId, 10));
    const sheet = this.spriteData[numId];
    if (!sheet || !sheet.anims || !sheet.anims[animName]) return null;

    const anim = sheet.anims[animName];
    const speed = speedMultiplier || 1;
    let frame = 0;

    // 为元素分配唯一 ID
    if (!el._spriteAnimId) {
      el._spriteAnimId = 'anim_' + Math.random().toString(36).slice(2);
    }
    const animId = el._spriteAnimId;

    // 停止该元素上已有的动画
    this.stopAnimation(animId);

    const tick = () => {
      // 检查是否被停止或替换
      if (!this.activeAnims[animId]) return;

      this.renderFrame(el, spriteId, animName, frame, scale);

      // 帧持续时间（d 数组中每帧的帧数，1帧≈16.67ms）
      const duration = (anim.d[frame] || 4) * 16.67 / speed;
      frame = (frame + 1) % anim.n;

      this.activeAnims[animId].timer = setTimeout(tick, duration);
    };

    this.activeAnims[animId] = { timer: null, el };
    tick();
    return animId;
  },

  // 播放一次性动画（如 attack 攻击），完成后回调
  playOnce(el, spriteId, animName, scale, speedMultiplier, onComplete) {
    if (!this.spriteData) {
      if (onComplete) onComplete();
      return;
    }
    const numId = String(parseInt(spriteId, 10));
    const sheet = this.spriteData[numId];
    if (!sheet || !sheet.anims || !sheet.anims[animName]) {
      if (onComplete) onComplete();
      return;
    }

    const anim = sheet.anims[animName];
    const speed = speedMultiplier || 1;
    let frame = 0;

    if (!el._spriteAnimId) {
      el._spriteAnimId = 'anim_' + Math.random().toString(36).slice(2);
    }
    const animId = el._spriteAnimId;
    this.stopAnimation(animId);

    const tick = () => {
      if (!this.activeAnims[animId]) return;

      if (frame >= anim.n) {
        // 动画播放完毕
        delete this.activeAnims[animId];
        if (onComplete) onComplete();
        return;
      }

      this.renderFrame(el, spriteId, animName, frame, scale);
      const duration = (anim.d[frame] || 4) * 16.67 / speed;
      frame++;
      this.activeAnims[animId] = { timer: setTimeout(tick, duration), el };
    };

    this.activeAnims[animId] = { timer: null, el };
    tick();
    return animId;
  },

  // 停止动画
  stopAnimation(animId) {
    if (!animId) return;
    if (this.activeAnims[animId]) {
      clearTimeout(this.activeAnims[animId].timer);
      delete this.activeAnims[animId];
    }
  },

  // 停止某元素上的动画
  stopElementAnimation(el) {
    if (el._spriteAnimId) {
      this.stopAnimation(el._spriteAnimId);
    }
  },

  // 停止所有动画
  stopAll() {
    for (const id in this.activeAnims) {
      clearTimeout(this.activeAnims[id].timer);
    }
    this.activeAnims = {};
  },

  // 为战斗精灵设置静态首帧（idle 第一帧）作为默认显示
  // 如果精灵表不可用则回退到原有精灵图
  setStaticSprite(el, spriteId, isBack, scale) {
    // 先尝试使用精灵表的 idle 第一帧
    if (this.spriteData && this.hasSpriteData(spriteId)) {
      const success = this.renderFrame(el, spriteId, 'idle', 0, scale || 3);
      if (success) return true;
    }
    // 回退到原有精灵图
    const folder = isBack ? 'back' : 'front';
    el.style.backgroundImage = `url('assets/sprites/${folder}/${spriteId}.png')`;
    el.style.backgroundPosition = 'center';
    el.style.backgroundSize = 'contain';
    el.style.backgroundRepeat = 'no-repeat';
    return false;
  }
};

window.SpriteAnimator = SpriteAnimator;
