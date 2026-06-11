#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════════════════════
// PHYSICS RESEARCH ENGINE — ONE-COMMAND SETUP
// ═══════════════════════════════════════════════════════════════════════════════
// PREREQUISITES (you already did):
//   1. create-next-app physics-research-engine
//   2. npm install zustand framer-motion next-themes lucide-react
//   3. npx shadcn@latest init  (Radix + Nova)
//   4. npx shadcn@latest add button card badge separator scroll-area select skeleton sheet tooltip input
//
// USAGE:  cd physics-research-engine   →   node setup.mjs
// ═══════════════════════════════════════════════════════════════════════════════

import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync } from 'fs';
import { join, dirname, resolve } from 'path';
import { fileURLToPath } from 'url';

const CWD = process.cwd();
const ROOT = dirname(fileURLToPath(import.meta.url));
const FILES_DIR = join(ROOT, 'src-files');

if (!existsSync(FILES_DIR)) {
  console.error('❌ ERROR: "src-files" folder not found.');
  console.error('   Make sure this script (setup.mjs) and the "src-files/" folder');
  console.error('   are in the same directory inside your project root.');
  process.exit(1);
}

let count = 0;

function copyFile(relPath) {
  const src = join(FILES_DIR, relPath);
  const dest = join(CWD, relPath);
  if (!existsSync(src)) {
    console.error(`   ⚠️  Source file missing: ${relPath}`);
    return;
  }
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(src, dest);
  count++;
}

const FILES = [
  'next.config.ts',
  'src/app/globals.css',
  'src/app/layout.tsx',
  'src/app/page.tsx',
  'src/app/api/ai/summarize/route.ts',
  'src/app/api/ai/chat/route.ts',
  'src/app/api/ai/recommend/route.ts',
  'src/app/api/ai/trends/route.ts',
  'src/app/api/ai/test/route.ts',
  'src/components/CategoryCards.tsx',
  'src/components/ExternalSources.tsx',
  'src/components/Footer.tsx',
  'src/components/Header.tsx',
  'src/components/PaperCard.tsx',
  'src/components/PaperList.tsx',
  'src/components/SearchBar.tsx',
  'src/components/SourceBadge.tsx',
  'src/components/ThemeToggle.tsx',
  'src/components/WatchlistDrawer.tsx',
  'src/components/AISummarizer.tsx',
  'src/components/AIChat.tsx',
  'src/components/AIRecommendations.tsx',
  'src/components/TrendAnalysis.tsx',
  'src/components/SettingsDrawer.tsx',
  'src/components/CollectionsDrawer.tsx',
  'src/components/AdvancedFilters.tsx',
  'src/components/BibTeXExport.tsx',
  'src/components/AuthorProfile.tsx',
  'src/components/ReadingMode.tsx',
  'src/components/CitationGraph.tsx',
  'src/components/WeeklyDigest.tsx',
  'src/lib/categories.ts',
  'src/lib/client-api.ts',
  'src/lib/search-utils.ts',
  'src/lib/bibtex.ts',
  'src/lib/settings-utils.ts',
  'src/store/watchlist.ts',
  'src/store/settings.ts',
  'src/store/collections.ts',
  'src/types/paper.ts',
];

console.log('');
console.log('⚛️  Physics Research Engine — Setting up...');
console.log('');

for (const f of FILES) {
  copyFile(f);
}

console.log('');
console.log('⚛️  Physics Research Engine — Setup Complete!');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(`  ✅ ${count} files created successfully!`);
console.log('');
console.log('Next steps:');
console.log('  1. npm run dev           → Test at http://localhost:3000');
console.log('  2. Edit next.config.ts   → Uncomment output & basePath for GitHub Pages');
console.log('  3. npm run build         → Build static site');
console.log('  4. npx gh-pages -d out   → Deploy to GitHub Pages');
console.log('');
