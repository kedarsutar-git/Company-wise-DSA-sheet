<div align="center">

# Company-wise DSA

**Searchable company-wise LeetCode DSA questions ranked by frequency — built for fast placement prep.**

[![Companies](https://img.shields.io/badge/COMPANIES-423-c6ff3d?style=for-the-badge&labelColor=0b0b0b)](./src/data/companies-index.json)
[![Entries](https://img.shields.io/badge/ENTRIES-16,325-c6ff3d?style=for-the-badge&labelColor=0b0b0b)](./src/data/companies-index.json)
[![Unique](https://img.shields.io/badge/UNIQUE-3,393-c6ff3d?style=for-the-badge&labelColor=0b0b0b)](./src/data/companies-index.json)
[![Next.js](https://img.shields.io/badge/NEXT.JS-16-c6ff3d?style=for-the-badge&labelColor=0b0b0b)](https://nextjs.org)


Free and open source · **423 companies** · **16,325 question entries** · **3,393 unique LeetCode problems** · Updated **2026-12-29**.
If this project helps your prep, consider giving it a star on GitHub.

</div>

## What's inside

Only what matters for coding interviews: company-wise LeetCode questions with `#`, `Question`, `Level`, `Frequency`, `Topics`, and direct `Solve` links.

| Company | Questions | Website |
| :--- | :--- | :--- |
| **Company-wise questions for 423 companies** | 16,325 LeetCode questions ranked by frequency, with recent ones flagged | [Browse →](https://company-wise-dsa-sheet.vercel.app/) |
| Google | 2,289 questions (334 in last 3 months) | [Open →](https://company-wise-dsa-sheet.vercel.app/companies/google) |
| Amazon | 2,020 questions (324 in last 3 months) | [Open →](https://company-wise-dsa-sheet.vercel.app/companies/amazon) |
| Meta | 1,373 questions (98 in last 3 months) | [Open →](https://company-wise-dsa-sheet.vercel.app/companies/meta) |
| Microsoft | 1,345 questions (157 in last 3 months) | [Open →](https://company-wise-dsa-sheet.vercel.app/companies/microsoft) |
| Bloomberg | 1,202 questions (84 in last 3 months) | [Open →](https://company-wise-dsa-sheet.vercel.app/companies/bloomberg) |
| Uber | 326 questions (8 in last 3 months) | [Open →](https://company-wise-dsa-sheet.vercel.app/companies/uber) |
| TikTok | 278 questions (10 in last 3 months) | [Open →](https://company-wise-dsa-sheet.vercel.app/companies/tiktok) |
| Apple | 277 questions (15 in last 3 months) | [Open →](https://company-wise-dsa-sheet.vercel.app/companies/apple) |
| Oracle | 271 questions (9 in last 3 months) | [Open →](https://company-wise-dsa-sheet.vercel.app/companies/oracle) |
| Infosys | 270 questions (16 in last 3 months) | [Open →](https://company-wise-dsa-sheet.vercel.app/companies/infosys) |

Data sourced from [`liquidslr/leetcode-company-wise-problems`](https://github.com/liquidslr/leetcode-company-wise-problems) (community-reported).

## Features

| Feature | Details |
| :--- | :--- |
| Instant search & sorting | Filter 423 companies by name or top topic; sort by most questions, most recent, or A–Z |
| Per-company question bank | Clean table with `Solved`, `#`, `Question`, `Level`, `Frequency`, `Topics`, and direct LeetCode link |
| Smart filters | Filter by `Easy` / `Medium` / `Hard`, timeframe (`30d` / `3m` / `6m` / all), topic tag, or solved status |
| Progress tracking | Solved checkboxes saved automatically in `localStorage` across companies (no login needed) |
| Fast static build | All 427 routes are pre-rendered as static pages (SSG) at build time |
| Dark & light mode | System-aware theme toggle persisted in the browser |

## Tech stack

| Layer | Choice |
| :--- | :--- |
| Framework | Next.js 16 (App Router, Turbopack, SSG) |
| UI Library | React 19 · TypeScript 5 |
| Styling | Tailwind CSS v4 · Lucide Icons |
| Data | Pre-processed static JSON (`4.56 MB`, zero database required) |

## Run locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Or run the production build locally
npm run build
npm run start
```

Open `http://localhost:3000` in your browser.

### Refresh the dataset (optional)

Clone [`liquidslr/leetcode-company-wise-problems`](https://github.com/liquidslr/leetcode-company-wise-problems) and point `DSA_SOURCE_DIR` at it (defaults to `D:\company-wise-dsa-data`):

```bash
npm run build:data
```

## Deploy on Vercel

1. Push this repository to GitHub.
2. Open [vercel.com/new](https://vercel.com/new) and import the repository.
3. Click **Deploy** — Next.js is auto-detected, and no environment variables are required.

## Project structure

```text
├── scripts/
│   └── build-data.mjs         # Converts per-company CSVs into clean JSON
└── src/
    ├── app/
    │   ├── layout.tsx         # Theme script, Navbar, footer
    │   ├── page.tsx           # Home directory (/)
    │   └── companies/[slug]/  # Static company pages (423 routes)
    ├── components/
    │   ├── Navbar.tsx
    │   ├── CompanyDirectory.tsx
    │   └── CompanyQuestionsTable.tsx
    ├── data/
    │   ├── companies-index.json
    │   └── companies/*.json
    └── lib/
        ├── data.ts
        ├── progress.ts        # localStorage solved state (useSyncExternalStore)
        └── types.ts
```

## Contributing

Found a broken link, UI glitch, or want to suggest an improvement? Open an issue or submit a pull request.

## Author

Built by **Kedar Sutar** ([kedarsutar-git](https://github.com/kedarsutar-git)).
Data from [`liquidslr/leetcode-company-wise-problems`](https://github.com/liquidslr/leetcode-company-wise-problems).
If this repo helped you prepare, a ★ star means a lot.
