const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const replacements = [
  { from: /dark:text-slate-400 dark:text-slate-500/g, to: 'dark:text-slate-400' },
  { from: /dark:bg-slate-800 dark:hover:bg-slate-800/g, to: 'dark:hover:bg-slate-800' },
  { from: /dark:bg-slate-700 dark:hover:bg-slate-700/g, to: 'dark:hover:bg-slate-700' },
  { from: /bg-white dark:bg-slate-900 shadow-sm text-blue-600/g, to: 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' },
  { from: /bg-slate-100 dark:bg-slate-800 p-1/g, to: 'bg-slate-100 dark:bg-slate-900 p-1' },
];

replacements.forEach(({ from, to }) => {
  content = content.replace(from, to);
});

fs.writeFileSync('src/App.tsx', content);
console.log('Cleanup done.');
