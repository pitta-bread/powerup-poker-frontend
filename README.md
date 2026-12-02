# PowerUp Poker — Frontend (v1 Prototype)

Local 2-player Svelte 5 prototype for **PowerUp Poker**, built against the FastAPI + Rust engine backend (`../powerup-poker-2`).

- **Theme:** Carbon Table & High-Voltage Cyan
- **Modes:** Hotseat (table-visible privacy curtain + Post-Power-Up Glimpse) & Splitscreen (side-by-side P1/P2), live-switchable mid-game
- **Full Spec:** See [FRONTEND_SPEC.md](./FRONTEND_SPEC.md)

## Quick Start (Two Terminals)

```bash
# Terminal 1 — FastAPI Backend (in ../powerup-poker-2)
uv run fastapi dev src/powerup_poker_2/api.py

# Terminal 2 — Svelte 5 Frontend (in this directory)
npm install
npm run dev
```

Open **http://localhost:5173** — Vite proxies `/api/*` straight to `http://127.0.0.1:8000/*`.

## Scripts

- `npm run dev` — Start Vite dev server on port 5173
- `npm run check` — Run `svelte-check` + TypeScript checks
- `npm test` — Run Vitest unit tests (`src/lib/rules/poker.test.ts`)
- `npm run build` — Production SPA bundle
