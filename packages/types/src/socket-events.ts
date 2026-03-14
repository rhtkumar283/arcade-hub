import type { Ship, ShotResult, IncomingShotResult, BattleshipGrid, GameOverResult } from "./battleship.js";

export interface GameConfig {
  gridSize: number;
  fleet: Array<{ name: string; size: number }>;
}

// Client → Server events
export interface ClientToServerEvents {
  "battleship:place_ships": (ships: Ship[]) => void;
  "battleship:fire": (row: number, col: number) => void;
  "battleship:rematch": () => void;
  "room:create": () => void;
  "room:join": (code: string) => void;
  "room:leave": () => void;
}

// Server → Client events
export interface ServerToClientEvents {
  "room:created": (roomCode: string) => void;
  "room:joined": (roomCode: string, opponentName: string) => void;
  "room:error": (message: string) => void;
  "battleship:game_start": (yourGrid: BattleshipGrid, config: GameConfig) => void;
  "battleship:opponent_ready": () => void;
  "battleship:your_turn": () => void;
  "battleship:opponent_turn": () => void;
  "battleship:shot_result": (result: ShotResult) => void;
  "battleship:incoming_shot": (result: IncomingShotResult) => void;
  "battleship:game_over": (result: GameOverResult) => void;
  "battleship:opponent_left": () => void;
}

// Server ↔ Server (inter-server events for clustering)
export interface InterServerEvents {
  ping: () => void;
}

// Socket data (attached to socket object)
export interface SocketData {
  userId: string | null;
  guestSessionId: string | null;
  username: string;
  roomCode: string | null;
}
