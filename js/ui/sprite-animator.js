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

  // 初始化：加载 sprites.json（不预加载PNG，改为按需加载）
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

  // 按需加载单个精灵表 PNG（加载后自动缓存到浏览器）
  _loadedSheets: {},
  ensureSheetLoaded(spriteId) {
    if (this._loadedSheets[spriteId]) return this._loadedSheets[spriteId];
    const url = this.getSpriteSheetUrl(spriteId);
    const img = new Image();
    img.src = url;
    this._loadedSheets[spriteId] = img;
    return img;
  },

  // 批量预加载指定精灵列表（进入选择界面时调用）
  preloadSheets(spriteIds) {
    for (const spriteId of spriteIds) {
      this.ensureSheetLoaded(spriteId);
    }
  },

  // 检查某只宝可梦是否有精灵表动画数据
  // PNG 文件已确认存在（assets/pmd/001.png ~ 151.png），直接返回 true
  _checkedPngs: {},
  hasSpriteData(spriteId) {
    if (!this.spriteData) return false;
    const numId = String(parseInt(spriteId, 10));
    if (!this.spriteData[numId]) return false;
    return true;
  },

  // 获取精灵表图片 URL
  // pmd-shiny 目录包含 8 方向精灵表，pmd 目录只有正面（dir0）
  getSpriteSheetUrl(spriteId) {
    return `assets/pmd-shiny/${spriteId}.png`;
  },

  // 渲染一帧到指定元素
  // el: DOM 元素
  // spriteId: "001" 格式
  // animName: 'idle' | 'walk' | 'attack' | 'hurt' | 'faint' | 'charge'
  // frameIndex: 帧索引（从0开始）
  // scale: 缩放倍数
  // direction: 方向行索引 0~7（默认 0 正面朝下）
  renderFrame(el, spriteId, animName, frameIndex, scale, direction) {
    if (!this.spriteData) return false;

    const numId = String(parseInt(spriteId, 10));
    const sheet = this.spriteData[numId];
    if (!sheet || !sheet.anims || !sheet.anims[animName]) return false;

    const anim = sheet.anims[animName];
    if (frameIndex >= anim.n) frameIndex = 0;
    const dir = (direction === undefined) ? 0 : (direction % anim.rows);

    // 计算帧在精灵表中的位置
    // PMD 精灵表按方向分行：anim.y + dir * fh 是该方向行起始 y
    // 每行内帧水平排列：x = frameIndex * fw
    const x = frameIndex * anim.fw;
    const y = anim.y + dir * anim.fh;

    // 设置背景图和位置（彻底清除残留样式，防止双影像）
    const imgUrl = this.getSpriteSheetUrl(spriteId);
    el.style.backgroundImage = `url('${imgUrl}')`;
    // backgroundPosition 需要乘以 scale，因为 backgroundSize 已缩放
    el.style.backgroundPosition = `-${x * scale}px -${y * scale}px`;
    el.style.backgroundSize = `${sheet.w * scale}px ${sheet.h * scale}px`;
    // 设置容器尺寸精确等于单帧缩放后尺寸，防止容器过宽显示到相邻帧（双影像）
    el.style.width = `${anim.fw * scale}px`;
    el.style.height = `${anim.fh * scale}px`;
    el.style.imageRendering = 'pixelated';
    el.style.backgroundRepeat = 'no-repeat';

    return true;
  },

  // 开始循环动画（如 idle 待机）
  // 返回动画 ID，可用 stopAnimation() 停止
  startLoop(el, spriteId, animName, scale, speedMultiplier, direction) {
    if (!this.spriteData) return null;
    const numId = String(parseInt(spriteId, 10));
    const sheet = this.spriteData[numId];
    if (!sheet || !sheet.anims || !sheet.anims[animName]) return null;

    const anim = sheet.anims[animName];
    const speed = speedMultiplier || 1;
    const dir = (direction === undefined) ? 0 : (direction % anim.rows);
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

      this.renderFrame(el, spriteId, animName, frame, scale, dir);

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
  playOnce(el, spriteId, animName, scale, speedMultiplier, onComplete, direction) {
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
    const dir = (direction === undefined) ? 0 : (direction % anim.rows);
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

      this.renderFrame(el, spriteId, animName, frame, scale, dir);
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
  setStaticSprite(el, spriteId, direction, scale) {
    // 先尝试使用精灵表的 idle 第一帧
    if (this.spriteData && this.hasSpriteData(spriteId)) {
      const success = this.renderFrame(el, spriteId, 'idle', 0, scale || 3, direction);
      if (success) return true;
    }
    // 回退到原有精灵图（direction 为背面方向时则使用 back 目录）
    const isBack = [5, 6, 7].indexOf(direction || 0) !== -1;
    const folder = isBack ? 'back' : 'front';
    el.style.backgroundImage = `url('assets/sprites/${folder}/${spriteId}.png')`;
    el.style.backgroundPosition = 'center';
    el.style.backgroundSize = 'contain';
    el.style.backgroundRepeat = 'no-repeat';
    return false;
  },
};

window.SpriteAnimator = SpriteAnimator;
