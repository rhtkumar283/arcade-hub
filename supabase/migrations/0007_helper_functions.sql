-- Migration 0007: Helper RPC functions

-- Called by ws-server after a Battleship game ends to update user_game_stats
CREATE OR REPLACE FUNCTION public.upsert_game_stats(
  p_user_id   UUID,
  p_game_type TEXT,
  p_won       BOOLEAN,
  p_score     INT
)
RETURNS void AS $$
DECLARE
  v_current_streak INT;
  v_max_streak     INT;
BEGIN
  -- Get current streak and max streak
  SELECT current_streak, max_streak
  INTO v_current_streak, v_max_streak
  FROM public.user_game_stats
  WHERE user_id = p_user_id AND game_type = p_game_type;

  IF NOT FOUND THEN
    -- First game ever for this user+game_type
    INSERT INTO public.user_game_stats (
      user_id, game_type, games_played, games_won,
      current_streak, max_streak, total_score
    )
    VALUES (
      p_user_id, p_game_type, 1,
      CASE WHEN p_won THEN 1 ELSE 0 END,
      CASE WHEN p_won THEN 1 ELSE 0 END,
      CASE WHEN p_won THEN 1 ELSE 0 END,
      p_score
    );
  ELSE
    -- Update existing record
    UPDATE public.user_game_stats
    SET
      games_played   = games_played + 1,
      games_won      = games_won + CASE WHEN p_won THEN 1 ELSE 0 END,
      current_streak = CASE WHEN p_won THEN v_current_streak + 1 ELSE 0 END,
      max_streak     = GREATEST(max_streak, CASE WHEN p_won THEN v_current_streak + 1 ELSE max_streak END),
      total_score    = total_score + p_score,
      updated_at     = NOW()
    WHERE user_id = p_user_id AND game_type = p_game_type;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute to service role (used by ws-server and API routes)
-- Note: only callable via service role client (not anon/authenticated RLS)
```
