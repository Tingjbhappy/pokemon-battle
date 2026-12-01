// 重新获取所有技能的中文名称
const https = require('https');
const fs = require('fs');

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

function bufEq(a, b) {
  return Buffer.from(a).equals(Buffer.from(b));
}

async function main() {
  const moveDetails = JSON.parse(fs.readFileSync('tools/gen1_moves_detail.json','utf8'));
  
  let count = 0;
  for (const [slug, m] of Object.entries(moveDetails)) {
    try {
      const data = await fetchJSON('https://pokeapi.co/api/v2/move/' + slug);
      let cnName = slug;
      for (const n of data.names) {
        const lang = n.language.name;
        if (lang.includes('zh-Hans') || lang.includes('hans')) { cnName = n.name; break; }
      }
      if (cnName === slug) {
        for (const n of data.names) {
          const lang = n.language.name;
          if (lang.includes('zh-Hant') || lang.includes('hant')) { cnName = n.name; break; }
        }
      }
      moveDetails[slug].name = cnName;
      count++;
      if (count % 25 === 0) console.log('Progress:', count, '/', Object.keys(moveDetails).length);
    } catch(e) {
      console.log('FAIL', slug, e.message);
    }
  }
  
  fs.writeFileSync('tools/gen1_moves_detail.json', JSON.stringify(moveDetails, null, 2));
  console.log('Done:', count, 'moves updated with Chinese names');
  
  // 验证
  let i = 0;
  for (const [slug, m] of Object.entries(moveDetails)) {
    if (i++ < 10) console.log(slug, '→', m.name);
  }
}

main().catch(e => console.error(e));
