// 将 moves.js 中所有技能 name 从英文slug替换为中文名称
const fs = require('fs');

const moveDetails = JSON.parse(fs.readFileSync('tools/gen1_moves_detail.json','utf8'));

// 构建英文slug → 中文名映射
const slugToCN = {};
for (const [slug, detail] of Object.entries(moveDetails)) {
  slugToCN[slug] = detail.name;
}

// 读取moves.js
let content = fs.readFileSync('js/data/moves.js', 'utf8');

// 逐行替换: name: 'xxx' → name: '中文名'
// 用正则匹配 name: 'slug' 并替换
content = content.replace(/name: '([a-z0-9-]+)'/g, (match, slug) => {
  const cn = slugToCN[slug];
  if (cn && cn !== slug) {
    return `name: '${cn}'`;
  }
  return match;
});

fs.writeFileSync('js/data/moves.js', content);

// 统计替换结果
const remaining = (content.match(/name: '[a-z0-9-]+'/g) || []).length;
console.log('替换完成, 剩余英文名称:', remaining);
