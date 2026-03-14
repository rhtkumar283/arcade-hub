-- Migration 0003: Daily Puzzles

CREATE TABLE public.daily_puzzles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_type   game_type NOT NULL,
  puzzle_date DATE NOT NULL,
  puzzle_data JSONB NOT NULL,
  difficulty  TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_by  UUID REFERENCES auth.users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (game_type, puzzle_date, COALESCE(difficulty, 'none'))
);

CREATE TABLE public.daily_puzzle_attempts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES auth.users(id),
  puzzle_id       UUID NOT NULL REFERENCES public.daily_puzzles(id),
  game_type       game_type NOT NULL,
  completed       BOOLEAN NOT NULL DEFAULT FALSE,
  guesses         INT NOT NULL DEFAULT 0,
  time_taken_secs INT,
  score           INT NOT NULL DEFAULT 0,
  move_history    JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, puzzle_id)
);

CREATE INDEX idx_daily_puzzles_date ON public.daily_puzzles (game_type, puzzle_date DESC);
CREATE INDEX idx_daily_puzzles_active ON public.daily_puzzles (game_type, puzzle_date) WHERE is_active = TRUE;
CREATE INDEX idx_attempts_user_game ON public.daily_puzzle_attempts (user_id, game_type);
CREATE INDEX idx_attempts_puzzle ON public.daily_puzzle_attempts (puzzle_id);
