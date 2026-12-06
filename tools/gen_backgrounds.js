// 纯Node.js生成像素风游戏背景图（无外部依赖，手写PNG编码）
const fs = require('fs');
const zlib = require('zlib');

const outDir = 'E:\\每日工作\\26年12月\\12月1日';
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, {recursive: true});

// === PNG编码器 ===
function createPNG(width, height, pixels) {
  // pixels: Uint8Array, RGBA, width*height*4
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  
  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;   // bit depth
  ihdr[9] = 6;   // color type (RGBA)
  ihdr[10] = 0;  // compression
  ihdr[11] = 0;  // filter
  ihdr[12] = 0;  // interlace
  
  // IDAT chunk - raw pixel data with filter bytes
  const rawData = Buffer.alloc(height * (1 + width * 4));
  let offset = 0;
  for (let y = 0; y < height; y++) {
    rawData[offset++] = 0; // filter: none
    for (let x = 0; x < width; x++) {
      const pi = (y * width + x) * 4;
      rawData[offset++] = pixels[pi];     // R
      rawData[offset++] = pixels[pi + 1]; // G
      rawData[offset++] = pixels[pi + 2]; // B
      rawData[offset++] = pixels[pi + 3]; // A
    }
  }
  const compressed = zlib.deflateSync(rawData);
  
  // Build chunks
  function makeChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    // CRC32
    const crcData = Buffer.concat([typeBuf, data]);
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < crcData.length; i++) {
      crc ^= crcData[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1));
      }
    }
    crcBuf.writeUInt32BE((crc ^ 0xFFFFFFFF) >>> 0, 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }
  
  const ihdrChunk = makeChunk('IHDR', ihdr);
  const idatChunk = makeChunk('IDAT', compressed);
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));
  
  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function setPixel(pixels, w, x, y, r, g, b, a) {
  if (a === undefined) a = 255;
  const i = (y * w + x) * 4;
  pixels[i] = r; pixels[i+1] = g; pixels[i+2] = b; pixels[i+3] = a;
}

// 简单PRNG（确定性随机数，确保每次生成相同）
let seed = 42;
function rand() {
  seed = (seed * 1103515245 + 12345) & 0x7FFFFFFF;
  return seed / 0x7FFFFFFF;
}

// === 1. 战斗背景：草地+天空（480x240）===
function genBattleGrassland() {
  const w = 480, h = 240;
  const px = new Uint8Array(w * h * 4);
  
  // 天空渐变
  for (let y = 0; y < 150; y++) {
    const t = y / 150;
    const r = Math.floor(88 + t * 60);
    const g = Math.floor(145 + t * 50);
    const b = Math.floor(200 + t * 30);
    for (let x = 0; x < w; x++) setPixel(px, w, x, y, r, g, b);
  }
  
  // 云朵（像素块）
  seed = 10;
  for (let c = 0; c < 5; c++) {
    const cx = Math.floor(rand() * w);
    const cy = 20 + Math.floor(rand() * 60);
    const cw = 30 + Math.floor(rand() * 40);
    for (let dx = 0; dx < cw; dx++) {
      for (let dy = 0; dy < 12; dy++) {
        const x = cx + dx, y = cy + dy;
        if (x >= 0 && x < w && y >= 0 && y < 140) {
          if (rand() > 0.3) setPixel(px, w, x, y, 240, 245, 250);
        }
      }
    }
  }
  
  // 远山（深色）
  for (let x = 0; x < w; x++) {
    const mh = 30 + Math.sin(x * 0.03) * 15 + Math.sin(x * 0.08) * 8;
    for (let y = Math.floor(150 - mh); y < 150; y++) {
      const shade = 0.5 + (y - (150 - mh)) / mh * 0.3;
      setPixel(px, w, x, y, Math.floor(90*shade), Math.floor(120*shade), Math.floor(140*shade));
    }
  }
  
  // 草地区域
  for (let y = 150; y < h; y++) {
    const t = (y - 150) / (h - 150);
    const r = Math.floor(40 + t * 20);
    const g = Math.floor(100 + t * 40);
    const b = Math.floor(50 + t * 15);
    for (let x = 0; x < w; x++) setPixel(px, w, x, y, r, g, b);
  }
  
  // 草地纹理（像素块）
  seed = 20;
  for (let i = 0; i < 400; i++) {
    const x = Math.floor(rand() * w / 4) * 4;
    const y = 150 + Math.floor(rand() * 90 / 4) * 4;
    const shade = rand();
    const r = Math.floor(30 + shade * 30);
    const g = Math.floor(100 + shade * 50);
    const b = Math.floor(40 + shade * 20);
    for (let dx = 0; dx < 4; dx++) {
      for (let dy = 0; dy < 4; dy++) {
        if (x+dx < w && y+dy < h) setPixel(px, w, x+dx, y+dy, r, g, b);
      }
    }
  }
  
  // 深色地面线（战斗分界）
  for (let x = 0; x < w; x++) {
    setPixel(px, w, x, 150, 30, 80, 40);
  }
  
  // 椭圆战斗平台（深色椭圆地面）
  for (let y = 160; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x - w/2) / (w/2 * 0.8);
      const dy = (y - 195) / 35;
      if (dx*dx + dy*dy < 1) {
        const t = (y - 160) / 80;
        setPixel(px, w, x, y, Math.floor(35 + t*10), Math.floor(85 + t*20), Math.floor(40 + t*10));
      }
    }
  }
  
  const png = createPNG(w, h, px);
  fs.writeFileSync(outDir + '\\battle-bg-grassland.png', png);
  console.log('OK: battle-bg-grassland.png', Math.round(png.length/1024) + 'KB');
}

// === 2. 小精灵选择背景：实验室室内（480x240）===
function genSelectLab() {
  const w = 480, h = 240;
  const px = new Uint8Array(w * h * 4);
  
  // 墙壁渐变
  for (let y = 0; y < 170; y++) {
    const t = y / 170;
    const r = Math.floor(170 - t * 20);
    const g = Math.floor(155 - t * 15);
    const b = Math.floor(130 - t * 10);
    for (let x = 0; x < w; x++) setPixel(px, w, x, y, r, g, b);
  }
  
  // 地板
  for (let y = 170; y < h; y++) {
    const t = (y - 170) / 70;
    const r = Math.floor(100 - t * 20);
    const g = Math.floor(80 - t * 15);
    const b = Math.floor(60 - t * 10);
    for (let x = 0; x < w; x++) setPixel(px, w, x, y, r, g, b);
  }
  
  // 地砖纹理
  for (let x = 0; x < w; x += 32) {
    for (let y = 170; y < h; y++) {
      setPixel(px, w, x, y, 70, 55, 40);
      setPixel(px, w, x+1, y, 70, 55, 40);
    }
  }
  for (let y = 170; y < h; y += 32) {
    for (let x = 0; x < w; x++) {
      setPixel(px, w, x, y, 70, 55, 40);
      setPixel(px, w, x, y+1, 70, 55, 40);
    }
  }
  
  // 左窗户
  const winX = 40, winY = 30, winW = 90, winH = 70;
  // 窗框
  for (let x = winX-4; x < winX+winW+4; x++) {
    for (let y = winY-4; y < winY+winH+4; y++) {
      if (x >= 0 && x < w && y >= 0 && y < h) setPixel(px, w, x, y, 200, 180, 150);
    }
  }
  // 窗玻璃（天空色）
  for (let x = winX; x < winX+winW; x++) {
    for (let y = winY; y < winY+winH; y++) {
      const t = (y - winY) / winH;
      setPixel(px, w, x, y, Math.floor(100+t*50), Math.floor(150+t*60), Math.floor(200+t*30));
    }
  }
  // 窗户十字框
  for (let x = winX; x < winX+winW; x++) {
    setPixel(px, w, x, winY+winH/2, 200, 180, 150);
    setPixel(px, w, x, winY+winH/2+1, 200, 180, 150);
  }
  for (let y = winY; y < winY+winH; y++) {
    setPixel(px, w, winX+winW/2, y, 200, 180, 150);
    setPixel(px, w, winX+winW/2+1, y, 200, 180, 150);
  }
  
  // 右窗户
  const win2X = 350;
  for (let x = win2X-4; x < win2X+winW+4; x++) {
    for (let y = winY-4; y < winY+winH+4; y++) {
      if (x >= 0 && x < w && y >= 0 && y < h) setPixel(px, w, x, y, 200, 180, 150);
    }
  }
  for (let x = win2X; x < win2X+winW; x++) {
    for (let y = winY; y < winY+winH; y++) {
      const t = (y - winY) / winH;
      setPixel(px, w, x, y, Math.floor(100+t*50), Math.floor(150+t*60), Math.floor(200+t*30));
    }
  }
  for (let x = win2X; x < win2X+winW; x++) {
    setPixel(px, w, x, winY+winH/2, 200, 180, 150);
    setPixel(px, w, x, winY+winH/2+1, 200, 180, 150);
  }
  for (let y = winY; y < winY+winH; y++) {
    setPixel(px, w, win2X+winW/2, y, 200, 180, 150);
    setPixel(px, w, win2X+winW/2+1, y, 200, 180, 150);
  }
  
  // 墙壁装饰线条
  for (let x = 0; x < w; x++) {
    setPixel(px, w, x, 165, 140, 125, 100);
    setPixel(px, w, x, 166, 140, 125, 100);
  }
  
  // 中央屏幕/海报区域
  const scrX = 180, scrY = 25, scrW = 120, scrH = 90;
  for (let x = scrX-3; x < scrX+scrW+3; x++) {
    for (let y = scrY-3; y < scrY+scrH+3; y++) {
      if (x >= 0 && x < w && y >= 0 && y < h) setPixel(px, w, x, y, 60, 60, 70);
    }
  }
  for (let x = scrX; x < scrX+scrW; x++) {
    for (let y = scrY; y < scrY+scrH; y++) {
      const t = (y - scrY) / scrH;
      setPixel(px, w, x, y, Math.floor(30+t*20), Math.floor(30+t*30), Math.floor(50+t*40));
    }
  }
  
  const png = createPNG(w, h, px);
  fs.writeFileSync(outDir + '\\select-bg-lab.png', png);
  console.log('OK: select-bg-lab.png', Math.round(png.length/1024) + 'KB');
}

// === 3. 战斗背景：洞穴（480x240）===
function genBattleCave() {
  const w = 480, h = 240;
  const px = new Uint8Array(w * h * 4);
  
  // 洞穴墙壁渐变
  for (let y = 0; y < h; y++) {
    const t = y / h;
    const r = Math.floor(45 + t * 20);
    const g = Math.floor(40 + t * 15);
    const b = Math.floor(50 + t * 10);
    for (let x = 0; x < w; x++) setPixel(px, w, x, y, r, g, b);
  }
  
  // 岩石纹理
  seed = 30;
  for (let i = 0; i < 600; i++) {
    const x = Math.floor(rand() * w / 4) * 4;
    const y = Math.floor(rand() * h / 4) * 4;
    const shade = rand() * 40 - 20;
    const sz = 2 + Math.floor(rand() * 6);
    for (let dx = 0; dx < sz; dx++) {
      for (let dy = 0; dy < sz; dy++) {
        if (x+dx < w && y+dy < h) {
          const baseR = 50, baseG = 45, baseB = 55;
          setPixel(px, w, x+dx, y+dy, Math.max(0,baseR+shade), Math.max(0,baseG+shade), Math.max(0,baseB+shade));
        }
      }
    }
  }
  
  // 发光区域（洞穴入口光线）
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (x - w/2) / (w/2);
      const dy = (y - h/2) / (h/2);
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 0.6) {
        const glow = (1 - dist/0.6) * 60;
        const i = (y * w + x) * 4;
        px[i] = Math.min(255, px[i] + glow*0.3);
        px[i+1] = Math.min(255, px[i+1] + glow*0.5);
        px[i+2] = Math.min(255, px[i+2] + glow*0.8);
      }
    }
  }
  
  // 地面线
  for (let x = 0; x < w; x++) {
    setPixel(px, w, x, 180, 35, 30, 35);
  }
  
  const png = createPNG(w, h, px);
  fs.writeFileSync(outDir + '\\battle-bg-cave.png', png);
  console.log('OK: battle-bg-cave.png', Math.round(png.length/1024) + 'KB');
}

// === 4. 战斗背景：水域（480x240）===
function genBattleWater() {
  const w = 480, h = 240;
  const px = new Uint8Array(w * h * 4);
  
  // 天空
  for (let y = 0; y < 100; y++) {
    const t = y / 100;
    const r = Math.floor(100 + t * 80);
    const g = Math.floor(140 + t * 60);
    const b = Math.floor(180 + t * 40);
    for (let x = 0; x < w; x++) setPixel(px, w, x, y, r, g, b);
  }
  
  // 水面
  for (let y = 100; y < h; y++) {
    const t = (y - 100) / 140;
    const r = Math.floor(40 - t * 20);
    const g = Math.floor(80 - t * 30);
    const b = Math.floor(150 - t * 40);
    for (let x = 0; x < w; x++) setPixel(px, w, x, y, r, g, b);
  }
  
  // 水波纹
  seed = 40;
  for (let i = 0; i < 100; i++) {
    const x = Math.floor(rand() * w);
    const y = 110 + Math.floor(rand() * 120);
    const ww = 20 + Math.floor(rand() * 30);
    for (let dx = 0; dx < ww; dx++) {
      const xx = x + dx;
      if (xx < w && y < h) {
        const wave = Math.sin(dx * 0.3) * 15;
        setPixel(px, w, xx, y, 60, 100, 170);
        if (y+1 < h) setPixel(px, w, xx, y+1, 50, 90, 160);
      }
    }
  }
  
  // 水平线
  for (let x = 0; x < w; x++) {
    setPixel(px, w, x, 100, 200, 230, 200);
  }
  
  // 远处岛屿
  for (let x = 180; x < 300; x++) {
    const mh = 20 + Math.sin((x-180) * 0.1) * 10;
    for (let y = Math.floor(100 - mh); y < 100; y++) {
      setPixel(px, w, x, y, 80, 100, 90);
    }
  }
  
  const png = createPNG(w, h, px);
  fs.writeFileSync(outDir + '\\battle-bg-water.png', png);
  console.log('OK: battle-bg-water.png', Math.round(png.length/1024) + 'KB');
}

// 生成所有背景
console.log('=== 开始生成像素风背景图 ===\n');
genBattleGrassland();
genSelectLab();
genBattleCave();
genBattleWater();
console.log('\n=== 全部完成 ===');
console.log('输出目录:', outDir);

// 列出所有文件
const files = fs.readdirSync(outDir).filter(f => f.endsWith('.png'));
files.forEach(f => {
  const stat = fs.statSync(outDir + '\\' + f);
  console.log('  ' + f + ' (' + Math.round(stat.size/1024) + 'KB)');
});
