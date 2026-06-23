# SciKB — Personal Scientific Knowledge Base

A local-first personal scientific knowledge platform for creating, organizing, editing, searching, and interconnecting scientific articles with a reading experience inspired by AMBOSS.

## Features

- 📖 AMBOSS-inspired article reading experience
- 📑 Collapsible sections with importance levels
- 🧭 Dual-mode sidebar (Article outline / Main menu)
- 🔍 Full-text search (coming in Stage 4)
- 📝 Per-section notes (coming in Stage 5)
- 🏷️ Tags and collections (coming in Stage 4)
- 🔗 Wiki-style internal links (coming in Stage 6)
- 📥 AMBOSS HTML import (coming in Stage 7)

## Tech Stack

| Technology | Role |
|---|---|
| React 18 | UI framework |
| TypeScript | Type safety |
| Vite | Build tool |
| Tailwind CSS | Styling |
| Zustand | State management |
| React Router | Routing |
| Lucide React | Icons |

## Getting Started

```bash
npm install
npm run dev
```

## Project Structure

```
sci-kb/
├── public/                    # Static assets
├── src/
│   ├── components/
│   │   ├── layout/            # TopBar, MainLayout
│   │   ├── article/           # SectionBlock, TableOfContents, ArticleHeader
│   │   ├── sidebar/           # Sidebar (dual-mode)
│   │   └── ui/                # Reusable UI components
│   ├── data/                  # Sample article data
│   ├── importers/             # HTML import & parsing
│   │   ├── detectors/         # Element detection rules
│   │   └── __tests__/         # Verification tests
│   ├── lib/                   # Utilities (DOM ops, etc.)
│   ├── models/                # TypeScript interfaces
│   ├── pages/                 # Page components
│   ├── store/                 # Zustand stores
│   └── styles/                # CSS (including AMBOSS-preserved)
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

## Development Phases

| Phase | Status | Description |
|---|---|---|
| Stage 0 | ✅ Complete | DOM analysis, preservation architecture, import pipeline |
| Stage 1 | ✅ Complete | Application shell, layout, article view, sidebar, sections |
| Stage 2 | ⏳ Pending | Rich content rendering (tables, images, tooltips, math) |
| Stage 3 | ⏳ Pending | Article editor & content creation |
| Stage 4 | ⏳ Pending | Search, tags, collections, favorites |
| Stage 5 | ⏳ Pending | Tooltips, notes, highlights |
| Stage 6 | ⏳ Pending | Wiki links, backlinks, cross-references |
| Stage 7 | ⏳ Pending | AMBOSS HTML import, polish, performance |

## Architecture

The application follows a **four-layer preservation model**:

1. **Raw HTML** — Original AMBOSS HTML stored immutably
2. **Full DOM Tree** — Complete JSON snapshot of every node
3. **Semantic Model** — Structured sections, elements, style map
4. **Enhanced Rendering** — Original HTML + React interactivity

This ensures zero data loss and full fidelity to the original content.

## License

Private — For personal use only.
