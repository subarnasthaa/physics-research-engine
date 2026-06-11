# Physics Research Engine — Setup Files

## Quick Start (3 steps)

### Step 1: Download
Download or clone this repo. Inside your `physics-research-engine` project folder, you should have:
```
physics-research-engine/
├── setup.mjs
└── src-files/
    ├── next.config.ts
    └── src/
        ├── app/globals.css
        ├── app/layout.tsx
        ├── app/page.tsx
        ├── components/*.tsx  (10 files)
        ├── lib/*.ts          (3 files)
        ├── store/watchlist.ts
        └── types/paper.ts
```

### Step 2: Run the setup script
```bash
cd physics-research-engine
node setup.mjs
```
This copies all 19 source files into your project. You should see:
```
⚛️  Physics Research Engine — Setup Complete!
  ✅ 19 files created successfully!
```

### Step 3: Run it!
```bash
npm run dev
```
Open http://localhost:3000

---

## Prerequisites (do these first if starting fresh)

```bash
npx create-next-app@latest physics-research-engine --typescript --tailwind --eslint --app --src-dir --no-import-alias
cd physics-research-engine
npm install zustand framer-motion next-themes lucide-react
npm install -D gh-pages
npx shadcn@latest init
# Pick: Radix + Nova, New York style, CSS variables = yes
npx shadcn@latest add button card badge separator scroll-area select skeleton sheet tooltip input
```

## Deploy to GitHub Pages

1. Edit `next.config.ts` — uncomment `output` and `basePath` lines
2. `npm run build` — generates `out/` folder
3. `npx gh-pages -d out` — deploys to GitHub Pages
4. Enable GitHub Pages in repo settings → gh-pages branch
5. Site live at: `https://YOUR_USERNAME.github.io/physics-research-engine/`
