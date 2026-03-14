-- Migration 0004: Leaderboards

CREATE TABLE public.leaderboard_entries (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_type   game_type NOT NULL,
  period      TEXT NOT NULL CHECK (period IN ('daily', 'weekly', 'all_time')),
  period_key  TEXT NOT NULL,
  score       BIGINT NOT NULL DEFAULT 0,
  rank        INT,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, game_type, period, period_key)
);

CREATE INDEX idx_leaderboard_game_period ON public.leaderboard_entries (
  game_type, period, period_key, score DESC
);
CREATE INDEX idx_leaderboard_user ON public.leaderboard_entries (user_id);

-- Function to upsert leaderboard entry and update rank
CREATE OR REPLACE FUNCTION public.upsert_leaderboard_entry(
  p_user_id   UUID,
  p_game_type game_type,
  p_period    TEXT,
  p_period_key TEXT,
  p_score     BIGINT
)
RETURNS void AS $$
BEGIN
  INSERT INTO public.leaderboard_entries (user_id, game_type, period, period_key, score)
  VALUES (p_user_id, p_game_type, p_period, p_period_key, p_score)
  ON CONFLICT (user_id, game_type, period, period_key)
  DO UPDATE SET
    score = GREATEST(leaderboard_entries.score, EXCLUDED.score),
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;
