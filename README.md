# Markicu Financial Terminal (Offline-First Edition)

A 100% local, offline-first financial & atelier cash flow terminal for **Markicu Cleaning Shoes** — powered by browser **IndexedDB (Dexie.js)**, **LocalStorage**, **Framer Motion** spring micro-animations, and a Moneed-inspired frosted glass Light/Dark interface.

## Architecture Highlights

- **Zero Cloud / Zero Firebase:** All orders, business expenses (`kas_keluar`), personal withdrawals (`jajan_keluar`), terminal sessions, staff accounts, and reserve targets live locally in **IndexedDB** (`MarkicuTerminalDB`), with `BroadcastChannel` cross-tab reactivity.
- **Automatic First-Launch Seeding:** Seeds realistic sample data from `src/data/initialData.ts` on initial startup and supports full **JSON Backup & Drag-and-Drop Restore** plus **Excel (`.xlsx`) / CSV (`.csv`)** exports.
- **Dual Theme (Light Frosted Glass & Deep Ink Dark):** Defaults to crisp off-white frosted glass (`#F4F6FA`) with instant spring toggle to Dark Mode (`#09090B`), persisted in `localStorage`.
- **Static Hosting Ready:** Pure SPA build (`dist/`) ready for Vercel, Netlify, GitHub Pages, or local preview.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server (http://localhost:5173)
npm run dev

# 3. TypeScript check & production build
npm run lint
npm run build

# 4. Preview production build locally (http://localhost:4173)
npm run preview
```

## Quick Local Exposure Scripts

Expose your local terminal (`http://localhost:5173`) temporarily for mobile testing or client demos:

- **Using ngrok:**
  ```bash
  npm run expose:ngrok
  ```
- **Using localtunnel:**
  ```bash
  npm run expose:localtunnel
  ```
