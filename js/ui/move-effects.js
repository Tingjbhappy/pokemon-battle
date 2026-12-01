// === 技能特效系统 (使用 pret/pokefirered 原版精灵图) ===
// 原版图来自: https://github.com/pret/pokefirered/tree/master/graphics/battle_anims/sprites
// 每张图通常是竖排帧序列或单个精灵图块, 使用CSS background-position切换帧

const EFFECTS_BASE = 'assets/effects/processed/';

// 原版精灵图定义
const SPRITE_EFFECTS = {
  // 火焰类
  fire: {
    src: 'fire.png',
    frames: 9,
    layout: 'vertical',  // 竖排帧
    width: 32,
    frameHeight: 32,
    scale: 8,
    duration: 900,
    blend: 'screen'
  },
  firePlume: {
    src: 'fire_plume.png',
    frames: 6,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 700,
    blend: 'screen'
  },
  explosion: {
    src: 'explosion.png',
    frames: 6,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  explosion2: {
    src: 'explosion_2.png',
    frames: 8,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 700,
    blend: 'screen'
  },
  blueFlames: {
    src: 'blue_flames.png',
    frames: 8,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 800,
    blend: 'screen'
  },

  // 水系/冰系
  bubble: {
    src: 'bubble.png',
    frames: 6,
    layout: 'vertical',
    width: 8,
    frameHeight: 8,
    scale: 10,
    duration: 700,
    blend: 'normal'
  },
  bubbleBurst: {
    src: 'bubble_burst.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'normal'
  },
  blueBurst: {
    src: 'blue_burst.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'screen'
  },
  blueShards: {
    src: 'blue_shards.png',
    frames: 8,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 800,
    blend: 'normal'
  },

  // 电系
  electricity: {
    src: 'electricity.png',
    frames: 4,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  electricOrbs: {
    src: 'electric_orbs.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },

  // 草系
  flower0: {
    src: 'flower_0.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 700,
    blend: 'normal'
  },
  greenSpike: {
    src: 'green_spike.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'normal'
  },

  // 物理斩击
  cut: {
    src: 'cut.png',
    frames: 4,
    layout: 'vertical',
    width: 24,
    frameHeight: 24,
    scale: 10,
    duration: 500,
    blend: 'screen'
  },
  clawSlash: {
    src: 'claw_slash.png',
    frames: 6,
    layout: 'vertical',
    width: 24,
    frameHeight: 24,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  clawSlash2: {
    src: 'claw_slash_2.png',
    frames: 6,
    layout: 'vertical',
    width: 24,
    frameHeight: 24,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  furySwipes: {
    src: 'fury_swipes.png',
    frames: 8,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 8,
    duration: 700,
    blend: 'screen'
  },
  fangAttack: {
    src: 'fang_attack.png',
    frames: 5,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 8,
    duration: 500,
    blend: 'normal'
  },

  // 冲击
  circleImpact: {
    src: 'circle_impact.png',
    frames: 1,
    layout: 'single',
    width: 8,
    frameHeight: 8,
    scale: 10,
    duration: 400,
    blend: 'screen'
  },
  crossImpact: {
    src: 'cross_impact.png',
    frames: 3,
    layout: 'vertical',
    width: 24,
    frameHeight: 24,
    scale: 10,
    duration: 500,
    blend: 'screen'
  },

  // 光环/护盾
  greenLightWall: {
    src: 'green_light_wall.png',
    frames: 4,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 800,
    blend: 'screen'
  },
  goldRing: {
    src: 'gold_ring.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 700,
    blend: 'screen'
  },
  circleOfLight: {
    src: 'circle_of_light.png',
    frames: 5,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 700,
    blend: 'screen'
  },
  focusEnergy: {
    src: 'focus_energy.png',
    frames: 4,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 700,
    blend: 'screen'
  },

  // 状态/辅助
  amnesia: {
    src: 'amnesia.png',
    frames: 8,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 900,
    blend: 'normal'
  },
  ghostlySpirit: {
    src: 'ghostly_spirit.png',
    frames: 6,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 800,
    blend: 'normal'
  },
  blackSmoke: {
    src: 'black_smoke.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 700,
    blend: 'normal'
  },
  graySmoke: {
    src: 'gray_smoke.png',
    frames: 8,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 8,
    duration: 800,
    blend: 'normal'
  },
  clamp: {
    src: 'clamp.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'normal'
  },
  breath: {
    src: 'breath.png',
    frames: 5,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'normal'
  },
  glass: {
    src: 'glass.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'screen'
  },
  goldStars: {
    src: 'gold_stars.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  blueStar: {
    src: 'blue_star.png',
    frames: 6,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 8,
    duration: 700,
    blend: 'screen'
  },
  orb: {
    src: 'gray_orb.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  eclipsingOrb: {
    src: 'eclipsing_orb.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },

  // 飞行/空气
  airWave: {
    src: 'air_wave.png',
    frames: 4,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  airSlash: {
    src: 'air_slash.png',
    frames: 5,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 10,
    duration: 600,
    blend: 'screen'
  },
  bird: {
    src: 'bird.png',
    frames: 4,
    layout: 'vertical',
    width: 32,
    frameHeight: 32,
    scale: 8,
    duration: 600,
    blend: 'normal'
  },

  // 地面/岩石
  dirtMound: {
    src: 'dirt_mound.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'normal'
  },
  flyingDirt: {
    src: 'flying_dirt.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 600,
    blend: 'normal'
  },
  flatRock: {
    src: 'flat_rock.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'normal'
  },

  // 手指/指示
  finger: {
    src: 'finger.png',
    frames: 4,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 500,
    blend: 'normal'
  },
  finger2: {
    src: 'finger_2.png',
    frames: 8,
    layout: 'vertical',
    width: 16,
    frameHeight: 16,
    scale: 10,
    duration: 700,
    blend: 'normal'
  }
};

// 24个技能 → 原版精灵图映射
const MOVE_TO_EFFECT = {
  // 妙蛙种子
  RazorLeaf: { effect: 'airSlash', type: 'burst-on-target' },
  Growth: { effect: 'goldRing', type: 'aura-self' },
  SleepPowder: { effect: 'graySmoke', type: 'burst-on-target' },
  SolarBeam: { effect: 'circleOfLight', type: 'beam-from-attacker' },

  // 六尾
  Flamethrower: { effect: 'fire', type: 'beam-from-attacker' },
  Disable: { effect: 'finger', type: 'aura-self' },
  FireBlast: { effect: 'explosion2', type: 'burst-on-target' },
  Grudge: { effect: 'ghostlySpirit', type: 'aura-self' },

  // 小磁怪
  Screech: { effect: 'breath', type: 'aura-self' },
  ZapCannon: { effect: 'electricOrbs', type: 'projectile' },
  LockOn: { effect: 'orb', type: 'aura-self' },
  TriAttack: { effect: 'eclipsingOrb', type: 'projectile' },

  // 杰尼龟
  SkullBash: { effect: 'crossImpact', type: 'physical-hit' },
  Protect: { effect: 'greenLightWall', type: 'shield-self' },
  RainDance: { effect: 'blueShards', type: 'weather-fullscreen' },
  HydroPump: { effect: 'bubbleBurst', type: 'beam-from-attacker' },

  // 小海狮
  IceBeam: { effect: 'blueShards', type: 'beam-from-attacker' },
  Safeguard: { effect: 'goldStars', type: 'shield-self' },
  Blizzard: { effect: 'blueShards', type: 'burst-on-target' },
  SheerCold: { effect: 'blueBurst', type: 'burst-on-target' },

  // 尼多兰
  FurySwipes: { effect: 'furySwipes', type: 'physical-hit' },
  Crunch: { effect: 'fangAttack', type: 'physical-hit' },
  HelpingHand: { effect: 'focusEnergy', type: 'aura-self' },
  PoisonFang: { effect: 'fangAttack', type: 'physical-hit', tint: '#e040fb' },

  // 比比鸟
  Agility: { effect: 'airWave', type: 'aura-self' },
  WingAttack: { effect: 'bird', type: 'physical-hit' },
  MirrorMove: { effect: 'glass', type: 'aura-self' },
  SkyAttack: { effect: 'airSlash', type: 'physical-hit' },

  // 大舌贝
  Clamp: { effect: 'clamp', type: 'physical-hit' },
  DoubleEdge: { effect: 'circleImpact', type: 'physical-hit' },
  Spikes: { effect: 'flatRock', type: 'ground-spread' }
};

const EffectPlayer = {
  play(moveId, side, target, ui) {
    const mapping = MOVE_TO_EFFECT[moveId];
    if (!mapping) {
      // 没有映射时直接CSS回退, 不回调ui.playMoveAnimation避免递归
      this.playFallbackEffect(ui, side, target, this.getTypeFromMove(moveId));
      return;
    }

    const config = SPRITE_EFFECTS[mapping.effect];
    if (!config) {
      this.playFallbackEffect(ui, side, target, this.getTypeFromMove(moveId));
      return;
    }

    const attackerEl = side === 'P1' ? ui.p1Sprite : ui.p2Sprite;
    const targetEl = target === 'P1' ? ui.p1Sprite : ui.p2Sprite;

    switch (mapping.type) {
      case 'physical-hit':
        this.playPhysicalHit(config, attackerEl, targetEl, mapping.tint);
        break;
      case 'beam-from-attacker':
        this.playBeam(config, attackerEl, targetEl, side);
        break;
      case 'projectile':
        this.playProjectile(config, attackerEl, targetEl, side);
        break;
      case 'burst-on-target':
        this.playBurstOnTarget(config, targetEl, mapping.tint);
        break;
      case 'aura-self':
        this.playAura(config, attackerEl, mapping.tint);
        break;
      case 'shield-self':
        this.playShield(config, attackerEl);
        break;
      case 'weather-fullscreen':
        this.playWeather(config, ui);
        break;
      case 'ground-spread':
        this.playGroundSpread(config, targetEl);
        break;
      default:
        this.playBurstOnTarget(config, targetEl, mapping.tint);
    }
  },

  getTypeFromMove(moveId) {
    const move = window.Moves[moveId];
    return move ? move.type : 'Normal';
  },

  playFallbackEffect(ui, side, target, moveType) {
    const targetEl = target === 'P1' ? ui.p1Sprite : ui.p2Sprite;
    const attackerEl = side === 'P1' ? ui.p1Sprite : ui.p2Sprite;
    attackerEl.classList.add('attack-lunge');
    setTimeout(() => attackerEl.classList.remove('attack-lunge'), 400);
    const effect = document.createElement('div');
    effect.className = `move-effect effect-${(moveType || 'normal').toLowerCase()}`;
    targetEl.appendChild(effect);
    setTimeout(() => effect.remove(), 700);
  },

  // 创建原版精灵图动画元素
  createSpriteElement(config, options = {}) {
    const el = document.createElement('div');
    el.className = 'fx-sprite';
    const w = config.width * config.scale;
    const h = config.frameHeight * config.scale;
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.backgroundImage = `url(${EFFECTS_BASE}${config.src})`;
    el.style.backgroundSize = `${w}px ${config.frames * h}px`;
    el.style.backgroundRepeat = 'no-repeat';
    el.style.backgroundPosition = '0 0';
    el.style.imageRendering = 'pixelated';
    if (config.blend) {
      el.style.mixBlendMode = config.blend;
    }
    if (options.tint) {
      el.style.filter = `drop-shadow(0 0 4px ${options.tint}) hue-rotate(${options.tintHue || 0}deg)`;
    }
    if (options.rotation) {
      el.style.transform = `translate(-50%, -50%) rotate(${options.rotation}deg)`;
    } else {
      el.style.transform = 'translate(-50%, -50%)';
    }
    return el;
  },

  // 物理打击: 前冲+目标处播放
  playPhysicalHit(config, attacker, target, tint) {
    attacker.classList.add('attack-lunge');
    setTimeout(() => attacker.classList.remove('attack-lunge'), 400);

    const el = this.createSpriteElement(config, { tint });
    target.appendChild(el);
    this.animateFrames(el, config);
    setTimeout(() => el.remove(), config.duration + 100);
  },

  // 射线: 从攻击方射向目标
  playBeam(config, attacker, target, side) {
    const beam = document.createElement('div');
    beam.className = `fx-sprite-beam fx-sprite-beam-${side.toLowerCase()}`;
    const w = config.width * config.scale;
    const h = config.frameHeight * config.scale;
    beam.style.width = w + 'px';
    beam.style.height = h + 'px';
    beam.style.backgroundImage = `url(${EFFECTS_BASE}${config.src})`;
    beam.style.backgroundSize = `${w}px ${config.frames * h}px`;
    beam.style.backgroundRepeat = 'no-repeat';
    beam.style.imageRendering = 'pixelated';
    if (config.blend) beam.style.mixBlendMode = config.blend;

    document.getElementById('battle-field').appendChild(beam);
    this.animateFrames(beam, config);
    setTimeout(() => beam.remove(), config.duration + 100);
  },

  // 弹射物: 从攻击方飞向目标
  playProjectile(config, attacker, target, side) {
    const proj = document.createElement('div');
    proj.className = `fx-sprite-projectile fx-sprite-projectile-${side.toLowerCase()}`;
    const w = config.width * config.scale;
    const h = config.frameHeight * config.scale;
    proj.style.width = w + 'px';
    proj.style.height = h + 'px';
    proj.style.backgroundImage = `url(${EFFECTS_BASE}${config.src})`;
    proj.style.backgroundSize = `${w}px ${config.frames * h}px`;
    proj.style.backgroundRepeat = 'no-repeat';
    proj.style.imageRendering = 'pixelated';
    if (config.blend) proj.style.mixBlendMode = config.blend;

    document.getElementById('battle-field').appendChild(proj);
    this.animateFrames(proj, config);
    setTimeout(() => proj.remove(), config.duration + 100);
  },

  // 目标处爆发
  playBurstOnTarget(config, target, tint) {
    const el = this.createSpriteElement(config, { tint });
    target.appendChild(el);
    this.animateFrames(el, config);
    setTimeout(() => el.remove(), config.duration + 100);
  },

  // 自身光环
  playAura(config, target, tint) {
    const el = this.createSpriteElement(config, { tint });
    target.appendChild(el);
    this.animateFrames(el, config);
    setTimeout(() => el.remove(), config.duration + 100);
  },

  // 护盾
  playShield(config, target) {
    const el = this.createSpriteElement(config);
    el.classList.add('fx-sprite-shield');
    target.appendChild(el);
    this.animateFrames(el, config);
    setTimeout(() => el.remove(), config.duration + 100);
  },

  // 天气全屏
  playWeather(config, ui) {
    const field = document.getElementById('battle-field');
    const layer = document.createElement('div');
    layer.className = 'fx-sprite-weather-layer';

    const count = 30;
    for (let i = 0; i < count; i++) {
      const el = this.createSpriteElement(config);
      el.style.position = 'absolute';
      el.style.left = (Math.random() * 100) + '%';
      el.style.top = (Math.random() * 100) + '%';
      el.style.animationDelay = (Math.random() * 0.5) + 's';
      layer.appendChild(el);
      this.animateFrames(el, config);
    }

    field.appendChild(layer);
    setTimeout(() => layer.remove(), config.duration + 200);
  },

  // 地面扩散(撒菱)
  playGroundSpread(config, target) {
    const count = 8;
    for (let i = 0; i < count; i++) {
      const el = this.createSpriteElement(config);
      el.style.top = '90%';
      el.style.left = (30 + (i / count) * 40) + '%';
      target.appendChild(el);
      this.animateFrames(el, config);
      setTimeout(() => el.remove(), config.duration + 100);
    }
  },

  // 帧动画核心
  animateFrames(el, config) {
    if (config.frames <= 1) return;
    const interval = config.duration / config.frames;
    let frame = 0;
    const h = config.frameHeight * config.scale;
    el.dataset.frameTimer = setInterval(() => {
      frame = (frame + 1) % config.frames;
      el.style.backgroundPosition = `0 -${frame * h}px`;
      if (frame === config.frames - 1) {
        clearInterval(el.dataset.frameTimer);
      }
    }, interval);
  }
};

window.SpriteEffects = SPRITE_EFFECTS;
window.MoveToEffect = MOVE_TO_EFFECT;
window.EffectPlayer = EffectPlayer;
