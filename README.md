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

## V5 Cloud Sync preview

Cloud mode is opt-in and isolated from IndexedDB. Configure the public Supabase project URL and publishable key as Vercel **Preview** environment variables. Apply `supabase/migrations/20261230000100_markicu_cloud.sql` to a dedicated database. Create an owner account in Supabase Authentication (confirm email). Use the same account on both devices. Sessions are document-only, not persisted. Existing offline workspace is still available via Mode Lokal.

Import an existing JSON backup from the laptop only after confirming counts. Cloud import skips any existing ID, including tombstones, and never imports old staff PINs. There is no replace/reset operation in Cloud. Export a cloud JSON snapshot after migration. Keep the source backup and original browser data unchanged. Cloud writes require a network connection; failed writes stay in the form and are not marked saved. Live changes use Realtime plus 5-second fetch fallback. Cloud workspace is restricted to the signed-in account by RLS. Existing local staff mode remains available; cloud staff membership/invites and durable offline outbox are not implemented in this preview. Do not merge or migrate production until cross-device validation and staff requirements are confirmed.
