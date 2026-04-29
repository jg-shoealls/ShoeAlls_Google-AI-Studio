const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const replacements = [
  { from: /\bbg-white\b/g, to: 'bg-white dark:bg-slate-900' },
  { from: /\bbg-slate-50\b/g, to: 'bg-slate-50 dark:bg-slate-950' },
  { from: /\btext-slate-900\b/g, to: 'text-slate-900 dark:text-white' },
  { from: /\btext-slate-800\b/g, to: 'text-slate-800 dark:text-slate-100' },
  { from: /\btext-slate-700\b/g, to: 'text-slate-700 dark:text-slate-200' },
  { from: /\btext-slate-600\b/g, to: 'text-slate-600 dark:text-slate-300' },
  { from: /\btext-slate-500\b/g, to: 'text-slate-500 dark:text-slate-400' },
  { from: /\bborder-slate-100\b/g, to: 'border-slate-100 dark:border-slate-800' },
  { from: /\bborder-slate-200\b/g, to: 'border-slate-200 dark:border-slate-700' },
  { from: /\bhover:bg-slate-100\b/g, to: 'hover:bg-slate-100 dark:hover:bg-slate-800' },
  { from: /\bhover:bg-slate-200\b/g, to: 'hover:bg-slate-200 dark:hover:bg-slate-700' },
  { from: /\bbg-slate-100\b/g, to: 'bg-slate-100 dark:bg-slate-800' },
  { from: /\bbg-slate-200\b/g, to: 'bg-slate-200 dark:bg-slate-700' },
  { from: /\btext-slate-400\b/g, to: 'text-slate-400 dark:text-slate-500' },
];

replacements.forEach(({ from, to }) => {
  content = content.replace(from, to);
});

fs.writeFileSync('src/App.tsx', content);
console.log('Replacements done.');
