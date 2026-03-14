-- Migration 0006: Row Level Security Policies

-- user_profiles: all users can read; users can only write their own
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_read_all"
  ON public.user_profiles FOR SELECT
  USING (true);

CREATE POLICY "profiles_insert_own"
  ON public.user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own"
  ON public.user_profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- user_game_stats: read all, write own
ALTER TABLE public.user_game_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "stats_read_all"
  ON public.user_game_stats FOR SELECT
  USING (true);

CREATE POLICY "stats_write_own"
  ON public.user_game_stats FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- games: read own (as participant), insert own
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;

CREATE POLICY "games_read_own"
  ON public.games FOR SELECT
  USING (
    created_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.game_participants gp
      WHERE gp.game_id = id AND gp.user_id = auth.uid()
    )
  );

CREATE POLICY "games_insert_own"
  ON public.games FOR INSERT
  WITH CHECK (auth.uid() = created_by);

-- game_participants: read own games
ALTER TABLE public.game_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "participants_read_own"
  ON public.game_participants FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "participants_insert_own"
  ON public.game_participants FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- game_moves: read moves of own games
ALTER TABLE public.game_moves ENABLE ROW LEVEL SECURITY;

CREATE POLICY "moves_read_own"
  ON public.game_moves FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.game_participants gp
      WHERE gp.game_id = game_id AND gp.user_id = auth.uid()
    )
  );

CREATE POLICY "moves_insert_own"
  ON public.game_moves FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- daily_puzzles: all authenticated + guests can read active puzzles
ALTER TABLE public.daily_puzzles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "puzzles_read_active"
  ON public.daily_puzzles FOR SELECT
  USING (is_active = true);

-- daily_puzzle_attempts: read/write own attempts only
ALTER TABLE public.daily_puzzle_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "attempts_read_own"
  ON public.daily_puzzle_attempts FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "attempts_insert_own"
  ON public.daily_puzzle_attempts FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "attempts_update_own"
  ON public.daily_puzzle_attempts FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- leaderboard_entries: all can read
ALTER TABLE public.leaderboard_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "leaderboard_read_all"
  ON public.leaderboard_entries FOR SELECT
  USING (true);

-- Admin tables: deny all direct access, mutations go through service-role only
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.word_lists ENABLE ROW LEVEL SECURITY;

-- Admins can read their own record
CREATE POLICY "admin_users_read_own"
  ON public.admin_users FOR SELECT
  USING (user_id = auth.uid());

-- word_lists: all can read active words (needed for client-side validation)
CREATE POLICY "word_lists_read_active"
  ON public.word_lists FOR SELECT
  USING (is_active = true);

-- system_settings: all can read (needed for maintenance mode checks)
CREATE POLICY "settings_read_all"
  ON public.system_settings FOR SELECT
  USING (true);
