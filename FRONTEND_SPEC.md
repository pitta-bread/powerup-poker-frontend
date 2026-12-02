# PowerUp Poker — Frontend Specification (v1 Prototype)

> **Status:** Approved Design & Engineering Specification (v1 Local Prototype)  
> **Target Repository:** `../powerup-poker-frontend` (sibling to `powerup-poker-2` & `powerup-poker-rust-engine`)  
> **Stack:** Svelte 5 (Runes) + Vite + TypeScript + Tailwind CSS v4  
> **Visual Theme:** **Carbon Table & High-Voltage Cyan** (Neo-Balatro Arcade / Moody Matte Slate)  
> **Game Modes:** 2-Player Local **Hotseat** & **Splitscreen** (live-switchable mid-game)

---

## 1. Executive Summary & v1 Scope

**PowerUp Poker** is a fast, 2-player Texas Hold'em variant powered by a Rust game engine (`powerup-poker-rust-engine`) exposed via a local FastAPI backend (`powerup-poker-2`). Each hand features a 1-chip ante, two non-continuous betting rounds (Pre-Flop and Flop, max 2 chips per round, no raising), and Balatro-style single-use **Power-Ups** that mutate hole cards post-flop—even enabling duplicate cards and **Five of a Kind**.

### v1 Prototype Goals
- Deliver a tactile, responsive, high-craft local web client that exercises **100% of the FastAPI surface** cleanly.
- Support both **Hotseat** (shared screen with lightweight table-visible hand privacy) and **Splitscreen** (side-by-side P1/P2 view for rapid playtesting or couch play), switchable at any time mid-match.
- Establish a cohesive **Carbon Table & High-Voltage Cyan** identity with a **hybrid custom AI card deck** (AI-illustrated Logo, Card Back, 5 Power-Ups, and 16 Court/Ace medallions combined with crisp SVG/CSS number cards and unified card chrome).
- Include essential companion surfaces: **Settings Pane**, **Help Pane** (full rules, Power-Up Codex, Hand Rankings, Keyboard Shortcuts), **Collapsible Action Feed**, **Recent Games Resume**, **Match Victory Screen**, **Debug State Inspector**, and **4 ultra-lightweight synthesized Web Audio SFX**.

### Explicit v1 Non-Goals
- No remote/online multiplayer, WebSockets, user accounts, matchmaking, or AI bot opponent.
- No production hosting/deployment setup or mobile-native wrappers (desktop/laptop viewport first, cleanly responsive down to ~1024px for Splitscreen and ~768px for Hotseat).
- No heavy particle/WebGL shader pipelines or external audio asset packs (clean, lightweight CSS animations + tiny procedural Web Audio synths only).
- **Zero backend code changes required** (Vite dev proxy handles same-origin routing to `http://127.0.0.1:8000` cleanly without needing FastAPI CORS middleware).

---

## 2. Tech Stack, Connectivity & Repository Architecture

### 2.1 Core Stack
| Layer | Choice | Rationale |
| --- | --- | --- |
| Framework | **Svelte 5** (Runes: `$state`, `$derived`, `$effect`) | Ultra-clean reactive game state without boilerplate |
| Build Tool | **Vite 6** (SPA mode) | Instant HMR, built-in dev proxy to FastAPI |
| Language | **TypeScript** (`strict: true`) | Exact wire-type safety against Rust/Pydantic JSON |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`) + scoped CSS keyframes | Fast utility styling + custom card/table polish, zero heavy component-library bloat |
| Persistence | Browser `localStorage` | Persists Settings, recent `game_id`s, and per-match Action Feed |
| Audio | Native **Web Audio API** (`src/lib/audio/sfx.ts`) | 4 zero-asset synthesized sounds (~60 LOC total) |
| Testing (optional v1) | Vitest for pure logic (hand-rank formatter, action guards, power-up previews) | Fast unit verification of edge cases |

### 2.2 Local Dev Connectivity (Vite Proxy + Configurable Override)
`powerup-poker-2` currently serves FastAPI on `http://127.0.0.1:8000` without `CORSMiddleware`. To avoid requiring backend changes:
1. Configure `vite.config.ts` to proxy `/api/*` → `http://127.0.0.1:8000/*` (rewriting out `/api`).
2. Default the frontend's `apiBaseUrl` setting to `"/api"`.
3. Expose `apiBaseUrl` in the **Settings Pane** so a developer can override it (e.g. `http://127.0.0.1:8001` or a direct URL if CORS is added later), plus a quick "Test Connection" ping.

```ts
// vite.config.ts (proxy snippet)
server: {
  port: 5173,
  proxy: {
    '/api': {
      target: 'http://127.0.0.1:8000',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
}
```

### 2.3 Proposed Repository Structure
```text
powerup-poker-frontend/
├── FRONTEND_SPEC.md
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
├── public/
│   └── assets/
│       ├── logo.png                      # AI-generated transparent wordmark + emblem
│       ├── card-back.png                 # AI-generated circuit-etched carbon card back
│       ├── powerups/
│       │   ├── increase-rank.png
│       │   ├── decrease-rank.png
│       │   ├── auto-ace.png
│       │   ├── pocket-pair.png
│       │   └── re-deal.png
│       └── court/                        # AI-generated center medallions (16 files)
│           ├── jack-{spades,hearts,diamonds,clubs}.png
│           ├── queen-{spades,hearts,diamonds,clubs}.png
│           ├── king-{spades,hearts,diamonds,clubs}.png
│           └── ace-{spades,hearts,diamonds,clubs}.png
└── src/
    ├── main.ts
    ├── app.css                           # Tailwind v4 @import + @theme design tokens + keyframes
    ├── App.svelte                        # Top-level screen router (Lobby vs Table) + global drawers/modals
    └── lib/
        ├── api/
        │   ├── types.ts                  # Exact OpenAPI + Rust serde TypeScript types
        │   └── client.ts                 # Typed fetch wrapper & normalized ApiError
        ├── state/
        │   ├── gameStore.svelte.ts       # Core Svelte 5 rune store + UI state machine
        │   ├── settingsStore.svelte.ts   # Persisted user settings
        │   └── historyStore.svelte.ts    # Recent game_ids + per-game action feed
        ├── rules/
        │   ├── poker.ts                  # Legal action guards, Power-Up preview calculator, HandRank formatter
        │   └── referenceData.ts          # Structured rules.md text, Power-Up codex metadata, Hand Rankings ladder
        ├── audio/
        │   └── sfx.ts                    # 4 procedural Web Audio SFX (cardFlip, chipClick, powerUpChime, winDing)
        └── components/
            ├── layout/
            │   ├── TopBar.svelte
            │   ├── LobbyScreen.svelte
            │   └── VictoryModal.svelte
            ├── table/
            │   ├── HotseatTable.svelte
            │   ├── SplitscreenTable.svelte
            │   ├── CommunityBoard.svelte
            │   ├── PotDisplay.svelte
            │   ├── PlayerDock.svelte     # Reusable active/inactive player HUD + cards + controls
            │   ├── ActionBar.svelte
            │   ├── PrivacyCurtain.svelte # Lightweight table-visible Hotseat handoff overlay
            │   ├── PowerUpGlimpse.svelte # Post-power-up brief result confirmation (Hotseat)
            │   └── ShowdownBanner.svelte # Choreographed Turn/River/HandRank/Winner overlay
            ├── cards/
            │   ├── PlayingCard.svelte    # Unified card chrome (AI court medallion or crisp SVG pips)
            │   ├── PowerUpCard.svelte    # Circuit-etched plasma-lime Power-Up card + arm state
            │   └── CardBack.svelte       # Custom AI card back with SVG fallback
            └── drawers/
                ├── SettingsDrawer.svelte
                ├── HelpModal.svelte      # 4 tabs: Rules, Power-Up Codex, Hand Rankings, Shortcuts
                ├── ActionFeedDrawer.svelte
                └── DebugInspectorDrawer.svelte
```

---

## 3. Backend API Contract & Verified Wire Types

Every endpoint and JSON shape below has been verified directly against `powerup-poker-2/src/powerup_poker_2/api.py`, `models.py`, the live OpenAPI 3.1 schema, and `powerup-poker-rust-engine/src/engine.rs`.

### 3.1 Endpoint Reference
| Method | Path | Params / Body | Response | Frontend Usage |
| --- | --- | --- | --- | --- |
| `POST` | `/games/new-game` | Body: `{ player_1_name, player_2_name }` | `string` (UUID4) | Create match from Lobby or Rematch |
| `POST` | `/games/next-hand` | Query: `game_id` | `PlayerViewResponse` (active player) | Deal hand & post 1-chip antes; in Splitscreen, also fetch inactive player's view |
| `POST` | `/games/player-action` | Query: `game_id`, `player_id` (`0\|1`)<br>Body: `PlayerActionRequest` | `TurnResponse` | Submit `fold`, `check_or_call`, or `bet` (+ optional Flop power-up) |
| `POST` | `/games/resolve-showdown` | Query: `game_id` | `ShowdownResponse` | Evaluate 7-card hands, award pot, populate `last_showdown` |
| `GET` | `/games/player-view` | Query: `game_id`, `player_id` (`0\|1`) | `PlayerViewResponse` | Load/resume game, sync both players in Splitscreen |
| `GET` | `/games/current-phase` | Query: `game_id` | `Phase` | Health/debug check |
| `GET` | `/games/active-player` | Query: `game_id` | `0 \| 1` | Health/debug check |
| `GET` | `/games/full-state` | Query: `game_id` | Raw Rust `GameState` JSON | Debug State Inspector drawer only |

### 3.2 Exact TypeScript Wire Types (`src/lib/api/types.ts`)
```ts
export type PlayerId = 0 | 1;

export type Phase = 'NotStarted' | 'PreFlop' | 'Flop' | 'Showdown';

export type Suit = 'Clubs' | 'Diamonds' | 'Hearts' | 'Spades';

export type Rank =
  | 'Two' | 'Three' | 'Four' | 'Five' | 'Six' | 'Seven'
  | 'Eight' | 'Nine' | 'Ten' | 'Jack' | 'Queen' | 'King' | 'Ace';

export type PowerUp =
  | 'IncreaseRank'
  | 'DecreaseRank'
  | 'AutoAce'
  | 'PocketPair'
  | 'ReDeal';

export type ActionName = 'fold' | 'check_or_call' | 'bet';

/** Rust serde format of Action inside PlayerPublicInfo.last_action */
export type WireAction = 'Fold' | 'CheckOrCall' | { Bet: number };

export interface PlayingCard {
  rank: Rank;
  suit: Suit;
}

export interface Hand {
  playing_cards: [PlayingCard, PlayingCard];
  power_up: PowerUp | null;
}

export interface PlayerPublicInfo {
  name: string;
  chips: number;
  current_bet: number;
  last_action: WireAction | null;
}

/** Rust serde format of HandRank (numeric rank values: 2..14, where 14 = Ace) */
export type HandRank =
  | { HighCard: [number, number, number, number, number] }
  | { Pair: [number, number, number, number] }
  | { TwoPair: [number, number, number] }
  | { ThreeOfAKind: [number, number, number] }
  | { Straight: number }
  | { Flush: [number, number, number, number, number] }
  | { FullHouse: [number, number] }
  | { FourOfAKind: [number, number] }
  | { StraightFlush: number }
  | { FiveOfAKind: number };

/** Rust serde format of ShowdownResult */
export type ShowdownResult = { Winner: PlayerId } | 'SplitPot';

export interface ShowdownSummary {
  result: ShowdownResult;
  pot: number;
  hands: [Hand, Hand];
  hand_ranks: [HandRank, HandRank];
  community_cards: PlayingCard[];
  played_power_ups: [PowerUp | null, PowerUp | null];
}

export interface PlayerViewResponse {
  round: number;
  phase: Phase;
  community_cards: PlayingCard[] | null;
  pot: number;
  active_player: PlayerId;
  your_hand: Hand | null;
  opponent_hand: Hand | null;
  played_power_ups: [PowerUp | null, PowerUp | null];
  players: [PlayerPublicInfo, PlayerPublicInfo];
  game_winner: PlayerId | null;
  last_showdown: ShowdownSummary | null;
}

export interface CreateNewGameRequest {
  player_1_name: string;
  player_2_name: string;
}

export interface PlayerActionRequest {
  action: ActionName;
  bet_size?: 1 | 2 | null;
  use_power_up?: boolean;
  card_chosen_idx?: 0 | 1 | null;
}

export interface TurnResponse {
  requested_player_view: PlayerViewResponse;
  other_player_view: PlayerViewResponse;
  result_text: string;
}

export interface ShowdownResponse {
  player_0_view: PlayerViewResponse;
  player_1_view: PlayerViewResponse;
  result: ShowdownResult;
}
```

### 3.3 Critical Engine & API Edge Cases to Handle Explicitly
1. **Two-Step Showdown:** When the second player completes Flop betting, `POST /games/player-action` advances `phase` to `"Showdown"`, deals Turn + River (5 `community_cards`), reveals `opponent_hand`, and populates `played_power_ups`. It does **not** award the pot until `POST /games/resolve-showdown` is called (which evaluates `hand_ranks`, awards chips, sets `last_showdown`, clears `your_hand`/`opponent_hand`, and resets `phase` to `"NotStarted"`).
2. **Duplicate Cards & Five of a Kind:** Power-ups (`IncreaseRank`, `DecreaseRank`, `AutoAce`) can produce identical duplicate cards (e.g., two `Ace of Spades`). **Never key Svelte `{#each}` loops by `${card.rank}-${card.suit}`** — always key by slot index (`(idx)`).
3. **Power-Up Mutation & Slot Reordering:** On Flop submit with `use_power_up: true`, the Rust engine mutates `playing_cards` immediately and returns the mutated hand in `requested_player_view.your_hand` (with `power_up: null`). Note that `use_power` places the modified/drawn card at index `0` and the untouched card at index `1`.
4. **Power-Up Edge Cases:**
   - `IncreaseRank` on an `Ace` stays `Ace` (no wrap-around).
   - `DecreaseRank` on a `Two` stays `Two` (no wrap-around).
   - `AutoAce` on an `Ace` stays `Ace`.
   - `PocketPair` swaps the *other* hole card with the first matching-rank card in the deck; if none remain in the deck, the hand stays unchanged (the UI should inform the player via the Power-Up Glimpse or Showdown badge if no swap occurred).
   - `ReDeal` **must** send `card_chosen_idx: null` (sending `0` or `1` returns HTTP `400`). All other 4 power-ups **must** send `card_chosen_idx: 0` or `1`.
5. **Fold Path Cleanup:** Folding immediately refunds any uncalled bet, awards the pot, sets `phase: "NotStarted"`, clears hands, and sets `last_showdown: null`. Before calling `/player-action` with `fold`, the store MUST snapshot the current `pot` and player chip counts so it can display an explicit Fold Summary Banner (e.g. `"Alice folded — Bob wins 4 chips!"`) rather than abruptly showing an empty table.
6. **`/next-hand` Single-View Response:** `POST /games/next-hand` only returns the active player's `PlayerViewResponse`. Immediately after `/next-hand` resolves, fetch `GET /games/player-view?game_id={id}&player_id={1 - active}` so the frontend always holds fresh `[view0, view1]` for instant Hotseat ↔ Splitscreen toggling!
7. **Short-Stack / All-In Betting:**
   - If `me.chips === 0`: disable `Bet 1` and `Bet 2` (player can still `Check`/`Call` for 0 or `Fold`).
   - If `me.chips === 1` and `opponent.current_bet === 0`: `Bet 1` is labeled **`All-In (1)`**; disable `Bet 2` to prevent confusing over-bet clicks.
   - If `opponent.current_bet > 0`: disable `Bet 1` and `Bet 2` (raising is prohibited). Label `check_or_call` as **`Call ${opponent.current_bet}`**, or **`All-In Call (${me.chips})`** if `me.chips < opponent.current_bet`.
8. **Chip Conservation Check:** At all times, `players[0].chips + players[1].chips + pot + players[0].current_bet + players[1].current_bet === 30`. Display this live verification in the Debug Inspector!
9. **API Error Matrix:** Gracefully surface HTTP `400` (Rust `ValueError` `{ detail }`), `404` (game missing — offer removal from Recent Games), `409` (invalid showdown phase), `422` (validation/overflow), and network offline errors as non-blocking toast notifications + inline retry banner if backend is unreachable.

---

## 4. Visual Identity & Design System — "Carbon Table & High-Voltage Cyan"

Inspired by Concept C: dark matte slate carbon felt, kinetic electric-cyan & fiery-crimson arcade typography, sharp bone-white cel-shaded cards, and dark circuit-etched plasma-lime Power-Up cards.

### 4.1 Color Tokens (`src/app.css` `@theme`)
| Token | Hex | Usage |
| --- | --- | --- |
| `--color-bg-void` | `#090C11` | Outer app frame, drawer backdrops |
| `--color-bg-table` | `#0E1117` | Matte carbon tabletop base |
| `--color-bg-table-glow` | `#19202E` | Subtle radial tabletop spotlight + subtle geometric dot/hex weave |
| `--color-bg-panel` | `#141923` | HUD bars, player docks, settings/help drawers |
| `--color-bg-panel-elevated` | `#1C2333` | Elevated buttons, cards, badges |
| `--color-border-subtle` | `#263042` | Default hairline borders & dividers |
| `--color-accent-cyan` | `#22D3EE` | Primary brand accent, active player glow, Check/Call, selected target ring |
| `--color-accent-crimson` | `#EF4444` | Secondary brand accent, Fold, Bet aggression highlights, Hearts/Diamonds |
| `--color-accent-lime` | `#A3E635` | **Power-Up signature color** (circuit traces, armed pulse, Five of a Kind badge) |
| `--color-accent-gold` | `#FACC15` | Pot chips, winner highlight, trophy callouts |
| `--color-text-primary` | `#F4F6FA` | Primary labels, headlines, player names |
| `--color-text-muted` | `#94A3B8` | Secondary captions, inactive player state, rules body |
| `--color-card-face` | `#F4F6FA` | Playing card bone-white face stock |
| `--color-suit-black` | `#111827` | Spades & Clubs ink on bone-white card face |
| `--color-suit-red` | `#E11D48` | Hearts & Diamonds ink on bone-white card face |

### 4.2 Typography
- **Display / Arcade Headings & Banners:** `'Chakra Petch', 'Russo One', system-ui, sans-serif` (bold/700, slight italic tilt on hero callouts like `SHOWDOWN!` and `FIVE OF A KIND!`).
- **UI & Rules Prose:** `'Space Grotesk', 'Inter', system-ui, sans-serif` (clean, legible neo-grotesk).
- **Tabular Numbers & Code/Debug JSON:** `'JetBrains Mono', ui-monospace, monospace` with `font-variant-numeric: tabular-nums` on every chip counter, pot total, and bet pill so digits never jitter.

### 4.3 Tactile Surfaces & Lightweight Motion Rules
- **Hard-edge arcade polish:** Use crisp `1px`–`2px` borders, subtle colored box-shadows on active elements (`0 0 0 2px #22D3EE, 0 8px 24px -8px rgba(34, 211, 238, 0.35)`), and clean graphic drop-shadows (`0 4px 0 rgba(0, 0, 0, 0.45)`) on primary action buttons.
- **Lightweight animations only:**
  - Card hover lift (`translateY(-6px)`, `150ms ease-out`).
  - Card reveal flip (clean CSS 3D `rotateY(180deg)` over `240ms ease-out`).
  - Armed Power-Up subtle lime border pulse (`1.6s ease-in-out infinite`).
  - Drawer slide-in (`200ms ease-out`) and modal fade-scale (`160ms ease-out`).
  - Respect `@media (prefers-reduced-motion: reduce)` globally by disabling transforms/flips in favor of crisp fades.

---

## 5. Hybrid AI Card Deck & Asset Production Plan

To keep visual quality sky-high while guaranteeing razor-sharp legibility at both Hotseat and Splitscreen card sizes, v1 uses a **Hybrid Card System**:

### 5.1 Unified Card Chrome Architecture
- Every playing card uses a shared `PlayingCard.svelte` frame (`aspect-[5/7]`, `#F4F6FA` bone-white face, crisp rounded corners, subtle inner border, bold top-left & inverted bottom-right rank + suit corner indices).
- **Number Cards (`2`–`10`):** Rendered purely via clean, crisp geometric SVG pip layouts matching the Carbon Voltage cel-shaded aesthetic. Zero image loading delay, infinite resolution.
- **Court & Ace Cards (`J`, `Q`, `K`, `A` — 16 assets):** Render the same crisp vector corner indices, with an **AI-generated neo-pop cel-shaded center illustration medallion** framed neatly inside the card body.
- **Power-Up Cards (5 assets):** Full-bleed dark matte obsidian cards (`#111722`) with circuit-etched `#A3E635` plasma-lime art, distinct neon center emblem, title strip, and concise 1-line summary.
- **Graceful Dev Fallback:** Until the AI PNG assets are generated and dropped into `public/assets/`, every component renders a clean, stylized SVG fallback (circuit icon for Power-Ups, bold crowned suit emblem for Court cards, geometric crest for Card Back, typographic wordmark for Logo) so frontend development is never blocked.

### 5.2 Complete Asset Manifest (23 Generated Files)
| Asset Path | Count | Target Aspect | Role |
| --- | --- | --- | --- |
| `public/assets/logo.png` | 1 | `16:9` (cropped/transparent) | Title screen hero logo & compact TopBar mark |
| `public/assets/card-back.png` | 1 | `5:7` | Face-down hole cards, masked hands, undealt deck stack |
| `public/assets/powerups/increase-rank.png` | 1 | `5:7` | Power-Up: **Increase Rank** (+1 rank) |
| `public/assets/powerups/decrease-rank.png` | 1 | `5:7` | Power-Up: **Decrease Rank** (-1 rank) |
| `public/assets/powerups/auto-ace.png` | 1 | `5:7` | Power-Up: **Auto-Ace** (upgrade card to Ace) |
| `public/assets/powerups/pocket-pair.png` | 1 | `5:7` | Power-Up: **Pocket Pair** (match rank from deck) |
| `public/assets/powerups/re-deal.png` | 1 | `5:7` | Power-Up: **Re-Deal** (draw 2 fresh hole cards) |
| `public/assets/court/{jack,queen,king,ace}-{spades,hearts,diamonds,clubs}.png` | 16 | `3:4` (inner medallion) | Center artwork for all 16 J/Q/K/A playing cards |

### 5.3 AI Art Style Bible & Ready-to-Run Prompt Pack
Use the **Master Style Prefix** on every generation call so the entire deck feels authored by one illustrator:

> **Master Style Prefix (Carbon Voltage):**  
> `Flat cel-shaded neo-pop indie arcade game illustration, bold crisp black ink outlines, sharp angular graphic silhouettes, high contrast, subtle halftone/vector sheen, clean centered composition, no text or corner numbers unless specified.`

- **Logo (`logo.png`):**  
  `Punchy modern indie-arcade game wordmark reading "POWERUP POKER" in bold angular italicized typography: "POWER" in crisp white, "UP" in fiery crimson (#EF4444), "POKER" in electric cyan (#22D3EE), thick black outlines and cyan rim glow, accompanied on the right by a kinetic tilted lightning-bolt spade piercing a neon cyan-and-crimson poker chip. Isolated cleanly on a solid dark matte slate background (#0E1117) for easy background removal.`
- **Card Back (`card-back.png`):**  
  `[Master Style Prefix] Symmetrical playing card back design on matte dark charcoal slate (#0E1117). Intricate geometric circuit-board filigree in plasma lime (#A3E635) and electric cyan (#22D3EE) radiating from a central stylized lightning-bolt spade emblem, crisp inner border frame, clean vertical 5:7 playing card proportions.`
- **Power-Up Cards (`powerups/*.png` — dark `#0E1117` background, plasma-lime `#A3E635` circuit borders, centered icon):**
  1. `increase-rank.png`: `[Master Style Prefix] Dark circuit-etched arcade power-up card art on #0E1117 slate with glowing plasma-lime (#A3E635) PCB traces framing a radiant upward-surging golden-lime chevron arrow supercharging a glowing playing card silhouette with electric cyan sparks.`
  2. `decrease-rank.png`: `[Master Style Prefix] Dark circuit-etched arcade power-up card art on #0E1117 slate with plasma-lime (#A3E635) and fiery crimson (#EF4444) PCB traces framing a sharp downward-striking neon lightning wedge shaving down a glowing playing card silhouette.`
  3. `auto-ace.png`: `[Master Style Prefix] Dark circuit-etched arcade power-up card art on #0E1117 slate with glowing plasma-lime (#A3E635) and electric cyan (#22D3EE) circuit lines framing a blazing holographic crowned Ace emblem crackling with high-voltage energy.`
  4. `pocket-pair.png`: `[Master Style Prefix] Dark circuit-etched arcade power-up card art on #0E1117 slate with glowing plasma-lime (#A3E635) circuit lines framing twin synchronized mirrored glowing cards locked together by an electric cyan magnetic energy arc.`
  5. `re-deal.png`: `[Master Style Prefix] Dark circuit-etched arcade power-up card art on #0E1117 slate with glowing plasma-lime (#A3E635) circuit lines framing two swirling dynamic neon arrows cycling two fresh cards out of an electrified cyber-deck.`
- **Court & Ace Medallions (`court/{rank}-{suit}.png` — crisp `#F4F6FA` bone-white background):**
  - **Template for J / Q / K:** `[Master Style Prefix] Vertical 3:4 playing card center portrait on solid bone-white (#F4F6FA) background: futuristic street-arcade [Jack / Queen / King] of [Suit], wearing sleek dark charcoal-and-[suit accent: electric cyan for Spades/Clubs, fiery crimson for Hearts/Diamonds] stylized royal attire with a glowing neon [suit symbol] emblem, dynamic confident pose, bold graphic shapes, clean edges with breathing room around margins.`
  - **Template for Aces (`ace-{suit}.png`):** `[Master Style Prefix] Vertical 3:4 playing card centerpiece on solid bone-white (#F4F6FA) background: iconic oversized ornamental [Suit] symbol styled with sleek dark obsidian geometric facets and crackling [electric cyan for Spades/Clubs, fiery crimson for Hearts/Diamonds] high-voltage arcade energy accents, crisp graphic symmetry.`

---

## 6. Screens, Modes & UI Layouts

### 6.1 Title / Lobby Screen (`LobbyScreen.svelte`)
- **Hero:** Centered **PowerUp Poker** Carbon Voltage logo + compact tagline (`"2-Player High-Voltage Hold'em • 2 Rounds • 5 Power-Ups"`).
- **New Match Card:**
  - Player 1 Name input (default: `"Player 1"`, max 20 chars) & Player 2 Name input (default: `"Player 2"`, max 20 chars).
  - Starting Mode segmented toggle: **Hotseat** (Single Screen) | **Splitscreen** (Side-by-Side).
  - Primary CTA: **`Deal First Hand`** (`POST /games/new-game` → immediately calls `POST /games/next-hand` + secondary `GET /games/player-view` → enters Table!).
- **Resume Recent Local Games:**
  - Stored in `localStorage` (`pup.recentGames`, max 8 entries).
  - Each row shows: `P1 vs P2`, Round #, Chip Score (`18 – 12`), status badge (`In Progress` / `Finished`), relative timestamp, **`Resume`** button, and delete (`×`) button.
  - On `Resume`, calls `GET /games/player-view` for both players; if `404` (e.g., `local.db` was wiped), notifies the user cleanly and removes the stale entry.
- **Footer Quick Links:** Open **Help / Rules (`?`)** and **Settings** directly from the Lobby, plus a tiny backend connection dot (green if reachable, amber/red with hint `uv run fastapi dev src/powerup_poker_2/api.py` if offline).

### 6.2 Persistent Top Utility Bar (`TopBar.svelte`)
Compact single-row header (`56px` height) across the top of the table:
- **Left:** Mini Carbon Voltage wordmark (clicks confirm return to Lobby) + Match badge (`ROUND 3 • FLOP`).
- **Center:** **Live Mode Switcher** segmented pill (`Hotseat` | `Splitscreen`) — switches renderer immediately using the live `[view0, view1]` state with zero API reset!
- **Right:** Icon buttons with tooltips:
  - **Action Feed** (with unread dot/count)
  - **Help / Rules** (`?`)
  - **Settings** (gear)
  - **Debug Inspector** (`{}` — visible when enabled in Settings)

### 6.3 Hotseat Mode (`HotseatTable.svelte`)
Designed for two players sharing one laptop/screen with effortless turn handoffs:
```text
┌─────────────────────────────────────────────────────────────────────────┐
│ [POWERUP POKER]   ROUND 3 • FLOP   [ Hotseat | Splitscreen ]  [Log][?][⚙]│
├─────────────────────────────────────────────────────────────────────────┤
│  OPPONENT: Bob   ● 14 chips   Bet: 2   Last: Bet 2     [🂠][🂠]  [⚡?]   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│              POT: 6 CHIPS       (First to act: Alice)                   │
│           [ 7♦ ]  [ K♠ ]  [ 3♣ ]  [ ░░ ]  [ ░░ ]                        │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│  ACTIVE: Alice   ● 12 chips   Bet: 0                                    │
│      [ K♥ ]  [ 9♠ ]       │     [ ⚡ AUTO-ACE (Click to Arm) ]          │
│                                                                         │
│      [ Fold (F) ]      [ Call 2 (C) ]      (Bet disabled: facing bet)   │
└─────────────────────────────────────────────────────────────────────────┘
```
- **Lightweight Table-Visible Privacy Curtain (`PrivacyCurtain.svelte`):**
  - Between turns in Hotseat, the **community board, pot, chip stacks, and last action pills stay visible**, while the active player's bottom dock flips/masks the 2 hole cards + Power-Up card face-down behind a crisp translucent slate overlay:
    - **`Pass to [Next Player Name]`**
    - **`Click or press Space to Reveal Hand`**
  - Also shows a clean 1-line recap of what just happened (e.g., `"Alice bet 2 chips"` or `"Flop dealt! Alice acts first"`).
- **Post-Power-Up Glimpse (`PowerUpGlimpse.svelte`, toggleable in Settings, default ON):**
  - If Player A activates a Power-Up on the Flop and it is *not* immediately advancing to Showdown (i.e., Player B still has to act):
    - Briefly display Player A's **mutated hole cards** from `requested_player_view.your_hand` with an arcade lime callout: e.g. **`⚡ Re-Deal Activated! New Hand: A♥ 9♣`** (or for `PocketPair`, clearly state whether a match was drawn or no matching rank remained in the deck).
    - Primary button: **`Hide & Pass to [Player B] (Space)`** → engages the Privacy Curtain.
  - If the Power-Up was played by the *second* actor on the Flop, the game moves straight to `Showdown`, so skip the private glimpse and go straight into the Choreographed Showdown Reveal!

### 6.4 Splitscreen Mode (`SplitscreenTable.svelte`)
Designed for side-by-side playtesting, couch play, or dual-perspective viewing:
```text
┌─────────────────────────────────────────────────────────────────────────┐
│ [POWERUP POKER]   ROUND 3 • FLOP   [ Hotseat | Splitscreen ]  [Log][?][⚙]│
├─────────────────────────────────────────────────────────────────────────┤
│                     POT: 6 CHIPS  •  Alice's Turn                       │
│                [ 7♦ ]  [ K♠ ]  [ 3♣ ]  [ ░░ ]  [ ░░ ]                   │
├───────────────────────────────────┬─────────────────────────────────────┤
│  ◀ ALICE (ACTIVE)     ● 12 chips  │  BOB (WAITING)         ● 14 chips   │
│  Bet: 0  •  Last: —               │  Bet: 2  •  Last: Bet 2             │
│                                   │                                     │
│   [ K♥ ] [ 9♠ ]   [ ⚡ AUTO-ACE ] │   [ A♦ ] [ 4♣ ]   [ ⚡ RE-DEAL ]    │
│                                   │   (or face-down if Mask enabled)    │
│  [ Fold ]  [ Call 2 ]             │  Waiting for Alice to act...        │
└───────────────────────────────────┴─────────────────────────────────────┘
```
- **Left Panel = Player 0**, **Right Panel = Player 1**; shared Community Board + Pot sit prominently across the top center.
- Active side receives an **Electric Cyan border highlight** and live ActionBar; inactive side subtly dims (`opacity-75`), locks controls, and displays `"Waiting for [Active]..."`.
- **Optional Privacy:** When Settings → **"Mask Inactive Hand in Splitscreen"** is enabled, the inactive player's hole cards & Power-Up render face-down (`CardBack`).
- **No Handoff Curtain:** Turns alternate seamlessly without a blocking curtain in Splitscreen.

### 6.5 Match Victory Modal (`VictoryModal.svelte`)
Shown automatically when `game_winner !== null` (`0` or `1`, meaning one player reached 30 chips and the other hit 0):
- High-contrast Gold + Cyan victory header: **`🏆 [Winner Name] WINS THE MATCH!`** (`30 – 0 chips`).
- **Session Stats Grid** (tracked client-side during the match):
  - Total Hands Played
  - Showdowns Won vs. Fold Wins (per player)
  - Power-Ups Used (per player)
  - Best Hand Made (formatted `HandRank` string, e.g. `"Four of a Kind — Queens"`)
- Actions: **`Rematch`** (creates new game with same names & mode and deals Hand 1) | **`Back to Lobby`**.

---

## 7. Core Interactive Flows & State Machine

### 7.1 Frontend UI State Machine (`gameStore.svelte.ts`)
```text
LOBBY
  │ (Start New Game / Resume)
  ▼
HAND_IDLE (phase === "NotStarted", no active summary)
  │ (POST /games/next-hand + GET /games/player-view for inactive)
  ▼
HOTSEAT_CURTAIN ◄──────────────────────────┐ (Hotseat only, on active_player switch)
  │ (Click / Space)                        │
  ▼                                        │
PLAYER_TURN (PreFlop or Flop)              │
  ├─► Fold ───────────────────────────► FOLD_SUMMARY ──► (Deal Next Hand / MATCH_OVER)
  ├─► Check/Call or Bet (NextPlayer/Flop) ─┤
  │     └─► if Hotseat + PowerUp used + Glimpse ON ──► POWERUP_GLIMPSE ──► HOTSEAT_CURTAIN
  │     └─► if Splitscreen ──► PLAYER_TURN (other side immediately active)
  └─► Final Flop action (phase === "Showdown")
        ▼
  SHOWDOWN_REVEAL (Turn + River flip, hands & played_power_ups revealed, ~700ms beat, skippable)
        │ (Auto-call POST /games/resolve-showdown)
        ▼
  SHOWDOWN_SUMMARY (HandRanks, Winner/SplitPot, chip delta, "Deal Next Hand" button)
        │ (if game_winner !== null)
        ▼
  MATCH_OVER (VictoryModal)
```

### 7.2 Power-Up Activation & Live Preview Flow (Flop Only)
1. **Pre-Flop:** The Power-Up card is visible to its owner in a muted/locked state with a subtle badge: **`Unlocks on Flop`**. Clicking it gently pulses the badge (no error spam).
2. **Flop:** The Power-Up card lights up with its **Plasma-Lime (`#A3E635`) circuit border** and hover cue **`Click to Arm (P)`**.
3. **Arming:**
   - Clicking the Power-Up toggles `armed = true`.
   - **If `ReDeal`:** Immediately ready (`cardChosenIdx = null`). Banner reads: **`⚡ Re-Deal Armed — Will draw 2 fresh hole cards with your action`**.
   - **If `IncreaseRank | DecreaseRank | AutoAce | PocketPair`:** Both hole cards display pulsing cyan target rings (`Choose Target Card: 1 or 2`). Clicking hole card `0` or `1` sets `cardChosenIdx` and renders a **Live Preview Pill** directly above the Action Bar:
     - `IncreaseRank`: `K♠ → A♠` *(or amber note: `A♠ → A♠ (already Ace — no effect)`)*
     - `DecreaseRank`: `4♥ → 3♥` *(or amber note: `2♥ → 2♥ (already Two — no effect)`)*
     - `AutoAce`: `7♦ → A♦` *(or amber note: `A♦ → A♦ (already Ace — no effect)`)*
     - `PocketPair`: `Keep Q♣ • Swap 9♠ for a Q from deck (if available)`
4. **Submitting:**
   - If `armed && powerUp !== 'ReDeal' && cardChosenIdx === null`, non-fold action buttons show a soft hint **`Select a hole card first`** (or clicking a hole card auto-enables them).
   - Action buttons reflect the armed combo: e.g., **`⚡ Check + Auto-Ace`** or **`⚡ Bet 2 + Re-Deal`**.
   - **`Fold`** remains clickable at all times; clicking `Fold` automatically disarms the Power-Up (since the Rust engine forbids Power-Up + Fold) and submits `{ action: "fold", use_power_up: false }`.

### 7.3 Choreographed 2-Step Showdown Sequence
When `TurnResponse` returns `phase === "Showdown"`:
1. **Beat 1 (0ms – 700ms, skippable with Click / `Space`):**
   - Flip the 4th & 5th community cards (Turn + River) face-up with a crisp 200ms stagger (`cardFlip` SFX).
   - Flip both players' hole cards face-up.
   - If `played_power_ups[0]` or `played_power_ups[1]` is non-null, animate a bright Plasma-Lime **Power-Up Reveal Pill** above that player's hand (`⚡ Used Auto-Ace!`, `⚡ Used Pocket Pair!`, etc.) with `powerUpChime` SFX.
2. **Beat 2 (auto-triggered at ~700ms, or immediately on skip):**
   - Call `POST /games/resolve-showdown?game_id={id}`.
   - Store `ShowdownResponse` (`player_0_view`, `player_1_view`, `result`) and read `last_showdown`.
3. **Beat 3 (Showdown Summary Banner):**
   - Display both players' evaluated hands via the `HandRank` formatter (e.g., `Alice: Full House (Kings full of 7s)` vs. `Bob: Two Pair (Aces & 7s)`).
   - Highlight the winner in Arcade Gold (`#FACC15`) — or special **Plasma-Lime + Gold** celebration if someone hit **Five of a Kind**! — play `winDing` SFX, and show chip gain (`+6 chips` or `Split Pot: +3 each`).
   - Show primary CTA: **`Deal Next Hand (Space)`** (or **`View Match Results (Space)`** if `game_winner !== null`).

### 7.4 `HandRank` Human-Readable Formatter (`src/lib/rules/poker.ts`)
Map numeric ranks `2..14` → `2..10, J, Q, K, A` (singular/plural names like `Ace`/`Aces`, `Six`/`Sixes`):

| Wire Variant | Formatted Display Label | Special Styling |
| --- | --- | --- |
| `{ FiveOfAKind: r }` | `Five of a Kind — {Plural(r)}!` | Plasma-Lime + Gold glow badge |
| `{ StraightFlush: 14 }` | `Royal Flush!` | Gold glow badge |
| `{ StraightFlush: hi }` | `Straight Flush — {Rank(hi)} High` | Cyan/Gold badge |
| `{ FourOfAKind: [q, k] }` | `Four of a Kind — {Plural(q)} ({Rank(k)} kicker)` | Standard highlight |
| `{ FullHouse: [t, p] }` | `Full House — {Plural(t)} full of {Plural(p)}` | Standard highlight |
| `{ Flush: [r1..r5] }` | `Flush — {Rank(r1)} High` | Standard highlight |
| `{ Straight: 5 }` | `Straight — 5 High (Wheel)` | Standard highlight |
| `{ Straight: hi }` | `Straight — {Rank(hi)} High` | Standard highlight |
| `{ ThreeOfAKind: [t, k1, k2] }` | `Three of a Kind — {Plural(t)}` | Standard highlight |
| `{ TwoPair: [p1, p2, k] }` | `Two Pair — {Plural(p1)} & {Plural(p2)}` | Standard highlight |
| `{ Pair: [p, k1, k2, k3] }` | `Pair of {Plural(p)}` | Standard highlight |
| `{ HighCard: [r1..r5] }` | `High Card — {Rank(r1)}` | Muted badge |

---

## 8. Companion Panes & Features

### 8.1 Settings Pane (`SettingsDrawer.svelte`)
Slide-over drawer from the right; all settings persist immediately to `localStorage` (`pup.settings`):
1. **Play Mode & Privacy**
   - **View Mode:** `Hotseat` | `Splitscreen` (live toggle).
   - **Mask Inactive Hand (Splitscreen):** Toggle (default `false`). When `true`, hides the waiting player's hole cards & Power-Up.
   - **Post-Power-Up Glimpse (Hotseat):** Toggle (default `true`). Shows mutated cards briefly to the acting player before locking the handoff curtain.
2. **Audio Controls**
   - **Sound Effects:** Mute/Unmute toggle (default `true` / unmuted).
   - **Master Volume:** Slider `0%` – `100%` (default `60%`) with a tiny **`Test`** chime button.
3. **Developer & Connection**
   - **API Base URL:** Text input (default `"/api"`), plus **`Test Connection`** status pill and **`Reset`** button.
   - **Debug State Inspector:** Toggle (default `false`) — reveals the `{}` Debug Drawer toggle in the Top Bar.

### 8.2 Help Pane (`HelpModal.svelte`)
Accessible centered modal (`max-w-3xl`, scrollable content, `Esc` / backdrop click to close, opened via `?` key or Top Bar icon) with **4 tabs**:

1. **Tab 1 — Full Game Rules** (authoritative adaptation of `rules.md`):
   - **At-a-Glance Strip:** 2 Players • 15 Starting Chips • 1-Chip Ante • 2 Betting Rounds • Max 2 Chips/Round • No Raising • Max Pot 10 Chips.
   - **Structure of a Hand:** Ante & Deal (2 hole cards + 1 Power-Up) → Pre-Flop Betting (alternating first-to-act) → 3-Card Flop + Post-Flop Betting (Power-Up window!) → Automatic Turn & River → Showdown.
   - **Betting & All-In Rules:** Check, Bet 1, or Bet 2 if no bet exists; Call or Fold once opponent bets (no raising); short-stack calls/bets go all-in and refund uncalled chips.
   - **Power-Up Rules:** Usable only post-flop alongside a non-fold action; revealed to opponent at Showdown (stays secret if hand ends pre-flop or by fold).
   - **Winning the Match:** Play continues until one player wins all 30 chips.
2. **Tab 2 — Power-Up Codex:**
   - Displays all **5 Power-Ups** in clean cards with their artwork/icon, exact count in the 20-card Power-Up deck (rebuilt & reshuffled every hand), targeting requirement, and edge cases:
     - **Increase Rank (`5 / 20`)** — Target 1 hole card. Rank +1 (King → Ace; Ace stays Ace). Same suit.
     - **Decrease Rank (`5 / 20`)** — Target 1 hole card. Rank -1 (Ace → King; Two stays Two). Same suit.
     - **Auto-Ace (`2 / 20`)** — Target 1 hole card. Upgrades rank straight to Ace (same suit).
     - **Pocket Pair (`2 / 20`)** — Target 1 hole card to keep. Swaps your *other* hole card with the first matching-rank card remaining in the deck (different suit). If none remain in the deck, your hand stays unchanged.
     - **Re-Deal (`6 / 20`)** — No card target. Discards both hole cards and draws 2 new cards from the top of the deck.
3. **Tab 3 — Hand Rankings:**
   - Complete 10-tier vertical ladder with mini visual card previews, highlighting **#1 Five of a Kind** (possible via rank-mutating Power-Ups; beats Royal/Straight Flush!) and calling out the **A-2-3-4-5 Five-High Wheel Straight**.
4. **Tab 4 — Keyboard Shortcuts:**
   - Clean keycap reference table matching Section 10.

### 8.3 Collapsible Action & Hand Feed (`ActionFeedDrawer.svelte`)
- Compact right-side slide-over drawer (or optional docked panel on ultra-wide monitors) listing chronological events for the active `game_id`, grouped by **Round #**:
  - Hand start & antes posted (`Round 3 — Alice & Bob ante 1 chip. Alice acts first.`)
  - Every betting action (`Alice bet 2`, `Bob called 2`)
  - Phase transitions (`Flop: 7♦ K♠ 3♣`)
  - Fold outcomes (`Bob folded — Alice wins 4 chips`)
  - Showdown summaries (`Showdown: Alice (Two Pair) beat Bob (Pair) — +6 chips • Power-Ups: Alice used Auto-Ace`)
- Persisted per `game_id` in `localStorage` so resuming a match preserves its play-by-play log.

### 8.4 Debug State Inspector Drawer (`DebugInspectorDrawer.svelte`)
- Visible only when enabled in Settings (zero clutter during normal play).
- Calls `GET /games/full-state?game_id={id}` whenever opened or refreshed (with an **"Auto-refresh on turn"** checkbox).
- Displays:
  - Quick metadata bar: `game_id` (one-click Copy), `round`, `phase`, `active_player`, `acts_first_this_hand`.
  - **Chip Conservation Indicator:** `P0 + P1 + Pot + Bets = 30 / 30 ✓` (turns crimson if ever violated).
  - Remaining `card_deck.cards.length` and `power_up_deck.cards.length`.
  - Formatted, scrollable raw JSON payload with a **Copy JSON** button.

---

## 9. Ultra-Lightweight Web Audio SFX (`src/lib/audio/sfx.ts`)

Zero audio files, zero third-party sound libraries. A single lazy-initialized `AudioContext` (unlocked on first click/keypress) synthesizes **4 crisp, subtle arcade-tabletop cues**, scaled by `settings.sfxVolume` and silenced when `settings.sfxMuted`:

| Sound Key | Trigger | Synthesis Recipe |
| --- | --- | --- |
| `cardFlip` | Dealing cards, Flop/Turn/River flip, curtain reveal | Short filtered white-noise burst (`45ms`, highpass `1.8kHz`, quick exponential decay) |
| `chipClick` | Bet 1, Bet 2, Check/Call, ante post | Crisp dual-sine/triangle clack (`1800Hz` + `2900Hz`, `35ms` snappy envelope) |
| `powerUpChime` | Arming a Power-Up or revealing a played Power-Up at Showdown | Rising 2-note electric synth chirp (`520Hz → 780Hz`, triangle wave, `120ms`) |
| `winDing` | Showdown winner / Fold pot win / Match victory | Bright 3-note major arpeggio (`C5 → E5 → G5`, soft triangle wave, `260ms`) |

---

## 10. Keyboard Shortcuts & Accessibility

Shortcuts are active on the Table screen and automatically ignored while focus is inside an `<input>`, `<textarea>`, or open modal (except `Esc`):

| Key | Action |
| --- | --- |
| `F` | Fold (active player) |
| `C` | Check or Call (active player) |
| `1` | Bet 1 chip (when legal) |
| `2` | Bet 2 chips (when legal) |
| `P` | Toggle / Arm Power-Up (Flop only) |
| `Q` / `W` | Select Hole Card 1 (`idx 0`) or Hole Card 2 (`idx 1`) when Power-Up is armed |
| `Space` / `Enter` | Reveal Hotseat curtain / Dismiss Power-Up Glimpse / Skip Showdown beat / Deal Next Hand |
| `M` | Toggle Hotseat ↔ Splitscreen mode |
| `?` | Toggle Help Pane |
| `,` | Toggle Settings Pane |
| `Esc` | Disarm Power-Up, or close active Drawer / Modal |

**Accessibility Baseline:**
- Every playing card carries an explicit `aria-label` (e.g., `"King of Spades"`, `"Hidden opponent card"`, `"Auto-Ace power-up card"`).
- All modals and drawers trap keyboard focus and return focus to the triggering button on close.
- Color is never the sole carrier of meaning (active player, armed state, and suit identity always pair color with icons/text labels).

---

## 11. Implementation Roadmap (Milestone Checklist)

### Phase 1 — Repo Scaffold & Typed API Layer
- [ ] Initialize `../powerup-poker-frontend` with Vite + Svelte 5 + TypeScript + Tailwind CSS v4.
- [ ] Configure Vite `/api` proxy → `http://127.0.0.1:8000` and Carbon Voltage `@theme` tokens in `src/app.css`.
- [ ] Implement `src/lib/api/types.ts`, `src/lib/api/client.ts`, and `src/lib/rules/poker.ts` (action guards, power-up previews, `HandRank` formatter) + unit tests.

### Phase 2 — State Machine, Lobby & Dual-Mode Table
- [ ] Implement `settingsStore`, `historyStore`, and `gameStore` (managing synchronized `[view0, view1]`, turn transitions, and `localStorage` persistence).
- [ ] Build `LobbyScreen` (new game form, recent games resume, backend connection status) and `TopBar` (with live Hotseat ↔ Splitscreen toggle).
- [ ] Build unified `PlayingCard`, `PowerUpCard`, and `CardBack` components with crisp SVG number pips and styled SVG fallbacks for AI art slots.
- [ ] Build `HotseatTable` (with lightweight table-visible `PrivacyCurtain`) and `SplitscreenTable` (with optional `Mask Inactive Hand`).

### Phase 3 — Power-Up UX, Fold Handling & Choreographed Showdown
- [ ] Implement Flop click-to-arm Power-Up flow, hole card targeting rings, and live deterministic preview pills.
- [ ] Build `PowerUpGlimpse` for Hotseat post-power-up reveal + `FoldSummary` banner (from pre-fold snapshot + `result_text`).
- [ ] Build choreographed 2-step `ShowdownBanner` (Turn/River flip → hand & Power-Up reveal → auto `/resolve-showdown` → formatted `HandRank` winner celebration → `Deal Next Hand`) and `VictoryModal`.

### Phase 4 — Companion Panes, Shortcuts & Audio
- [ ] Build `SettingsDrawer`, `HelpModal` (all 4 tabs), `ActionFeedDrawer`, and opt-in `DebugInspectorDrawer` (`/games/full-state` + 30-chip invariant badge).
- [ ] Wire global keyboard shortcuts + `src/lib/audio/sfx.ts` (4 synthesized Web Audio sounds).

### Phase 5 — Custom AI Art Deck Integration & End-to-End Playtest
- [ ] Generate Logo, Card Back, 5 Power-Up cards, and 16 Court/Ace medallions using the Section 5.3 Prompt Pack and drop into `public/assets/`.
- [ ] Play through full Hotseat, Splitscreen, mid-game mode switch, all 5 Power-Ups (including `PocketPair` fallback & `FiveOfAKind`), all-in edge cases, and match-completion flows against the live FastAPI server.

### Running Locally (Two Terminals)
```bash
# Terminal 1 — FastAPI Backend (in ../powerup-poker-2)
uv run fastapi dev src/powerup_poker_2/api.py

# Terminal 2 — Svelte 5 Frontend (in powerup-poker-frontend)
npm install && npm run dev
```
