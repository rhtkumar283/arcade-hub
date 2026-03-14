-- Migration 0005: Admin tables

CREATE TYPE admin_role AS ENUM ('super_admin', 'game_admin', 'moderator', 'analyst');

CREATE TABLE public.admin_users (
  user_id     UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        admin_role NOT NULL,
  permissions JSONB NOT NULL DEFAULT '{}',
  created_by  UUID REFERENCES auth.users(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.admin_audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id    UUID NOT NULL REFERENCES auth.users(id),
  action      TEXT NOT NULL,
  target_type TEXT,
  target_id   TEXT,
  metadata    JSONB NOT NULL DEFAULT '{}',
  ip_address  INET,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.word_lists (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  word            TEXT NOT NULL UNIQUE,
  word_length     INT GENERATED ALWAYS AS (length(word)) STORED,
  game_type       game_type NOT NULL,
  is_valid_guess  BOOLEAN NOT NULL DEFAULT TRUE,
  is_answer       BOOLEAN NOT NULL DEFAULT FALSE,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  added_by        UUID REFERENCES auth.users(id),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.system_settings (
  key         TEXT PRIMARY KEY,
  value       JSONB NOT NULL,
  description TEXT,
  updated_by  UUID REFERENCES auth.users(id),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default settings
INSERT INTO public.system_settings (key, value, description)
VALUES
  ('maintenance_mode',  'false'::jsonb,  'Put site in maintenance mode'),
  ('games_enabled',     '{"wordle":true,"sudoku":true,"battleship":true}'::jsonb, 'Toggle games on/off'),
  ('max_game_duration', '3600'::jsonb,   'Max game duration in seconds before auto-abandoning'),
  ('guest_play',        'true'::jsonb,   'Allow guest (unauthenticated) play');

CREATE INDEX idx_audit_logs_admin ON public.admin_audit_logs (admin_id, created_at DESC);
CREATE INDEX idx_audit_logs_created_at ON public.admin_audit_logs (created_at DESC);
CREATE INDEX idx_word_lists_game ON public.word_lists (game_type, is_active, is_answer);
CREATE INDEX idx_admin_users_role ON public.admin_users (role);
