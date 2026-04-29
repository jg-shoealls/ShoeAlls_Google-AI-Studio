const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(/border-slate-50/g, 'border-slate-50 dark:border-slate-800');

fs.writeFileSync('src/App.tsx', content);
console.log('Cleanup done.');
