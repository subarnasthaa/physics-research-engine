#!/usr/bin/env node
/**
 * ═══════════════════════════════════════════════════════════════════════
 * Physics Research Engine — ONE-CLICK SETUP SCRIPT
 * ═══════════════════════════════════════════════════════════════════════
 *
 * PREREQUISITES (you already did these):
 *   1. npx create-next-app@latest physics-research-engine
 *   2. cd physics-research-engine
 *   3. npm install zustand framer-motion next-themes lucide-react
 *   4. npx shadcn@latest init   (choose Radix, then Nova preset)
 *   5. npx shadcn@latest add button card badge separator scroll-area tabs sheet tooltip input select skeleton
 *
 * USAGE:
 *   cd physics-research-engine
 *   node setup.mjs
 *
 * AFTER:
 *   npm run dev           → Test at http://localhost:3000
 *   npm run build         → Build static site (uncomment output/basePath in next.config.ts first)
 *   npx gh-pages -d out   → Deploy to GitHub Pages
 * ═══════════════════════════════════════════════════════════════════════
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FILES_DIR = join(__dirname, 'src-files');  // folder containing all source files

function copyFile(relativePath) {
  // Strip leading "src/" for looking up in src-files folder
  const srcLookup = relativePath.startsWith('src/') ? relativePath.slice(4) : relativePath;
  const src = join(FILES_DIR, srcLookup);
  const dest = join(process.cwd(), relativePath);

  if (!existsSync(src)) {
    console.log(`  ❌ Source not found: ${relativePath}`);
    return false;
  }

  mkdirSync(dirname(dest), { recursive: true });
  const content = readFileSync(src, 'utf8');
  writeFileSync(dest, content, 'utf8');
  console.log(`  ✅ ${relativePath}`);
  return true;
}

console.log('\n⚛️  Physics Research Engine — Setup');
console.log('━'.repeat(50) + '\n');

// Copy all files
const files = [
  'next.config.ts',
  'src/types/paper.ts',
  'src/lib/categories.ts',
  'src/lib/search-utils.ts',
  'src/lib/client-api.ts',
  'src/store/watchlist.ts',
  'src/components/ThemeToggle.tsx',
  'src/components/SourceBadge.tsx',
  'src/components/Header.tsx',
  'src/components/Footer.tsx',
  'src/components/SearchBar.tsx',
  'src/components/CategoryCards.tsx',
  'src/components/PaperCard.tsx',
  'src/components/PaperList.tsx',
  'src/components/WatchlistDrawer.tsx',
  'src/components/ExternalSources.tsx',
  'src/app/globals.css',
  'src/app/layout.tsx',
  'src/app/page.tsx',
];

let success = 0;
for (const f of files) {
  if (copyFile(f)) success++;
}

console.log('\n' + '━'.repeat(50));
console.log(`\n🎉 Done! ${success}/${files.length} files created.\n`);
console.log('Next steps:');
console.log('  1. npm run dev           → Test at http://localhost:3000');
console.log('  2. Edit next.config.ts   → Uncomment output & basePath for GitHub Pages');
console.log('  3. npm run build         → Build static site');
console.log('  4. npx gh-pages -d out   → Deploy to GitHub Pages\n');
