import type { GameType } from "./auth.js";

export type GameStatus = "waiting" | "active" | "completed" | "abandoned";
export type GameResult = "win" | "loss" | "draw" | "abandoned";
export type ParticipantRole = "player" | "spectator";

export interface Game {
  id: string;
  game_type: GameType;
  status: GameStatus;
  config: Record<string, unknown>;
  created_by: string | null;
  started_at: string | null;
  ended_at: string | null;
  created_at: string;
}

export interface GameParticipant {
  id: string;
  game_id: string;
  user_id: string | null;
  guest_session: string | null;
  role: ParticipantRole;
  score: number;
  rank: number | null;
  result: GameResult | null;
  joined_at: string;
}

export interface GameMove {
  id: string;
  game_id: string;
  user_id: string | null;
  move_number: number;
  move_data: Record<string, unknown>;
  created_at: string;
}

export interface GameState {
  game_id: string;
  state_data: Record<string, unknown>;
  updated_at: string;
}
