// 获取所有技能详细数据和中文名称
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

async function main() {
  const raw = JSON.parse(fs.readFileSync('tools/gen1_raw.json','utf8'));
  const movesRaw = JSON.parse(fs.readFileSync('tools/gen1_moves_raw.json','utf8'));
  
  // 收集所有需要的技能名
  const allMoveNames = new Set();
  movesRaw.forEach(r => r.moves.forEach(m => allMoveNames.add(m)));
  
  console.log('Fetching', allMoveNames.size, 'move details...');
  
  const moveDetails = {};
  let count = 0;
  for (const moveName of allMoveNames) {
    try {
      const data = await fetchJSON('https://pokeapi.co/api/v2/move/' + moveName);
      let cnName = '';
      const cnEntry = data.names.find(n => n.language.name === 'zh-Hans');
      if (cnEntry) cnName = cnEntry.name;
      else {
        const cnEntry2 = data.names.find(n => n.language.name === 'zh-Hant');
        if (cnEntry2) cnName = cnEntry2.name;
      }
      
      const type = data.type.name.charAt(0).toUpperCase() + data.type.name.slice(1);
      const physTypes = ['Normal','Fighting','Flying','Poison','Ground','Rock','Bug','Ghost','Steel'];
      let category;
      if (data.damage_class.name === 'status') category = 'Status';
      else if (physTypes.includes(type)) category = 'Physical';
      else category = 'Special';
      
      // 生成effect描述
      let effect = 'none';
      const eff = data.effect_entries.find(e => e.language.name === 'en');
      const effText = eff ? eff.short_effect : '';
      if (effText.includes('burn')) effect = 'burn_chance:10';
      else if (effText.includes('freeze')) effect = 'freeze_chance:10';
      else if (effText.includes('paralyz')) effect = 'paralyze_chance:10';
      else if (effText.includes('poison')) effect = 'poison_chance:10';
      else if (effText.includes('confus')) effect = 'confuse';
      else if (effText.includes('flinch')) effect = 'flinch_chance:30';
      else if (effText.includes('sleep')) effect = 'sleep';
      else if (effText.includes('heal') && effText.includes('HP')) effect = 'heal_half';
      else if (effText.includes('recoil')) effect = 'recoil_percent:25';
      else if (effText.includes('two-turn') || effText.includes('charge')) effect = 'two_turn';
      else if (effText.includes('multi')) effect = 'multi_hit';
      else if (effText.includes('OHKO') || effText.includes('one-hit')) effect = 'ohko';
      else if (effText.includes('protect')) effect = 'protect';
      else if (effText.includes('rain')) effect = 'weather_rain';
      else if (effText.includes('sun')) effect = 'weather_sun';
      
      // 特殊技能检查
      if (moveName.includes('safeguard')) effect = 'safeguard';
      if (moveName.includes('leech-seed')) effect = 'leech_seed';
      if (moveName.includes('disable')) effect = 'disable';
      if (moveName.includes('lock-on')) effect = 'lock_on';
      if (moveName.includes('spikes')) effect = 'spikes';
      if (moveName.includes('substitute')) effect = 'substitute';
      if (moveName.includes('rest')) effect = 'heal_full_sleep';
      if (moveName.includes('explosion') || moveName.includes('self-destruct')) effect = 'explosion';
      if (moveName.includes('conversion')) effect = 'none';
      if (moveName.includes('mirror-move')) effect = 'mirror_move';
      if (moveName.includes('metronome')) effect = 'none';
      if (moveName.includes('transform')) effect = 'none';
      
      moveDetails[moveName] = {
        id: moveName.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(''),
        name: cnName || moveName,
        type: type,
        category: category,
        power: data.power || 0,
        accuracy: data.accuracy || 100,
        pp: data.pp || 5,
        priority: data.priority || 0,
        effect: effect
      };
      count++;
      if (count % 25 === 0) console.log('Got', count, 'moves');
    } catch(e) {
      console.log('FAIL move', moveName, e.message);
    }
  }
  
  fs.writeFileSync('tools/gen1_moves_detail.json', JSON.stringify(moveDetails, null, 2));
  console.log('Saved', count, 'move details');
  
  // 获取宝可梦中文名
  console.log('Fetching Chinese names...');
  const pokemonCN = {};
  for (const p of raw) {
    try {
      const speciesData = await fetchJSON('https://pokeapi.co/api/v2/pokemon-species/' + p.id);
      const cnEntry = speciesData.names.find(n => n.language.name === 'zh-Hans');
      const cnEntry2 = speciesData.names.find(n => n.language.name === 'zh-Hant');
      pokemonCN[p.id] = cnEntry ? cnEntry.name : (cnEntry2 ? cnEntry2.name : p.name);
    } catch(e) {
      pokemonCN[p.id] = p.name;
    }
    if (p.id % 25 === 0) console.log('CN name for', p.id);
  }
  
  fs.writeFileSync('tools/gen1_cn_names.json', JSON.stringify(pokemonCN, null, 2));
  console.log('Saved Chinese names for', Object.keys(pokemonCN).length, 'pokemon');
}

main().catch(e => console.error(e));
