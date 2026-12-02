// 将 assets/heroes-talents/hero 下所有英雄 JSON 合并为单个 bundle.json，
// 供 heroes-talents.js 启动时一次性读取（91 次 IO -> 1 次，缩短启动白屏时间）。
// 英雄数据更新（assets/heroes-talents/hero 内容变化）后需重新运行：
//   node scripts/build-hero-talents-bundle.js
// heroes-talents.js 会校验 fileCount，bundle 过期时自动回退逐文件读取。
const fs = require('fs');
const path = require('path');

const heroDir = path.join(__dirname, '..', 'assets', 'heroes-talents', 'hero');
const outFile = path.join(__dirname, '..', 'assets', 'heroes-talents', 'bundle.json');

const files = fs.readdirSync(heroDir).filter((f) => f.endsWith('.json'));
const heroes = files.map((f) => JSON.parse(fs.readFileSync(path.join(heroDir, f), 'utf8')));

fs.writeFileSync(outFile, JSON.stringify({ fileCount: files.length, heroes }));

console.log('bundle written: ' + outFile + ' (' + files.length + ' heroes)');
