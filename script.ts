import fs from 'fs';

const content = fs.readFileSync('src/App.tsx', 'utf-8');
const lines = content.split('\n');

// Find indices
const mainEndIdx = lines.findIndex(l => l.includes('</main>'));
const modalStartIdx = lines.findIndex(l => l.includes('{/* Patient Details Modal */}'));
const familyStartIdx = lines.findIndex(l => l.includes("{activeTab === 'family' && ("));
const visualizerEndIdx = lines.findIndex(l => l.includes("          <Visualizer />")) + 3; // roughly where visualizer ends

console.log({mainEndIdx, modalStartIdx, familyStartIdx, visualizerEndIdx});

// We want to move Patient Details Modal (from modalStartIdx to familyStartIdx - 1)
// to AFTER visualizerEndIdx.

const modalLines = lines.slice(modalStartIdx, familyStartIdx);
const otherLines = lines.slice(familyStartIdx, visualizerEndIdx);

// Construct new lines
const newLines = [
  ...lines.slice(0, mainEndIdx - 1), // up to the end of medical tab
  ...otherLines, // family, rehab, coach, visualizer
  "        </AnimatePresence>",
  "        </div>",
  "      </main>",
  "",
  ...modalLines, // Patient Details Modal
  ...lines.slice(visualizerEndIdx + 1) // SOS Modal and rest
];

fs.writeFileSync('src/App.tsx', newLines.join('\n'));
console.log("Fixed App.tsx");
