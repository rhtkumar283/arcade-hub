# Arcade Hub — Production-Grade Game Platform Plan

## Context
Build a browser-based multi-game platform ("Arcade Hub") hosting Wordle, Sudoku, and Battleship for MVP, with a full admin portal. The goal is to ship a polished, production-ready MVP to beta testers. Future games (Crossword, Word Feud) slot in after MVP validation.

---

## MVP Scope
| Feature | In MVP |
|---|---|
| Wordle (daily, solo) | ✅ |
| Sudoku (daily, solo, 3 difficulties) | ✅ |
| Battleship (real-time 2-player) | ✅ |
| Crossword | ❌ post-MVP |
| Word Feud | ❌ post-MVP |
| Guest play (no account required) | ✅ |
| Email + Google OAuth | ✅ |
| Leaderboards (daily + all-time) | ✅ |
| Admin portal | ✅ |
| Mobile responsive | ✅ |

---

## Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript | SSR, routing, API routes in one |
| Styling | Tailwind CSS + shadcn/ui | Fast, consistent UI |
| State | Zustand | Lightweight game state |
| Auth | Supabase Auth (email + Google OAuth) | Built-in, RLS-aware |
| Database | Supabase (PostgreSQL) | Managed, RLS, real-time |
| Cache | Upstash Redis (serverless) | Daily puzzle cache, leaderboards, rate limiting |
| Real-time | Socket.IO + Node.js server (Railway) | Battleship multiplayer |
| WS Client | socket.io-client | In Next.js frontend |
| Package manager | pnpm workspaces (monorepo) | Fast, disk-efficient |
| Deployment | Vercel (web) + Railway (ws-server) | Zero-config, cheap |
| CI/CD | GitHub Actions | Lint, typecheck, build gates |
| Monitoring | Vercel Analytics + Sentry | Error tracking, performance |
| Rate limiting | upstash/ratelimit | Protect API routes |

---

## Monorepo Structure

```
arcade-hub/
├── apps/
│   ├── web/                        # Next.js 14 app
│   │   ├── app/
│   │   │   ├── (auth)/             # Login, register, forgot password pages
│   │   │   │   ├── login/page.tsx
│   │   │   │   ├── register/page.tsx
│   │   │   │   └── layout.tsx
│   │   │   ├── (game)/             # Game route group
│   │   │   │   ├── wordle/page.tsx
│   │   │   │   ├── sudoku/page.tsx
│   │   │   │   ├── battleship/
│   │   │   │   │   ├── page.tsx          # Lobby / matchmaking
│   │   │   │   │   └── [gameId]/page.tsx # Active game room
│   │   │   │   └── layout.tsx
│   │   │   ├── admin/              # Admin portal (role-gated)
│   │   │   │   ├── page.tsx              # Dashboard
│   │   │   │   ├── users/page.tsx
│   │   │   │   ├── puzzles/page.tsx
│   │   │   │   ├── games/page.tsx
│   │   │   │   ├── leaderboards/page.tsx
│   │   │   │   ├── settings/page.tsx
│   │   │   │   ├── audit-logs/page.tsx
│   │   │   │   └── layout.tsx
│   │   │   ├── profile/[userId]/page.tsx
│   │   │   ├── leaderboard/page.tsx
│   │   │   ├── page.tsx                  # Landing / game lobby
│   │   │   ├── layout.tsx                # Root layout
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── games/
│   │   │   │   ├── wordle/
│   │   │   │   │   ├── WordleBoard.tsx
│   │   │   │   │   ├── WordleKeyboard.tsx
│   │   │   │   │   ├── WordleRow.tsx
│   │   │   │   │   └── WordleTile.tsx
│   │   │   │   ├── sudoku/
│   │   │   │   │   ├── SudokuGrid.tsx
│   │   │   │   │   ├── SudokuCell.tsx
│   │   │   │   │   ├── SudokuControls.tsx
│   │   │   │   │   └── SudokuTimer.tsx
│   │   │   │   └── battleship/
│   │   │   │       ├── BattleshipBoard.tsx
│   │   │   │       ├── BattleshipCell.tsx
│   │   │   │       ├── ShipPlacement.tsx
│   │   │   │       ├── GameLobby.tsx
│   │   │   │       └── Matchmaking.tsx
│   │   │   ├── shared/
│   │   │   │   ├── GameCard.tsx
│   │   │   │   ├── Leaderboard.tsx
│   │   │   │   ├── UserAvatar.tsx
│   │   │   │   ├── GuestBanner.tsx       # "Sign up to save progress"
│   │   │   │   ├── Timer.tsx
│   │   │   │   ├── ShareResult.tsx       # Wordle-style share card
│   │   │   │   └── Navbar.tsx
│   │   │   └── admin/
│   │   │       ├── DataTable.tsx
│   │   │       ├── UserRow.tsx
│   │   │       ├── PuzzleForm.tsx
│   │   │       ├── AuditLogTable.tsx
│   │   │       └── StatsCard.tsx
│   │   ├── lib/
│   │   │   ├── supabase/
│   │   │   │   ├── client.ts             # Browser supabase client
│   │   │   │   ├── server.ts             # Server component supabase client
│   │   │   │   └── middleware.ts         # Auth middleware helper
│   │   │   ├── redis.ts                  # Upstash Redis client
│   │   │   ├── socket.ts                 # Socket.IO client singleton
│   │   │   ├── ratelimit.ts              # Rate limiter configs
│   │   │   └── utils.ts
│   │   ├── hooks/
│   │   │   ├── useWordle.ts
│   │   │   ├── useSudoku.ts
│   │   │   ├── useBattleship.ts
│   │   │   ├── useLeaderboard.ts
│   │   │   └── useAuth.ts
│   │   ├── stores/
│   │   │   ├── wordleStore.ts
│   │   │   ├── sudokuStore.ts
│   │   │   └── battleshipStore.ts
│   │   └── middleware.ts                 # Next.js middleware (auth guard)
│   │
│   └── ws-server/                  # Node.js Socket.IO server (Railway)
│       ├── src/
│       │   ├── index.ts                  # Express + Socket.IO bootstrap
│       │   ├── auth/
│       │   │   └── verifyToken.ts        # Validate Supabase JWT on WS connect
│       │   ├── rooms/
│       │   │   ├── RoomManager.ts        # Create/join/leave rooms
│       │   │   └── GameRoom.ts           # Room state machine
│       │   ├── games/
│       │   │   └── battleship/
│       │   │       ├── BattleshipGame.ts # Server-authoritative game logic
│       │   │       └── types.ts
│       │   ├── redis/
│       │   │   └── client.ts             # Upstash Redis for room state
│       │   └── middleware/
│       │       └── socketAuth.ts
│       ├── package.json
│       ├── tsconfig.json
│       └── Dockerfile
│
├── packages/
│   ├── game-logic/                 # Pure TS, no framework deps
│   │   ├── src/
│   │   │   ├── wordle/
│   │   │   │   ├── index.ts
│   │   │   │   ├── validate.ts           # validateGuess() → LetterState[]
│   │   │   │   ├── score.ts              # calculateScore(attempts, timeSecs)
│   │   │   │   └── words.ts              # Word list loader
│   │   │   ├── sudoku/
│   │   │   │   ├── index.ts
│   │   │   │   ├── generate.ts           # generatePuzzle(difficulty)
│   │   │   │   ├── validate.ts           # validateMove(), isSolved()
│   │   │   │   ├── solve.ts              # Backtracking solver
│   │   │   │   └── score.ts
│   │   │   ├── battleship/
│   │   │   │   ├── index.ts
│   │   │   │   ├── validate.ts           # validateShipPlacement()
│   │   │   │   ├── engine.ts             # processShot(), isGameOver()
│   │   │   │   └── score.ts
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── types/                      # Shared TypeScript interfaces
│       ├── src/
│       │   ├── auth.ts
│       │   ├── games.ts
│       │   ├── wordle.ts
│       │   ├── sudoku.ts
│       │   ├── battleship.ts
│       │   ├── leaderboard.ts
│       │   ├── admin.ts
│       │   └── socket-events.ts     # WS event payloads (source of truth)
│       ├── package.json
│       └── tsconfig.json
│
├── supabase/
│   ├── migrations/
│   │   ├── 0001_users_profiles.sql
│   │   ├── 0002_games_core.sql
│   │   ├── 0003_daily_puzzles.sql
│   │   ├── 0004_leaderboards.sql
│   │   ├── 0005_admin.sql
│   │   └── 0006_rls_policies.sql
│   └── seed.sql                    # Dev seed: sample puzzles, admin user
│
├── .github/
│   └── workflows/
│       ├── ci.yml                  # Lint, typecheck, build
│       └── deploy-ws.yml           # Deploy ws-server to Railway on merge
│
├── docker-compose.yml              # Local dev: Postgres + Redis
├── pnpm-workspace.yaml
├── package.json                    # Root scripts
├── turbo.json                      # Turborepo build config
└── .env.example
```

---

## Database Schema (Complete)

### Migration 0001 — Users & Profiles

```sql
-- Extends Supabase auth.users
CREATE TABLE public.user_profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username        TEXT UNIQUE NOT NULL,
  display_name    TEXT,
  avatar_url      TEXT,
  is_guest        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.user_game_stats (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_type       TEXT NOT NULL CHECK (game_type IN ('wordle','sudoku','battleship')),
  games_played    INT NOT NULL DEFAULT 0,
  games_won       INT NOT NULL DEFAULT 0,
  current_streak  INT NOT NULL DEFAULT 0,
  max_streak      INT NOT NULL DEFAULT 0,
  total_score     BIGINT NOT NULL DEFAULT 0,
  avg_time_secs   INT,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, game_type)
);

CREATE INDEX idx_user_game_stats_user ON public.user_game_stats(user_id);
```

### Migration 0002 — Games Core

```sql
CREATE TYPE game_status AS ENUM ('waiting','active','completed','abandoned');
CREATE TYPE game_type AS ENUM ('wordle','sudoku','battleship');

CREATE TABLE public.games (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_type       game_type NOT NULL,
  status          game_status NOT NULL DEFAULT 'waiting',
  config          JSONB NOT NULL DEFAULT '{}',   -- difficulty, grid, etc.
  created_by      UUID REFERENCES auth.users(id),
  started_at      TIMESTAMPTZ,
  ended_at        TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.game_participants (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id         UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  user_id         UUID REFERENCES auth.users(id),    -- NULL for guests
  guest_session   TEXT,                              -- guest identifier
  role            TEXT NOT NULL DEFAULT 'player',    -- 'player', 'spectator'
  score           INT NOT NULL DEFAULT 0,
  rank            INT,
  result          TEXT CHECK (result IN ('win','loss','draw','abandoned')),
  joined_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(game_id, user_id)
);

CREATE TABLE public.game_moves (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id         UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  user_id         UUID REFERENCES auth.users(id),
  move_number     INT NOT NULL,
  move_data       JSONB NOT NULL,    -- game-specific payload
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.game_states (
  game_id         UUID PRIMARY KEY REFERENCES public.games(id) ON DELETE CASCADE,
  state_data      JSONB NOT NULL,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_games_type_status ON public.games(game_type, status);
CREATE INDEX idx_game_participants_user ON public.game_participants(user_id);
CREATE INDEX idx_game_moves_game ON public.game_moves(game_id, move_number);
```

### Migration 0003 — Daily Puzzles

```sql
CREATE TABLE public.daily_puzzles (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_type       game_type NOT NULL,
  puzzle_date     DATE NOT NULL,
  puzzle_data     JSONB NOT NULL,    -- Wordle: {answer}, Sudoku: {grid, solution, difficulty}
  difficulty      TEXT CHECK (difficulty IN ('easy','medium','hard')),
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_by      UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(game_type, puzzle_date)
);

CREATE TABLE public.daily_puzzle_attempts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES auth.users(id),   -- NULL for guests (not persisted)
  puzzle_id       UUID NOT NULL REFERENCES public.daily_puzzles(id),
  game_type       game_type NOT NULL,
  completed       BOOLEAN NOT NULL DEFAULT FALSE,
  guesses         INT NOT NULL DEFAULT 0,            -- attempts made
  time_taken_secs INT,
  score           INT NOT NULL DEFAULT 0,
  move_history    JSONB,                             -- full replay data
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, puzzle_id)
);

CREATE INDEX idx_daily_puzzles_date ON public.daily_puzzles(game_type, puzzle_date DESC);
CREATE INDEX idx_attempts_user_game ON public.daily_puzzle_attempts(user_id, game_type);
```

### Migration 0004 — Leaderboards

```sql
-- Snapshot table (persisted, queryable history)
CREATE TABLE public.leaderboard_entries (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_type       game_type NOT NULL,
  period          TEXT NOT NULL CHECK (period IN ('daily','weekly','all_time')),
  period_key      TEXT NOT NULL,    -- e.g. '2025-03-15', '2025-W11', 'all'
  score           BIGINT NOT NULL DEFAULT 0,
  rank            INT,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, game_type, period, period_key)
);

CREATE INDEX idx_leaderboard_game_period ON public.leaderboard_entries(game_type, period, period_key, score DESC);
```

### Migration 0005 — Admin

```sql
CREATE TYPE admin_role AS ENUM ('super_admin','game_admin','moderator','analyst');

CREATE TABLE public.admin_users (
  user_id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role            admin_role NOT NULL,
  permissions     JSONB NOT NULL DEFAULT '{}',    -- fine-grained overrides
  created_by      UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.admin_audit_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id        UUID NOT NULL REFERENCES auth.users(id),
  action          TEXT NOT NULL,              -- 'ban_user', 'create_puzzle', etc.
  target_type     TEXT,                       -- 'user', 'game', 'puzzle', 'setting'
  target_id       TEXT,
  metadata        JSONB NOT NULL DEFAULT '{}',
  ip_address      INET,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.word_lists (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  word            TEXT NOT NULL UNIQUE,
  word_length     INT GENERATED ALWAYS AS (length(word)) STORED,
  game_type       game_type NOT NULL,    -- 'wordle': answer candidates
  is_valid_guess  BOOLEAN NOT NULL DEFAULT TRUE,
  is_answer       BOOLEAN NOT NULL DEFAULT FALSE,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  added_by        UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.system_settings (
  key             TEXT PRIMARY KEY,
  value           JSONB NOT NULL,
  description     TEXT,
  updated_by      UUID REFERENCES auth.users(id),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default settings
INSERT INTO public.system_settings (key, value, description) VALUES
  ('maintenance_mode',  'false',  'Put site in maintenance mode'),
  ('games_enabled',     '{"wordle":true,"sudoku":true,"battleship":true}', 'Toggle games on/off'),
  ('max_game_duration', '3600',   'Max game duration in seconds before auto-abandoning'),
  ('guest_play',        'true',   'Allow guest (unauthenticated) play');

CREATE INDEX idx_audit_logs_admin ON public.admin_audit_logs(admin_id, created_at DESC);
CREATE INDEX idx_word_lists_game ON public.word_lists(game_type, is_active, is_answer);
```

### Migration 0006 — RLS Policies

```sql
-- user_profiles: users read all, write own only
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_read_all"    ON public.user_profiles FOR SELECT USING (true);
CREATE POLICY "profiles_write_own"   ON public.user_profiles FOR ALL USING (auth.uid() = id);

-- user_game_stats: read all, write own
ALTER TABLE public.user_game_stats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "stats_read_all"  ON public.user_game_stats FOR SELECT USING (true);
CREATE POLICY "stats_write_own" ON public.user_game_stats FOR ALL USING (auth.uid() = user_id);

-- game_participants: read own games
ALTER TABLE public.game_participants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "participants_read" ON public.game_participants FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "participants_insert" ON public.game_participants FOR INSERT WITH CHECK (auth.uid() = user_id);

-- daily_puzzles: read all (puzzle_data excluded via API, not RLS)
ALTER TABLE public.daily_puzzles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "puzzles_read_all" ON public.daily_puzzles FOR SELECT USING (is_active = true);

-- daily_puzzle_attempts: read/write own
ALTER TABLE public.daily_puzzle_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "attempts_own" ON public.daily_puzzle_attempts FOR ALL USING (auth.uid() = user_id);

-- leaderboard: read all
ALTER TABLE public.leaderboard_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "leaderboard_read_all" ON public.leaderboard_entries FOR SELECT USING (true);

-- admin tables: service role only (no RLS bypass for normal users)
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin_users_read" ON public.admin_users FOR SELECT USING (auth.uid() = user_id);
-- All admin mutations go through server-side service-role client only
```

---

## Authentication Architecture

### Guest Mode
- On first visit: generate a `guest_session_id` (UUID) stored in `localStorage` + cookie
- Guest can play Wordle and Sudoku (progress stored in localStorage only)
- Guest can join Battleship lobby (identified by `guest_session_id` on WS connection)
- `GuestBanner` component shown throughout: "Sign up to save your streak & appear on leaderboards"
- On signup: migrate guest stats to new account via API endpoint `POST /api/auth/migrate-guest`

### Auth Flow
```
1. Supabase Auth handles email/password + Google OAuth
2. Supabase issues JWT (stored in HttpOnly cookie via SSR)
3. Next.js middleware.ts reads cookie, protects /admin and /profile routes
4. Server Components use supabase/server.ts (reads cookie server-side)
5. Client Components use supabase/client.ts (browser client)
6. WS server validates Supabase JWT via Supabase Admin SDK on socket connect
```

### Middleware (apps/web/middleware.ts)
```ts
// Protect /admin → redirect if not admin role (checked via user_profiles + admin_users)
// Protect /profile → redirect to /login if not authenticated
// Allow /wordle, /sudoku, /battleship for guests
// Refresh Supabase session on every request
```

---

## Game Logic (packages/game-logic)

### Wordle
```ts
type LetterState = 'correct' | 'present' | 'absent';

function validateGuess(guess: string, answer: string): LetterState[]
// Returns array of 5 LetterState values using standard Wordle algorithm
// Handle duplicate letters correctly (mark first match 'correct', others 'absent' if over-used)

function isValidWord(word: string, wordList: Set<string>): boolean
// Client-side check for known words (5-letter only)

function calculateWordleScore(attempts: number, timeSecs: number): number
// Base: (7 - attempts) * 100 + speed bonus (capped at 200)
// 1 attempt = 600pts, 6 attempts = 100pts, fail = 0pts
```

### Sudoku
```ts
type Difficulty = 'easy' | 'medium' | 'hard';
type Grid = number[][]; // 9x9, 0 = empty

function generatePuzzle(difficulty: Difficulty): { puzzle: Grid; solution: Grid }
// Uses backtracking solver + controlled cell removal
// Easy: ~35 givens, Medium: ~28, Hard: ~22

function validateMove(grid: Grid, row: number, col: number, value: number): boolean
// Check row, column, 3x3 box for conflicts

function isSolved(grid: Grid, solution: Grid): boolean

function calculateSudokuScore(difficulty: Difficulty, timeSecs: number, hintsUsed: number): number
// Base by difficulty: Hard=1000, Medium=600, Easy=300
// Time bonus: max 500 extra (decays over 30min)
// Hint penalty: -50 per hint
```

### Battleship
```ts
type Cell = 'empty' | 'ship' | 'hit' | 'miss' | 'sunk';
type Grid = Cell[][];  // 10x10
type Ship = { name: string; size: number; positions: [number, number][] };

// Standard fleet: Carrier(5), Battleship(4), Cruiser(3), Submarine(3), Destroyer(2)
const STANDARD_FLEET: ShipDefinition[];

function validateShipPlacement(ships: Ship[], gridSize: number): boolean
// Check bounds, no overlaps, no adjacency (optional rule, configurable)

function processShot(x: number, y: number, opponentShips: Ship[]): ShotResult
// Returns: { hit: boolean; sunk: boolean; shipName?: string; gameOver: boolean }

function isGameOver(ships: Ship[]): boolean
// All ships have all positions hit

function calculateBattleshipScore(won: boolean, turnsUsed: number, totalTurns: number): number
// Win base: 500 + efficiency bonus up to 300 (fewer shots = more points)
// Loss: 0
```

---

## WebSocket Server Architecture (apps/ws-server)

### Connection & Auth
```ts
// On socket connect:
// 1. Read JWT from handshake.auth.token
// 2. Verify via Supabase Admin SDK → get userId
// 3. If guest: use handshake.auth.guestSessionId
// 4. Attach userId/guestId to socket object
// 5. Reject if neither provided
```

### Room Manager
```ts
class RoomManager {
  // Create room, generate 6-char room code
  createRoom(hostId: string, gameType: 'battleship'): Room
  // Join by room code or auto-match
  joinRoom(roomCode: string, playerId: string): Room
  // Remove player, clean up empty rooms
  leaveRoom(roomCode: string, playerId: string): void
  // Get room state
  getRoom(roomCode: string): Room | null
}
```

### Battleship Game State Machine (Server-authoritative)
```
States: waiting → placement → playing → game_over

waiting:       Both players connected, waiting for ship placement
placement:     Both players placing ships (hidden from each other)
playing:       Alternating turns (server enforces turn order)
game_over:     Winner determined, scores written to DB
```

### Socket Events (packages/types/socket-events.ts)
```ts
// Client → Server
interface ClientEvents {
  'battleship:place_ships': (ships: Ship[]) => void;
  'battleship:fire':        (x: number, y: number) => void;
  'battleship:rematch':     () => void;
  'room:create':            () => void;
  'room:join':              (code: string) => void;
  'room:leave':             () => void;
}

// Server → Client
interface ServerEvents {
  'room:created':              (roomCode: string) => void;
  'room:joined':               (roomCode: string, opponentName: string) => void;
  'room:error':                (message: string) => void;
  'battleship:game_start':     (yourGrid: Grid, config: GameConfig) => void;
  'battleship:opponent_ready': () => void;
  'battleship:your_turn':      () => void;
  'battleship:opponent_turn':  () => void;
  'battleship:shot_result':    (result: ShotResult) => void;
  'battleship:incoming_shot':  (result: IncomingShotResult) => void;  // your grid update
  'battleship:game_over':      (result: GameOverResult) => void;
  'battleship:opponent_left':  () => void;
}
```

### Redis Usage in WS Server
- Room state stored in Redis hash (TTL 2h): `room:{code}` → serialized Room
- Player→room mapping: `player:{userId}:room` → roomCode
- Enables horizontal scaling: multiple ws-server instances share state via Redis

---

## API Routes (apps/web/app/api/)

### Public / User-facing
| Method | Route | Description |
|---|---|---|
| GET | `/api/daily/[gameType]` | Get today's puzzle (strips answer for Wordle) |
| POST | `/api/daily/[gameType]/complete` | Submit daily puzzle result |
| GET | `/api/leaderboard/[gameType]` | Get leaderboard (period param: daily/weekly/all_time) |
| GET | `/api/leaderboard/[gameType]/rank` | Current user's rank |
| GET | `/api/users/[id]/profile` | Public profile |
| GET | `/api/users/[id]/stats` | Public game stats |
| POST | `/api/auth/migrate-guest` | Migrate guest progress to new account |

### Protected (authenticated users)
| Method | Route | Description |
|---|---|---|
| GET/PUT | `/api/profile` | Get/update own profile |
| GET | `/api/history` | Own game history |

### Admin (admin role, service-role Supabase client)
| Method | Route | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Aggregate stats |
| GET/PUT | `/api/admin/users` | List users, update user (ban/restore) |
| GET | `/api/admin/games` | All games with filters |
| POST | `/api/admin/games/[id]/end` | Force-end a game |
| GET/POST/PUT/DELETE | `/api/admin/puzzles` | CRUD daily puzzles |
| POST | `/api/admin/puzzles/bulk` | Bulk import (CSV/JSON) |
| GET/POST/DELETE | `/api/admin/words` | Manage word lists |
| PUT | `/api/admin/settings` | Update system_settings |
| POST | `/api/admin/leaderboard/reset` | Reset a leaderboard period |
| DELETE | `/api/admin/leaderboard/[userId]` | Remove a cheater's entry |
| GET | `/api/admin/audit-logs` | Paginated audit log |

### API Security
- Rate limiting via `upstash/ratelimit` on all routes (configurable per route)
- Admin routes: double-check admin role server-side on every request (not just middleware)
- All mutations: write to `admin_audit_logs` via helper `logAdminAction()`
- Input validation: `zod` schemas on all request bodies

---

## Caching Strategy (Upstash Redis)

| Key Pattern | Value | TTL | Purpose |
|---|---|---|---|
| `daily:{gameType}:{YYYY-MM-DD}` | Puzzle JSON (no answer) | Until midnight UTC | Daily puzzle cache |
| `leaderboard:{gameType}:{period}:{periodKey}` | Top-100 JSON | 60s | Leaderboard cache |
| `rate:{ip}:{route}` | Request count | Per window | Rate limiting |
| `room:{code}` | Room state JSON | 2h | WS room state |
| `player:{userId}:room` | Room code | 2h | Player→room lookup |

### Leaderboard Update Strategy
- On puzzle completion → update Supabase leaderboard_entries
- Also `ZADD leaderboard:{gameType}:all_time {score} {userId}` in Redis
- On GET leaderboard: check Redis first → if miss, query Supabase, populate Redis, return
- On admin reset: `DEL` Redis keys + truncate period in Supabase

---

## Admin Portal (apps/web/app/admin/)

All admin pages are server components where possible (direct Supabase service-role fetch).

### Dashboard (`/admin`)
- Cards: Today's active users, games played today, daily puzzle completions, new signups
- Live chart: Games/hour for last 24h (Recharts)
- System status: Maintenance mode toggle, per-game enable/disable
- Recent audit log feed (last 10 entries)

### User Management (`/admin/users`)
- Searchable, filterable table (by game, date range, status)
- Actions per user: View profile, Ban (+ reason modal), Suspend (temp, with duration), Restore
- Bulk actions: Export CSV, Bulk ban selected
- User detail drawer: stats, game history, IP history

### Puzzle Manager (`/admin/puzzles`)
- Calendar view of scheduled puzzles (Wordle words by date, Sudoku grids by date)
- Add puzzle modal: date picker, game type, puzzle data input (or generate)
- Sudoku generator button: auto-generate + preview in modal
- Wordle: dropdown/text input for 5-letter answer, validate against word list
- Bulk import: CSV upload for Wordle (date, word columns); JSON for Sudoku grids
- Edit/delete any future puzzle

### Game Monitor (`/admin/games`)
- Live table of active Battleship games: players, duration, current turn
- Force-end button with reason selection
- Completed games: browse history with move replay viewer

### Leaderboard Control (`/admin/leaderboards`)
- View all periods; reset daily/weekly with confirmation
- Remove individual entries (cheater removal)
- Manual score adjustment with mandatory reason (logged)

### Settings (`/admin/settings`)
- Form bound to `system_settings` table
- Fields: Maintenance mode, Games enabled toggles, Max game duration, Guest play toggle
- Changes take effect within 60s (Next.js revalidation)

### Audit Log (`/admin/audit-logs`)
- Paginated table with filters: admin, action type, date range
- Each entry: timestamp, admin name, action, target, metadata JSON viewer

---

## Performance Optimizations

### Frontend
- **Code splitting**: Each game loaded via dynamic import (`next/dynamic`) — Wordle, Sudoku, Battleship chunks loaded only when navigated to
- **React.memo**: Memoize game board cells (`WordleTile`, `SudokuCell`, `BattleshipCell`)
- **useMemo / useCallback**: Memoize expensive computations (sudoku validation, word checking)
- **Canvas rendering**: Battleship grid rendered on `<canvas>` element for smooth drag interactions
- **Service Worker**: Cache Wordle/Sudoku assets for offline-capable play (via next-pwa)
- **Optimistic UI**: Wordle tile flips immediately on submit, confirms/corrects on server response
- **Virtual keyboard**: Shared component, state updated via Zustand (no re-render of entire board)

### Backend
- **ISR**: Leaderboard page statically generated + revalidated every 60s
- **Streaming**: Use React Suspense + streaming for admin dashboard stats
- **Connection pooling**: Supabase uses PgBouncer by default
- **Indexed queries**: All leaderboard, game, and user queries use indexed columns
- **Puzzle pre-generation**: Sudoku puzzles pre-generated in bulk by admin, not on-demand

### WebSocket
- **Delta updates only**: Only changed state sent per event (not full game state)
- **Heartbeat**: Ping/pong every 25s to detect stale connections
- **Reconnection**: Client auto-reconnects and re-joins room by stored roomCode in sessionStorage
- **Binary transport**: Consider Socket.IO binary protocol for move payloads

---

## Security

| Concern | Mitigation |
|---|---|
| Cheating (Wordle answer) | Answer never sent to client; server validates guess server-side |
| Cheating (Battleship moves) | Server-authoritative; validates turn ownership before processing shot |
| Cheating (Sudoku) | Solution never sent to client; completion validated server-side |
| XSS | Next.js escapes by default; CSP headers via next.config |
| CSRF | Supabase uses HttpOnly cookies; sameSite=strict |
| SQL Injection | Supabase client uses parameterized queries |
| Admin bypass | Admin role double-checked in every API route handler |
| Rate abuse | Upstash rate limiter on all public endpoints |
| WS auth bypass | JWT verified on every socket connection |
| Data scraping | Rate limiting on leaderboard/puzzle endpoints |

---

## Testing Strategy

### Unit Tests (Vitest)
- `packages/game-logic`: 100% coverage target
  - Wordle: `validateGuess` edge cases (duplicate letters, all correct, all wrong)
  - Sudoku: `validateMove`, `isSolved`, `generatePuzzle` correctness
  - Battleship: `processShot`, `validateShipPlacement`, `isGameOver`

### Integration Tests (Vitest + Supabase local)
- API routes: `/api/daily/[gameType]`, `/api/daily/[gameType]/complete`
- Auth flow: guest → signup migration
- Leaderboard: submit score → appears in leaderboard query

### E2E Tests (Playwright)
- Wordle: play a full game (correct word on attempt 3), verify score saved
- Sudoku: solve a puzzle, verify completion and leaderboard update
- Battleship: two-player session via two browser contexts, play to game over
- Admin: log in as admin, create a puzzle, verify it appears in puzzle list

### Load Testing (k6)
- Simulate 100 concurrent Battleship games via WebSocket
- Leaderboard endpoint: 500 req/s

---

## CI/CD Pipeline (.github/workflows/ci.yml)

```yaml
On: push to any branch, PR to main

Jobs:
  1. lint-typecheck:
     - pnpm lint (ESLint)
     - pnpm typecheck (tsc --noEmit for all packages)

  2. test:
     - pnpm test (Vitest unit + integration)
     - Uses Supabase local via Docker service

  3. build:
     - pnpm build (Next.js + ws-server)
     - Fails if build breaks

  4. e2e (on PR to main only):
     - Playwright tests against preview deployment
```

### Deploy (.github/workflows/deploy-ws.yml)
```yaml
On: push to main

- Build ws-server Docker image
- Push to Railway container registry
- Railway auto-deploys new image
- Vercel auto-deploys web via GitHub integration
```

---

## Environment Variables (.env.example)

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # Server-only, never exposed to client

# Auth
NEXT_PUBLIC_SITE_URL=             # For Supabase redirect URLs

# Redis (Upstash)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# WebSocket Server
NEXT_PUBLIC_WS_SERVER_URL=        # Railway WS URL (client connects here)
WS_SERVER_SECRET=                 # Shared secret for internal API calls

# Monitoring
NEXT_PUBLIC_SENTRY_DSN=
SENTRY_AUTH_TOKEN=

# Admin
ADMIN_EMAIL=                      # Bootstrap first admin account via seed
```

---

## Deployment Architecture

```
Users ──→ Vercel Edge Network (CDN)
              │
              ├─→ Next.js App (Vercel) ──→ Supabase (PostgreSQL + Auth)
              │        │                         │
              │        └──→ Upstash Redis         └─→ Supabase Storage (avatars)
              │
              └─→ WS Server (Railway) ──→ Upstash Redis (shared)
                       │
                       └─→ Supabase (score writes after game over)
```

### Railway WS Server Config
- Dockerfile: Node.js 20 Alpine
- Port: 3001
- Health check: GET /health → 200
- Environment: All env vars set in Railway dashboard
- Auto-deploy on main branch push via GitHub integration

---

## Implementation Order (Phase by Phase)

### Phase 1 — Foundation (Week 1)
1. Init monorepo: `pnpm init`, Turborepo, workspaces, ESLint, TypeScript configs
2. Scaffold Next.js app and ws-server with base configs
3. Connect Supabase: run all migrations, configure RLS
4. Implement auth: Supabase Auth UI + Google OAuth + guest session logic
5. Build shared `types` package and stub `game-logic` package
6. Implement Next.js middleware for route protection
7. Build Navbar, basic layout, landing page (game cards)

### Phase 2 — Wordle (Week 2)
1. Implement `game-logic/wordle`: `validateGuess`, `calculateWordleScore`
2. Seed word list (5757 answer words + 12972 valid guess words) into `word_lists`
3. Daily puzzle API route: GET strips answer, POST validates guess server-side
4. Build Wordle UI: Board, Tile (with flip animation), Keyboard, GuestBanner
5. Implement `wordleStore` (Zustand): track guesses, letter states, game over
6. Implement `useWordle` hook: orchestrate API calls + store updates
7. LocalStorage persistence for guests; Supabase persistence for users
8. ShareResult component (emoji grid output like real Wordle)
9. Add Wordle to leaderboard flow

### Phase 3 — Sudoku (Week 3)
1. Implement `game-logic/sudoku`: `generatePuzzle`, `validateMove`, `isSolved`, `calculateSudokuScore`
2. Daily puzzle API + admin-pre-seeded puzzles
3. Build Sudoku UI: Grid, Cell (with pencil marks), NumPad, Timer, Hint button
4. Implement `sudokuStore`: track grid state, errors, time, hints used
5. Difficulty selector (easy/medium/hard → different puzzles per day)
6. Keyboard navigation support (arrow keys, numpad)
7. Leaderboard integration

### Phase 4 — Battleship (Week 4)
1. Implement `game-logic/battleship`: `validateShipPlacement`, `processShot`, `isGameOver`, scoring
2. Build ws-server: `RoomManager`, `BattleshipGame` state machine, all Socket.IO events
3. Deploy ws-server to Railway early (test connectivity)
4. Build Battleship UI:
   - `GameLobby`: Create game (get room code), join by code, or auto-match queue
   - `ShipPlacement`: Drag-and-drop ships onto 10x10 grid (touch-support for mobile)
   - `BattleshipBoard`: Your grid + opponent grid side-by-side
   - `BattleshipCell`: Hit/miss/ship/water animations
5. Implement `useBattleship` hook + `battleshipStore`: manage WS events ↔ UI
6. Reconnection handling: rejoin room on disconnect via stored roomCode
7. Opponent-left handling: auto-win + notify
8. Post-game score write to Supabase via ws-server → API call

### Phase 5 — Leaderboards & Profiles (Week 5)
1. Build leaderboard page: global tabs (daily / weekly / all-time) + per-game tabs
2. Build user profile page: avatar, stats cards per game, recent game history
3. Implement Redis leaderboard sorted sets in parallel with Supabase writes
4. Build `useLeaderboard` hook with SWR polling (30s)

### Phase 6 — Admin Portal (Week 6)
1. Admin middleware + role check
2. Dashboard page with Recharts
3. User management table + ban/suspend actions + audit log writes
4. Puzzle manager: calendar UI + forms + Sudoku generator + bulk import
5. Game monitor: live Battleship game table
6. Leaderboard control: reset + remove entry
7. Settings page
8. Audit log table

### Phase 7 — Polish & Launch Prep (Week 7)
1. Mobile responsiveness audit across all games
2. Error boundaries + loading skeletons everywhere
3. Sentry integration (frontend + ws-server)
4. Vercel Analytics setup
5. Playwright E2E test suite
6. Performance audit (Lighthouse score ≥ 90)
7. Security audit: CSP headers, rate limit tuning, RLS policy review
8. Seed production DB: first 30 days of Wordle words + Sudoku puzzles
9. Beta tester onboarding: invite links, feedback form

---

## Verification / Testing Checklist

- [ ] Guest can play Wordle without signing up; progress lost on refresh (expected)
- [ ] Guest shown banner to sign up after completing daily puzzle
- [ ] Authenticated user streak persists across days
- [ ] Wordle answer never appears in network responses
- [ ] Sudoku solution never appears in network responses
- [ ] Two players can create/join a Battleship room via room code
- [ ] Battleship: firing out of turn is rejected by server with error event
- [ ] Battleship reconnects and rejoins room on disconnect
- [ ] Admin can ban a user → user sees "account suspended" on next login
- [ ] Admin puzzle created for tomorrow appears correctly the next day
- [ ] Leaderboard resets after admin triggers daily reset
- [ ] Rate limiter blocks >20 req/10s on puzzle endpoint
- [ ] Lighthouse performance score ≥ 90 on game pages
- [ ] All game pages are mobile-responsive (tested at 375px, 768px, 1280px)
