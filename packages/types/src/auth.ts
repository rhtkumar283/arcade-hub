export interface UserProfile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  is_guest: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserGameStats {
  id: string;
  user_id: string;
  game_type: GameType;
  games_played: number;
  games_won: number;
  current_streak: number;
  max_streak: number;
  total_score: number;
  avg_time_secs: number | null;
  updated_at: string;
}

export type AdminRole = "super_admin" | "game_admin" | "moderator" | "analyst";

export interface AdminUser {
  user_id: string;
  role: AdminRole;
  permissions: Record<string, unknown>;
  created_by: string | null;
  created_at: string;
}

export interface GuestSession {
  guestSessionId: string;
  createdAt: number;
}

export type GameType = "wordle" | "sudoku" | "battleship";
