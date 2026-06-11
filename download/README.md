# Physics Research Engine — Setup Files

## Quick Start (3 steps)

### Step 1: Download these files
Download or clone this repo, then copy `setup.mjs` and the `src-files/` folder into your Next.js project root.

### Step 2: Run the setup script
```bash
cd physics-research-engine
node setup.mjs
```
This creates all 19 source files automatically.

### Step 3: Run it!
```bash
npm run dev
```
Open http://localhost:3000

---

## What This Creates

| File | Purpose |
|------|---------|
| `next.config.ts` | Next.js config (uncomment 2 lines for GitHub Pages) |
| `src/types/paper.ts` | TypeScript type definitions |
| `src/lib/categories.ts` | 13 physics categories |
| `src/lib/search-utils.ts` | Dedup, ranking, suggestions |
| `src/lib/client-api.ts` | Browser API calls (arXiv, INSPIRE, CORE) |
| `src/store/watchlist.ts` | Zustand + localStorage watchlist |
| `src/components/*.tsx` | 10 UI components |
| `src/app/layout.tsx` | Root layout with theme provider |
| `src/app/page.tsx` | Main page (home/search/category views) |
| `src/app/globals.css` | Tailwind + theme variables |

## Deploy to GitHub Pages

1. Edit `next.config.ts` — uncomment `output` and `basePath` lines
2. `npm run build` — generates `out/` folder
3. `npx gh-pages -d out` — deploys to GitHub Pages
4. Enable GitHub Pages in repo settings → gh-pages branch
5. Site live at: `https://YOUR_USERNAME.github.io/physics-research-engine/`
