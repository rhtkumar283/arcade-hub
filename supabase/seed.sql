-- Dev seed: sample puzzles and admin user
-- Run after migrations in local dev environment

-- Insert admin user (requires auth.users entry to exist first)
-- This is typically done by signing up via the app, then running:
-- INSERT INTO public.admin_users (user_id, role, permissions)
-- VALUES ('<uuid-from-auth.users>', 'super_admin', '{}');

-- Sample Wordle puzzles for the next 7 days
INSERT INTO public.daily_puzzles (game_type, puzzle_date, puzzle_data, is_active)
VALUES
  ('wordle', CURRENT_DATE,       '{"answer": "CRANE"}'::jsonb, true),
  ('wordle', CURRENT_DATE + 1,   '{"answer": "STARE"}'::jsonb, true),
  ('wordle', CURRENT_DATE + 2,   '{"answer": "PLANT"}'::jsonb, true),
  ('wordle', CURRENT_DATE + 3,   '{"answer": "SLUMP"}'::jsonb, true),
  ('wordle', CURRENT_DATE + 4,   '{"answer": "GRIND"}'::jsonb, true),
  ('wordle', CURRENT_DATE + 5,   '{"answer": "FROST"}'::jsonb, true),
  ('wordle', CURRENT_DATE + 6,   '{"answer": "BLAZE"}'::jsonb, true)
ON CONFLICT (game_type, puzzle_date, COALESCE(difficulty, 'none')) DO NOTHING;

-- Sample word list entries (just a few for dev)
INSERT INTO public.word_lists (word, game_type, is_valid_guess, is_answer)
VALUES
  ('CRANE', 'wordle', true, true),
  ('STARE', 'wordle', true, true),
  ('PLANT', 'wordle', true, true),
  ('SLUMP', 'wordle', true, true),
  ('GRIND', 'wordle', true, true),
  ('FROST', 'wordle', true, true),
  ('BLAZE', 'wordle', true, true),
  ('ABOUT', 'wordle', true, false),
  ('ADIEU', 'wordle', true, false),
  ('AUDIO', 'wordle', true, false)
ON CONFLICT (word) DO NOTHING;
