-- Migration 0001: Users & Profiles
-- Extends Supabase auth.users with game-specific profile data

CREATE TABLE public.user_profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username        TEXT UNIQUE NOT NULL,
  display_name    TEXT,
  avatar_url      TEXT,
  is_guest        BOOLEAN NOT NULL DEFAULT FALSE,
  is_banned       BOOLEAN NOT NULL DEFAULT FALSE,
  ban_reason      TEXT,
  banned_at       TIMESTAMPTZ,
  banned_by       UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.user_game_stats (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_type       TEXT NOT NULL CHECK (game_type IN ('wordle', 'sudoku', 'battleship')),
  games_played    INT NOT NULL DEFAULT 0,
  games_won       INT NOT NULL DEFAULT 0,
  current_streak  INT NOT NULL DEFAULT 0,
  max_streak      INT NOT NULL DEFAULT 0,
  total_score     BIGINT NOT NULL DEFAULT 0,
  avg_time_secs   INT,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, game_type)
);

CREATE INDEX idx_user_game_stats_user ON public.user_game_stats (user_id);
CREATE INDEX idx_user_profiles_username ON public.user_profiles (username);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER user_game_stats_updated_at
  BEFORE UPDATE ON public.user_game_stats
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on auth.users insert
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  generated_username TEXT;
BEGIN
  -- Generate a unique username from email or random
  generated_username := COALESCE(
    split_part(NEW.email, '@', 1),
    'player_' || substr(gen_random_uuid()::TEXT, 1, 8)
  );

  -- Ensure uniqueness by appending random suffix if needed
  WHILE EXISTS (SELECT 1 FROM public.user_profiles WHERE username = generated_username) LOOP
    generated_username := generated_username || '_' || substr(gen_random_uuid()::TEXT, 1, 4);
  END LOOP;

  INSERT INTO public.user_profiles (id, username, display_name, avatar_url)
  VALUES (
    NEW.id,
    generated_username,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
