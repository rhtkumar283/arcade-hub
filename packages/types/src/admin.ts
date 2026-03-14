import type { AdminRole, GameType } from "./auth.js";

export interface AdminAuditLog {
  id: string;
  admin_id: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
  // Joined
  admin_username?: string;
}

export interface AdminDashboardStats {
  activeUsersToday: number;
  gamesPlayedToday: number;
  dailyCompletionsToday: number;
  newSignupsToday: number;
  gamesPerHour: Array<{ hour: string; count: number }>;
}

export interface WordList {
  id: string;
  word: string;
  word_length: number;
  game_type: GameType;
  is_valid_guess: boolean;
  is_answer: boolean;
  is_active: boolean;
  added_by: string | null;
  created_at: string;
}

export interface SystemSettings {
  maintenance_mode: boolean;
  games_enabled: Record<GameType, boolean>;
  max_game_duration: number;
  guest_play: boolean;
}

export interface AdminUserRow {
  id: string;
  email: string | null;
  username: string;
  display_name: string | null;
  is_guest: boolean;
  created_at: string;
  is_banned: boolean;
  ban_reason?: string | null;
  games_played: number;
  total_score: number;
  admin_role?: AdminRole | null;
}

export interface PuzzleFormData {
  game_type: GameType;
  puzzle_date: string;
  difficulty?: "easy" | "medium" | "hard";
  puzzle_data: Record<string, unknown>;
}
