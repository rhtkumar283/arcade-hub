-- Migration 0002: Core game tables

CREATE TYPE game_status AS ENUM ('waiting', 'active', 'completed', 'abandoned');
CREATE TYPE game_type AS ENUM ('wordle', 'sudoku', 'battleship');

CREATE TABLE public.games (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_type   game_type NOT NULL,
  status      game_status NOT NULL DEFAULT 'waiting',
  config      JSONB NOT NULL DEFAULT '{}',
  created_by  UUID REFERENCES auth.users(id),
  started_at  TIMESTAMPTZ,
  ended_at    TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.game_participants (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id       UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  user_id       UUID REFERENCES auth.users(id),
  guest_session TEXT,
  role          TEXT NOT NULL DEFAULT 'player' CHECK (role IN ('player', 'spectator')),
  score         INT NOT NULL DEFAULT 0,
  rank          INT,
  result        TEXT CHECK (result IN ('win', 'loss', 'draw', 'abandoned')),
  joined_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (game_id, user_id),
  CONSTRAINT participant_identity CHECK (
    (user_id IS NOT NULL) OR (guest_session IS NOT NULL)
  )
);

CREATE TABLE public.game_moves (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id     UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES auth.users(id),
  move_number INT NOT NULL,
  move_data   JSONB NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.game_states (
  game_id     UUID PRIMARY KEY REFERENCES public.games(id) ON DELETE CASCADE,
  state_data  JSONB NOT NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_games_type_status ON public.games (game_type, status);
CREATE INDEX idx_games_created_at ON public.games (created_at DESC);
CREATE INDEX idx_game_participants_user ON public.game_participants (user_id);
CREATE INDEX idx_game_participants_game ON public.game_participants (game_id);
CREATE INDEX idx_game_moves_game ON public.game_moves (game_id, move_number);
