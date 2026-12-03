/**
 * 程序生成宝可梦风格战斗背景图
 * 生成多种地形：草地、洞穴、沙漠、森林、水域、雪地、火山、夜间草地
 * 使用 Canvas 绘制，导出为 PNG data URL 或文件
 */

const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

const outDir = path.join(__dirname, '..', 'assets', 'bg');
const WIDTH = 1280;
const HEIGHT = 720;

function generateBackground(terrain, farNear) {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');
  
  const generators = {
    grassland: drawGrassland,
    cave: drawCave,
    desert: drawDesert,
    forest: drawForest,
    water: drawWater,
    snow: drawSnow,
    volcano: drawVolcano,
    night: drawNight,
    indoor: drawIndoor,
    gym: drawGym,
  };
  
  const gen = generators[terrain] || generators.grassland;
  gen(ctx, farNear === 'near');
  
  return canvas.toBuffer('image/png');
}

// === 草地战斗背景 ===
function drawGrassland(ctx, isNear) {
  // 天空渐变
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT * 0.6);
  sky.addColorStop(0, '#5ec8f0');
  sky.addColorStop(0.5, '#87ceeb');
  sky.addColorStop(1, '#b0e0e6');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT * 0.6);

  // 远山
  if (!isNear) {
    ctx.fillStyle = '#6db878';
    drawHills(ctx, HEIGHT * 0.45, 80, 4);
    ctx.fillStyle = '#5aa86a';
    drawHills(ctx, HEIGHT * 0.5, 60, 3);
  }

  // 地面渐变
  const ground = ctx.createLinearGradient(0, HEIGHT * 0.55, 0, HEIGHT);
  ground.addColorStop(0, '#7ec850');
  ground.addColorStop(0.5, '#6bb840');
  ground.addColorStop(1, '#4a9028');
  ctx.fillStyle = ground;
  ctx.fillRect(0, HEIGHT * 0.55, WIDTH, HEIGHT * 0.45);

  // 草地纹理
  for (let i = 0; i < 800; i++) {
    const x = Math.random() * WIDTH;
    const y = HEIGHT * 0.55 + Math.random() * HEIGHT * 0.45;
    const h = isNear ? 3 + Math.random() * 8 : 2 + Math.random() * 4;
    ctx.fillStyle = `rgba(${60 + Math.random()*40}, ${140 + Math.random()*40}, ${40 + Math.random()*30}, 0.6)`;
    ctx.fillRect(x, y - h, 2, h);
  }

  // 战斗平台（椭圆）
  drawBattlePlatform(ctx, '#5a9028', '#3a7018');
}

// === 洞穴战斗背景 ===
function drawCave(ctx, isNear) {
  // 深色背景
  const bg = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  bg.addColorStop(0, '#2a2a3a');
  bg.addColorStop(0.5, '#3a3548');
  bg.addColorStop(1, '#252030');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 洞穴墙壁纹理
  for (let i = 0; i < 200; i++) {
    const x = Math.random() * WIDTH;
    const y = Math.random() * HEIGHT;
    const r = isNear ? 15 + Math.random() * 30 : 8 + Math.random() * 15;
    ctx.fillStyle = `rgba(${50 + Math.random()*30}, ${45 + Math.random()*25}, ${60 + Math.random()*30}, 0.4)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 钟乳石（远景）
  if (!isNear) {
    for (let i = 0; i < 12; i++) {
      const x = (WIDTH / 12) * i + Math.random() * 40;
      const h = 30 + Math.random() * 80;
      ctx.fillStyle = '#3a3548';
      ctx.beginPath();
      ctx.moveTo(x - 15, 0);
      ctx.lineTo(x + 15, 0);
      ctx.lineTo(x, h);
      ctx.fill();
    }
  }

  // 地面
  ctx.fillStyle = '#302838';
  ctx.fillRect(0, HEIGHT * 0.65, WIDTH, HEIGHT * 0.35);

  // 地面纹理
  for (let i = 0; i < 300; i++) {
    const x = Math.random() * WIDTH;
    const y = HEIGHT * 0.65 + Math.random() * HEIGHT * 0.35;
    ctx.fillStyle = `rgba(${40 + Math.random()*30}, ${35 + Math.random()*25}, ${50 + Math.random()*30}, 0.5)`;
    ctx.fillRect(x, y, 3 + Math.random() * 5, 2);
  }

  drawBattlePlatform(ctx, '#352838', '#251828');
}

// === 沙漠战斗背景 ===
function drawDesert(ctx, isNear) {
  // 天空
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT * 0.5);
  sky.addColorStop(0, '#f4a460');
  sky.addColorStop(0.5, '#ffd78a');
  sky.addColorStop(1, '#ffe4b5');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT * 0.5);

  // 太阳
  ctx.fillStyle = 'rgba(255, 200, 80, 0.8)';
  ctx.beginPath();
  ctx.arc(WIDTH * 0.7, HEIGHT * 0.2, 50, 0, Math.PI * 2);
  ctx.fill();

  // 沙丘
  if (!isNear) {
    ctx.fillStyle = '#e8c878';
    drawHills(ctx, HEIGHT * 0.4, 100, 3);
    ctx.fillStyle = '#d4b066';
    drawHills(ctx, HEIGHT * 0.5, 60, 2);
  }

  // 沙地
  const sand = ctx.createLinearGradient(0, HEIGHT * 0.5, 0, HEIGHT);
  sand.addColorStop(0, '#e8c878');
  sand.addColorStop(0.5, '#d4a850');
  sand.addColorStop(1, '#b89040');
  ctx.fillStyle = sand;
  ctx.fillRect(0, HEIGHT * 0.5, WIDTH, HEIGHT * 0.5);

  // 沙粒纹理
  for (let i = 0; i < 1500; i++) {
    const x = Math.random() * WIDTH;
    const y = HEIGHT * 0.5 + Math.random() * HEIGHT * 0.5;
    ctx.fillStyle = `rgba(${200 + Math.random()*40}, ${160 + Math.random()*40}, ${80 + Math.random()*40}, 0.3)`;
    ctx.fillRect(x, y, 2, 2);
  }

  // 仙人掌
  if (!isNear) {
    drawCactus(ctx, WIDTH * 0.15, HEIGHT * 0.55);
    drawCactus(ctx, WIDTH * 0.85, HEIGHT * 0.58);
  }

  drawBattlePlatform(ctx, '#d4a850', '#a87830');
}

// === 森林战斗背景 ===
function drawForest(ctx, isNear) {
  // 天空
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT * 0.4);
  sky.addColorStop(0, '#4a8030');
  sky.addColorStop(1, '#6a9040');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT * 0.4);

  // 树干
  if (!isNear) {
    for (let i = 0; i < 6; i++) {
      const x = (WIDTH / 6) * i + Math.random() * 60 - 30;
      const w = 20 + Math.random() * 30;
      ctx.fillStyle = '#4a3520';
      ctx.fillRect(x - w/2, 0, w, HEIGHT * 0.5);
      // 树纹
      ctx.fillStyle = 'rgba(60, 40, 25, 0.5)';
      for (let j = 0; j < 5; j++) {
        ctx.fillRect(x - w/2 + Math.random()*w, 0, 2, HEIGHT * 0.5);
      }
    }
  }

  // 树叶覆盖
  ctx.fillStyle = '#3a6020';
  ctx.fillRect(0, 0, WIDTH, HEIGHT * 0.15);
  
  // 树叶纹理
  for (let i = 0; i < 100; i++) {
    const x = Math.random() * WIDTH;
    const y = Math.random() * HEIGHT * 0.2;
    ctx.fillStyle = `rgba(${50 + Math.random()*40}, ${100 + Math.random()*40}, ${30 + Math.random()*30}, 0.5)`;
    ctx.beginPath();
    ctx.arc(x, y, 15 + Math.random() * 20, 0, Math.PI * 2);
    ctx.fill();
  }

  // 地面
  const ground = ctx.createLinearGradient(0, HEIGHT * 0.4, 0, HEIGHT);
  ground.addColorStop(0, '#3a5020');
  ground.addColorStop(0.5, '#2a4018');
  ground.addColorStop(1, '#1a2810');
  ctx.fillStyle = ground;
  ctx.fillRect(0, HEIGHT * 0.4, WIDTH, HEIGHT * 0.6);

  // 落叶/草
  for (let i = 0; i < 500; i++) {
    const x = Math.random() * WIDTH;
    const y = HEIGHT * 0.4 + Math.random() * HEIGHT * 0.6;
    ctx.fillStyle = `rgba(${40 + Math.random()*60}, ${80 + Math.random()*40}, ${20 + Math.random()*30}, 0.4)`;
    ctx.fillRect(x, y, 3, 1);
  }

  // 光斑
  if (!isNear) {
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * WIDTH;
      const y = Math.random() * HEIGHT * 0.6;
      const r = 20 + Math.random() * 40;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, 'rgba(255, 240, 180, 0.3)');
      grad.addColorStop(1, 'rgba(255, 240, 180, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawBattlePlatform(ctx, '#2a4018', '#1a2810');
}

// === 水域战斗背景 ===
function drawWater(ctx, isNear) {
  // 天空
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT * 0.5);
  sky.addColorStop(0, '#4a90d0');
  sky.addColorStop(1, '#7ab8e0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT * 0.5);

  // 云
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  for (let i = 0; i < 8; i++) {
    const x = Math.random() * WIDTH;
    const y = Math.random() * HEIGHT * 0.3;
    drawCloud(ctx, x, y, 30 + Math.random() * 40);
  }

  // 远处岛屿
  if (!isNear) {
    ctx.fillStyle = '#5a8a3a';
    drawHills(ctx, HEIGHT * 0.45, 40, 2);
  }

  // 水面
  const water = ctx.createLinearGradient(0, HEIGHT * 0.5, 0, HEIGHT);
  water.addColorStop(0, '#4a90c0');
  water.addColorStop(0.5, '#3a70a0');
  water.addColorStop(1, '#2a5080');
  ctx.fillStyle = water;
  ctx.fillRect(0, HEIGHT * 0.5, WIDTH, HEIGHT * 0.5);

  // 水波纹
  for (let i = 0; i < 100; i++) {
    const x = Math.random() * WIDTH;
    const y = HEIGHT * 0.5 + Math.random() * HEIGHT * 0.5;
    const w = 20 + Math.random() * 60;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 + Math.random() * 0.2})`;
    ctx.lineWidth = 1 + Math.random();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w/2, y - 3, x + w, y);
    ctx.stroke();
  }

  drawBattlePlatform(ctx, '#3a70a0', '#2a5080');
}

// === 雪地战斗背景 ===
function drawSnow(ctx, isNear) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT * 0.5);
  sky.addColorStop(0, '#b0c4d8');
  sky.addColorStop(1, '#d0e0ec');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT * 0.5);

  // 远山
  if (!isNear) {
    ctx.fillStyle = '#a0b8c8';
    drawHills(ctx, HEIGHT * 0.4, 100, 3);
    // 雪盖
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    drawHills(ctx, HEIGHT * 0.38, 90, 3);
  }

  // 雪地
  const snow = ctx.createLinearGradient(0, HEIGHT * 0.5, 0, HEIGHT);
  snow.addColorStop(0, '#f0f4f8');
  snow.addColorStop(0.5, '#e0e8ec');
  snow.addColorStop(1, '#c8d4dc');
  ctx.fillStyle = snow;
  ctx.fillRect(0, HEIGHT * 0.5, WIDTH, HEIGHT * 0.5);

  // 雪花
  for (let i = 0; i < 300; i++) {
    const x = Math.random() * WIDTH;
    const y = Math.random() * HEIGHT;
    const r = 1 + Math.random() * 3;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.3 + Math.random() * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 松树
  if (!isNear) {
    drawPineTree(ctx, WIDTH * 0.1, HEIGHT * 0.55);
    drawPineTree(ctx, WIDTH * 0.9, HEIGHT * 0.52);
  }

  drawBattlePlatform(ctx, '#e0e8ec', '#b0c4d8');
}

// === 火山战斗背景 ===
function drawVolcano(ctx, isNear) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#4a1a08');
  sky.addColorStop(0.4, '#8a2a10');
  sky.addColorStop(0.6, '#c84020');
  sky.addColorStop(1, '#3a1808');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 火山口远景
  if (!isNear) {
    ctx.fillStyle = '#2a1008';
    ctx.beginPath();
    ctx.moveTo(0, HEIGHT * 0.4);
    ctx.lineTo(WIDTH * 0.3, HEIGHT * 0.15);
    ctx.lineTo(WIDTH * 0.5, HEIGHT * 0.25);
    ctx.lineTo(WIDTH * 0.7, HEIGHT * 0.12);
    ctx.lineTo(WIDTH, HEIGHT * 0.35);
    ctx.lineTo(WIDTH, HEIGHT * 0.5);
    ctx.lineTo(0, HEIGHT * 0.5);
    ctx.fill();

    // 岩浆发光
    ctx.fillStyle = 'rgba(255, 80, 0, 0.6)';
    ctx.beginPath();
    ctx.moveTo(WIDTH * 0.28, HEIGHT * 0.16);
    ctx.lineTo(WIDTH * 0.32, HEIGHT * 0.14);
    ctx.lineTo(WIDTH * 0.35, HEIGHT * 0.2);
    ctx.lineTo(WIDTH * 0.26, HEIGHT * 0.22);
    ctx.fill();
  }

  // 地面（岩石）
  ctx.fillStyle = '#3a1810';
  ctx.fillRect(0, HEIGHT * 0.6, WIDTH, HEIGHT * 0.4);

  // 岩石纹理
  for (let i = 0; i < 300; i++) {
    const x = Math.random() * WIDTH;
    const y = HEIGHT * 0.6 + Math.random() * HEIGHT * 0.4;
    const r = 5 + Math.random() * 20;
    ctx.fillStyle = `rgba(${60 + Math.random()*40}, ${20 + Math.random()*20}, ${10 + Math.random()*15}, 0.5)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 火花
  for (let i = 0; i < 50; i++) {
    const x = Math.random() * WIDTH;
    const y = Math.random() * HEIGHT * 0.5;
    ctx.fillStyle = `rgba(255, ${100 + Math.random()*100}, 0, ${0.3 + Math.random() * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y, 1 + Math.random() * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawBattlePlatform(ctx, '#3a1810', '#2a0808');
}

// === 夜间战斗背景 ===
function drawNight(ctx, isNear) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, '#0a0a2a');
  sky.addColorStop(0.5, '#1a1a3a');
  sky.addColorStop(1, '#0a0820');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 星星
  for (let i = 0; i < 200; i++) {
    const x = Math.random() * WIDTH;
    const y = Math.random() * HEIGHT * 0.6;
    const r = Math.random() * 1.5;
    ctx.fillStyle = `rgba(255, 255, ${200 + Math.random()*55}, ${0.3 + Math.random() * 0.7})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 月亮
  ctx.fillStyle = 'rgba(240, 240, 200, 0.9)';
  ctx.beginPath();
  ctx.arc(WIDTH * 0.75, HEIGHT * 0.18, 35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(200, 200, 160, 0.3)';
  ctx.beginPath();
  ctx.arc(WIDTH * 0.75 - 8, HEIGHT * 0.18 - 5, 30, 0, Math.PI * 2);
  ctx.fill();

  // 远处树林轮廓
  if (!isNear) {
    ctx.fillStyle = '#0a1018';
    for (let i = 0; i < 15; i++) {
      const x = (WIDTH / 15) * i;
      const h = 40 + Math.random() * 60;
      ctx.beginPath();
      ctx.moveTo(x, HEIGHT * 0.55);
      ctx.lineTo(x + 25, HEIGHT * 0.55 - h);
      ctx.lineTo(x + 50, HEIGHT * 0.55);
      ctx.fill();
    }
  }

  // 地面
  const ground = ctx.createLinearGradient(0, HEIGHT * 0.55, 0, HEIGHT);
  ground.addColorStop(0, '#1a2028');
  ground.addColorStop(1, '#0a1018');
  ctx.fillStyle = ground;
  ctx.fillRect(0, HEIGHT * 0.55, WIDTH, HEIGHT * 0.45);

  // 萤火虫
  for (let i = 0; i < 20; i++) {
    const x = Math.random() * WIDTH;
    const y = HEIGHT * 0.4 + Math.random() * HEIGHT * 0.4;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, 8);
    grad.addColorStop(0, 'rgba(180, 255, 100, 0.8)');
    grad.addColorStop(1, 'rgba(180, 255, 100, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  drawBattlePlatform(ctx, '#1a2028', '#080a10');
}

// === 室内战斗背景（道馆/竞技场） ===
function drawIndoor(ctx, isNear) {
  // 室内墙壁
  const wall = ctx.createLinearGradient(0, 0, 0, HEIGHT * 0.6);
  wall.addColorStop(0, '#c8a060');
  wall.addColorStop(1, '#a88040');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, WIDTH, HEIGHT * 0.6);

  // 地板
  const floor = ctx.createLinearGradient(0, HEIGHT * 0.6, 0, HEIGHT);
  floor.addColorStop(0, '#8a6030');
  floor.addColorStop(1, '#6a4020');
  ctx.fillStyle = floor;
  ctx.fillRect(0, HEIGHT * 0.6, WIDTH, HEIGHT * 0.4);

  // 地砖
  ctx.strokeStyle = 'rgba(60, 40, 20, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const x = (WIDTH / 10) * i;
    ctx.beginPath();
    ctx.moveTo(x, HEIGHT * 0.6);
    ctx.lineTo(x + (x - WIDTH/2) * 0.3, HEIGHT);
    ctx.stroke();
  }
  for (let i = 1; i <= 5; i++) {
    const y = HEIGHT * 0.6 + (HEIGHT * 0.4 / 5) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }

  // 墙上装饰（道馆徽章圆）
  if (!isNear) {
    for (let i = 0; i < 5; i++) {
      const x = WIDTH * (0.15 + i * 0.175);
      const y = HEIGHT * 0.2;
      ctx.fillStyle = '#d4a850';
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a6030';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  drawBattlePlatform(ctx, '#8a6030', '#5a3010');
}

// === 道馆战斗背景 ===
function drawGym(ctx, isNear) {
  // 类似室内但有更战斗氛围
  const bg = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  bg.addColorStop(0, '#3a2a4a');
  bg.addColorStop(0.5, '#2a1a3a');
  bg.addColorStop(1, '#1a0a2a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 竞技场光圈
  const lightGrad = ctx.createRadialGradient(WIDTH/2, HEIGHT*0.6, 0, WIDTH/2, HEIGHT*0.6, WIDTH*0.4);
  lightGrad.addColorStop(0, 'rgba(100, 80, 160, 0.3)');
  lightGrad.addColorStop(1, 'rgba(100, 80, 160, 0)');
  ctx.fillStyle = lightGrad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 地面
  ctx.fillStyle = '#1a1028';
  ctx.fillRect(0, HEIGHT * 0.6, WIDTH, HEIGHT * 0.4);

  // 地砖图案
  ctx.strokeStyle = 'rgba(80, 60, 120, 0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 12; i++) {
    const x = (WIDTH / 12) * i;
    ctx.beginPath();
    ctx.moveTo(x, HEIGHT * 0.6);
    ctx.lineTo(x + (x - WIDTH/2) * 0.2, HEIGHT);
    ctx.stroke();
  }

  // 柱子
  if (!isNear) {
    ctx.fillStyle = '#2a1a3a';
    ctx.fillRect(WIDTH * 0.05, 0, 40, HEIGHT * 0.6);
    ctx.fillRect(WIDTH * 0.92, 0, 40, HEIGHT * 0.6);
    // 柱子高光
    ctx.fillStyle = 'rgba(100, 80, 140, 0.3)';
    ctx.fillRect(WIDTH * 0.05, 0, 10, HEIGHT * 0.6);
    ctx.fillRect(WIDTH * 0.92, 0, 10, HEIGHT * 0.6);
  }

  drawBattlePlatform(ctx, '#2a1a3a', '#180a28');
}

// === 辅助函数 ===
function drawHills(ctx, baseY, height, count) {
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  for (let i = 0; i <= count; i++) {
    const x = (WIDTH / count) * i;
    const y = baseY - height + Math.sin(i * 2) * height * 0.3;
    ctx.quadraticCurveTo(
      x - WIDTH / count / 2, baseY - height * 0.5,
      x, y
    );
  }
  ctx.lineTo(WIDTH, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.fill();
}

function drawCloud(ctx, x, y, size) {
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.arc(x + size * 0.8, y, size * 0.7, 0, Math.PI * 2);
  ctx.arc(x - size * 0.7, y + 5, size * 0.6, 0, Math.PI * 2);
  ctx.arc(x + size * 0.3, y - size * 0.3, size * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawCactus(ctx, x, y) {
  ctx.fillStyle = '#3a8030';
  ctx.fillRect(x - 8, y - 80, 16, 80);
  ctx.beginPath();
  ctx.arc(x, y - 80, 8, 0, Math.PI * 2);
  ctx.fill();
  // 手臂
  ctx.fillRect(x - 20, y - 50, 12, 6);
  ctx.fillRect(x - 20, y - 50, 6, 20);
  ctx.fillRect(x + 8, y - 60, 12, 6);
  ctx.fillRect(x + 14, y - 60, 6, 25);
}

function drawPineTree(ctx, x, y) {
  ctx.fillStyle = '#2a4020';
  ctx.beginPath();
  ctx.moveTo(x, y - 100);
  ctx.lineTo(x - 30, y);
  ctx.lineTo(x + 30, y);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y - 80);
  ctx.lineTo(x - 25, y - 20);
  ctx.lineTo(x + 25, y - 20);
  ctx.fill();
  // 雪盖
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.beginPath();
  ctx.moveTo(x, y - 100);
  ctx.lineTo(x - 10, y - 85);
  ctx.lineTo(x + 10, y - 85);
  ctx.fill();
}

function drawBattlePlatform(ctx, topColor, bottomColor) {
  // 战斗平台椭圆
  const cx = WIDTH / 2;
  const cy = HEIGHT * 0.78;
  
  // 外圈
  ctx.fillStyle = bottomColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 15, 300, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // 内圈
  ctx.fillStyle = topColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 280, 35, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // 高光
  const grad = ctx.createRadialGradient(cx, cy - 10, 0, cx, cy, 280);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 280, 35, 0, 0, Math.PI * 2);
  ctx.fill();
}

// === 主函数 ===
function main() {
  console.log('Generating Pokemon-style battle backgrounds...');
  
  const terrains = ['grassland', 'cave', 'desert', 'forest', 'water', 'snow', 'volcano', 'night', 'indoor', 'gym'];
  
  for (const terrain of terrains) {
    for (const dist of ['far', 'near']) {
      const buf = generateBackground(terrain, dist);
      const fname = `${terrain}_pano_${dist}.png`;
      fs.writeFileSync(path.join(outDir, fname), buf);
      console.log(`  OK: ${fname} (${Math.round(buf.length / 1024)}KB)`);
    }
  }
  
  console.log(`\nDone! Generated ${terrains.length * 2} background images.`);
}

main();
