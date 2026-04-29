const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(/border-slate-300/g, 'border-slate-300 dark:border-slate-600');

fs.writeFileSync('src/App.tsx', content);
console.log('Cleanup done.');
