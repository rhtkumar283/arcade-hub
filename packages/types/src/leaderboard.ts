import type { GameType } from "./auth.js";

export type LeaderboardPeriod = "daily" | "weekly" | "all_time";

export interface LeaderboardEntry {
  id: string;
  user_id: string;
  game_type: GameType;
  period: LeaderboardPeriod;
  period_key: string;
  score: number;
  rank: number | null;
  updated_at: string;
  // Joined from user_profiles
  username?: string;
  display_name?: string | null;
  avatar_url?: string | null;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  userRank?: number | null;
  total: number;
  period: LeaderboardPeriod;
  periodKey: string;
}
