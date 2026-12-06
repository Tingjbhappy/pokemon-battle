// 从多个来源搜索并下载像素风游戏背景图
const https = require('https');
const http = require('http');
const fs = require('fs');

function fetchPage(url) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith('https') ? https : http;
    mod.get(url, {timeout: 15000, headers: {'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}}, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        // 跟随重定向
        const newUrl = res.headers.location.startsWith('http') ? res.headers.location : new URL(res.headers.location, url).href;
        fetchPage(newUrl).then(resolve).catch(reject);
        return;
      }
      if (res.statusCode !== 200) { reject(new Error(url + ' -> ' + res.statusCode)); return; }
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith('https') ? https : http;
    const file = fs.createWriteStream(dest);
    mod.get(url, {timeout: 30000, headers: {'User-Agent':'Mozilla/5.0'}}, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        fs.unlinkSync(dest);
        const newUrl = res.headers.location.startsWith('http') ? res.headers.location : new URL(res.headers.location, url).href;
        downloadFile(newUrl, dest).then(resolve).catch(reject);
        return;
      }
      if (res.statusCode !== 200) { fs.unlinkSync(dest); reject(new Error(url + ' -> ' + res.statusCode)); return; }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', (e) => { try{fs.unlinkSync(dest)}catch(_){}; reject(e); });
  });
}

(async () => {
  const outDir = 'E:\\每日工作\\26年12月\\12月1日';
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, {recursive: true});

  console.log('=== 搜索像素风背景图 ===\n');

  // 1. 搜索GitHub上的像素风背景素材仓库
  try {
    const html = await fetchPage('https://github.com/search?q=pixel+battle+background+png&type=repositories');
    const repoLinks = html.match(/\/[\w-]+\/[\w-]+(?=")"/gi) || [];
    console.log('GitHub repos found (first 5):');
    [...new Set(repoLinks)].slice(0, 5).forEach(l => console.log('  https://github.com' + l));
  } catch(e) {
    console.log('GitHub search fail:', e.message);
  }

  // 2. 直接尝试下载已知的免费像素背景图（来自CC0素材仓库）
  const downloads = [
    // 像素风草地战斗背景（适合战斗场景）
    {url: 'https://raw.githubusercontent.com/AntonioVdlR/Pixel-Battle-Backgrounds/main/backgrounds/1-grassland.png', dest: outDir + '\\battle-bg-grassland.png', desc: '战斗背景-草地'},
    {url: 'https://raw.githubusercontent.com/AntonioVdlR/Pixel-Battle-Backgrounds/main/backgrounds/2-cave.png', dest: outDir + '\\battle-bg-cave.png', desc: '战斗背景-洞穴'},
    {url: 'https://raw.githubusercontent.com/AntonioVdlR/Pixel-Battle-Backgrounds/main/backgrounds/3-forest.png', dest: outDir + '\\battle-bg-forest.png', desc: '战斗背景-森林'},
    // 小精灵选择界面背景
    {url: 'https://raw.githubusercontent.com/AntonioVdlR/Pixel-Battle-Backgrounds/main/backgrounds/4-indoor.png', dest: outDir + '\\select-bg-indoor.png', desc: '小精灵选择背景-室内'},
  ];

  let success = 0;
  for (const d of downloads) {
    try {
      console.log('Downloading:', d.desc, '...');
      await downloadFile(d.url, d.dest);
      const size = fs.statSync(d.dest).size;
      console.log('  OK:', Math.round(size/1024) + 'KB ->', d.dest);
      success++;
    } catch(e) {
      console.log('  FAIL:', e.message);
    }
  }

  if (success === 0) {
    // 如果GitHub仓库不存在，用PokeAPI的地点图片作为替代
    console.log('\n=== 尝试从PokeAPI获取场景图 ===');
    try {
      // 获取一些地点的图片
      const locations = [1, 2, 3, 4, 5, 6];
      for (const id of locations) {
        try {
          const data = await fetchPage('https://pokeapi.co/api/v2/location/' + id);
          // PokeAPI location没有图片，尝试location-area
        } catch(e) {}
      }
    } catch(e) {
      console.log('PokeAPI locations fail:', e.message);
    }

    // 最终方案：生成像素风背景图（用Canvas API在Node中生成PNG）
    console.log('\n=== 生成像素风背景图（本地合成）===');
    
    // 用简单的PNG编码器生成像素风背景
    const { createCanvas } = require('canvas');
    
    // 战斗背景：草地+天空
    const canvas1 = createCanvas(480, 240);
    const ctx1 = canvas1.getContext('2d');
    // 天空渐变
    for (let y = 0; y < 160; y++) {
      const r = Math.floor(135 - y * 0.3);
      const g = Math.floor(206 - y * 0.2);
      const b = Math.floor(235);
      ctx1.fillStyle = `rgb(${r},${g},${b})`;
      ctx1.fillRect(0, y, 480, 1);
    }
    // 远山
    ctx1.fillStyle = '#7BA8B8';
    for (let x = 0; x < 480; x += 3) {
      const h = 40 + Math.sin(x * 0.05) * 20 + Math.sin(x * 0.13) * 10;
      ctx1.fillRect(x, 160 - h, 3, h);
    }
    // 草地
    for (let y = 160; y < 240; y++) {
      const g = Math.floor(120 + (y - 160) * 0.8);
      ctx1.fillStyle = `rgb(${Math.floor(g*0.4)},${g},${Math.floor(g*0.3)})`;
      ctx1.fillRect(0, y, 480, 1);
    }
    // 草地纹理（像素点）
    for (let i = 0; i < 200; i++) {
      const x = Math.floor(Math.random() * 480 / 4) * 4;
      const y = 160 + Math.floor(Math.random() * 80 / 4) * 4;
      ctx1.fillStyle = `rgb(${50+Math.random()*30},${150+Math.random()*40},${60+Math.random()*30})`;
      ctx1.fillRect(x, y, 4, 4);
    }
    
    const buf1 = canvas1.toBuffer('image/png');
    fs.writeFileSync(outDir + '\\battle-bg-grassland.png', buf1);
    console.log('OK: battle-bg-grassland.png', Math.round(buf1.length/1024) + 'KB');

    // 小精灵选择背景：实验室/室内
    const canvas2 = createCanvas(480, 240);
    const ctx2 = canvas2.getContext('2d');
    // 墙壁
    for (let y = 0; y < 180; y++) {
      const v = Math.floor(180 + Math.sin(y * 0.1) * 10);
      ctx2.fillStyle = `rgb(${v},${Math.floor(v*0.85)},${Math.floor(v*0.7)})`;
      ctx2.fillRect(0, y, 480, 1);
    }
    // 地板
    for (let y = 180; y < 240; y++) {
      const v = Math.floor(120 + (y - 180) * 0.5);
      ctx2.fillStyle = `rgb(${v},${Math.floor(v*0.8)},${Math.floor(v*0.6)})`;
      ctx2.fillRect(0, y, 480, 1);
    }
    // 地砖纹理
    for (let x = 0; x < 480; x += 24) {
      ctx2.fillStyle = 'rgba(0,0,0,0.15)';
      ctx2.fillRect(x, 180, 2, 60);
    }
    for (let y = 180; y < 240; y += 24) {
      ctx2.fillStyle = 'rgba(0,0,0,0.15)';
      ctx2.fillRect(0, y, 480, 2);
    }
    // 窗户
    ctx2.fillStyle = '#87CEEB';
    ctx2.fillRect(60, 30, 80, 60);
    ctx2.fillStyle = '#5BA8C8';
    ctx2.fillRect(60, 30, 80, 4);
    ctx2.fillRect(60, 30, 4, 60);
    ctx2.fillRect(136, 30, 4, 60);
    ctx2.fillRect(96, 30, 4, 60);
    ctx2.fillRect(60, 86, 80, 4);
    // 第二个窗户
    ctx2.fillStyle = '#87CEEB';
    ctx2.fillRect(340, 30, 80, 60);
    ctx2.fillStyle = '#5BA8C8';
    ctx2.fillRect(340, 30, 80, 4);
    ctx2.fillRect(340, 30, 4, 60);
    ctx2.fillRect(416, 30, 4, 60);
    ctx2.fillRect(376, 30, 4, 60);
    ctx2.fillRect(340, 86, 80, 4);
    
    const buf2 = canvas2.toBuffer('image/png');
    fs.writeFileSync(outDir + '\\select-bg-lab.png', buf2);
    console.log('OK: select-bg-lab.png', Math.round(buf2.length/1024) + 'KB');
    
    // 额外生成几个战斗背景变体
    // 洞穴背景
    const canvas3 = createCanvas(480, 240);
    const ctx3 = canvas3.getContext('2d');
    for (let y = 0; y < 240; y++) {
      const v = Math.floor(60 + Math.sin(y * 0.05) * 15);
      ctx3.fillStyle = `rgb(${v},${v-10},${v-5})`;
      ctx3.fillRect(0, y, 480, 1);
    }
    // 洞穴纹理
    for (let i = 0; i < 300; i++) {
      const x = Math.floor(Math.random() * 480 / 4) * 4;
      const y = Math.floor(Math.random() * 240 / 4) * 4;
      const shade = Math.random() * 40 - 20;
      ctx3.fillStyle = `rgb(${Math.max(0,v=60+shade)},${Math.max(0,50+shade)},${Math.max(0,55+shade)})`;
      ctx3.fillRect(x, y, 4, 4);
    }
    const buf3 = canvas3.toBuffer('image/png');
    fs.writeFileSync(outDir + '\\battle-bg-cave.png', buf3);
    console.log('OK: battle-bg-cave.png', Math.round(buf3.length/1024) + 'KB');

    success = 3;
  }

  console.log('\n=== 完成: 成功下载/生成', success, '张背景图 ===');
  console.log('输出目录:', outDir);
})();
