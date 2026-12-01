// 从PokeAPI下载151只宝可梦的出场叫声
const https = require('https');
const fs = require('fs');
const path = require('path');

function fetchJSON(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {timeout: 15000}, (res) => {
      if (res.statusCode !== 200) { reject(new Error(url + ' -> ' + res.statusCode)); return; }
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, {timeout: 15000}, (res) => {
      if (res.statusCode !== 200) { fs.unlinkSync(dest); reject(new Error(url + ' -> ' + res.statusCode)); return; }
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', (e) => { fs.unlinkSync(dest); reject(e); });
  });
}

(async () => {
  const dir = 'assets/cries';
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, {recursive: true});

  let count = 0;
  for (let i = 1; i <= 151; i++) {
    const idStr = String(i).padStart(3, '0');
    const dest = path.join(dir, idStr + '.ogg');
    if (fs.existsSync(dest)) { count++; continue; }

    try {
      const data = await fetchJSON('https://pokeapi.co/api/v2/pokemon/' + i);
      const cryUrl = data.cries ? (data.cries.latest || data.cries.legacy) : null;
      if (!cryUrl) { console.log('NO CRY', i); continue; }
      await downloadFile(cryUrl, dest);
      count++;
      if (count % 25 === 0 || i === 151) console.log('Downloaded', count, 'cries');
    } catch(e) {
      console.log('FAIL', i, e.message);
    }
  }
  console.log('Done:', count, 'cries downloaded');
})();
