// 下载151只宝可梦的正面和背面精灵图
const https = require('https');
const fs = require('fs');
const path = require('path');

const frontBase = 'https://veekun.com/dex/media/pokemon/main-sprites/emerald/';
const backBase = 'https://veekun.com/dex/media/pokemon/main-sprites/ruby-sapphire/back/';
const frontDir = 'assets/sprites/front';
const backDir = 'assets/sprites/back';

function download(url, filepath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filepath);
    https.get(url, {timeout: 10000}, (res) => {
      if (res.statusCode !== 200) {
        file.close();
        if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
        reject(new Error(url + ' -> ' + res.statusCode));
        return;
      }
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        const size = fs.statSync(filepath).size;
        resolve(size);
      });
    }).on('error', (e) => {
      file.close();
      if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
      reject(e);
    });
  });
}

async function main() {
  let ok = 0, fail = 0;
  const failures = [];
  
  for (let id = 1; id <= 151; id++) {
    const spriteId = String(id).padStart(3, '0');
    const frontPath = path.join(frontDir, spriteId + '.png');
    const backPath = path.join(backDir, spriteId + '.png');
    
    // 正面图
    try {
      const size = await download(frontBase + id + '.png', frontPath);
      ok++;
    } catch(e) {
      fail++;
      failures.push({id, type: 'front', error: e.message});
    }
    
    // 背面图
    try {
      const size = await download(backBase + id + '.png', backPath);
      ok++;
    } catch(e) {
      fail++;
      failures.push({id, type: 'back', error: e.message});
    }
    
    if (id % 25 === 0) console.log('Progress:', id, '/ 151');
  }
  
  console.log('\n=== 下载完成: ' + ok + ' 成功, ' + fail + ' 失败 ===');
  if (failures.length > 0) {
    console.log('失败列表:');
    failures.forEach(f => console.log('  #' + f.id + ' ' + f.type + ': ' + f.error));
  }
}

main().catch(e => console.error(e));
