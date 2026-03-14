export type CellState = "empty" | "ship" | "hit" | "miss" | "sunk";
export type BattleshipGrid = CellState[][];
export type Orientation = "horizontal" | "vertical";

export interface ShipDefinition {
  name: string;
  size: number;
}

export interface Ship {
  definition: ShipDefinition;
  positions: Array<[number, number]>; // [row, col]
  orientation: Orientation;
  hits: Array<[number, number]>;
  isSunk: boolean;
}

export interface ShotResult {
  hit: boolean;
  sunk: boolean;
  shipName?: string;
  gameOver: boolean;
  position: [number, number];
}

export interface IncomingShotResult {
  hit: boolean;
  sunk: boolean;
  shipName?: string;
  position: [number, number];
}

export type BattleshipGamePhase = "waiting" | "placement" | "playing" | "game_over";

export interface BattleshipGameState {
  phase: BattleshipGamePhase;
  myGrid: BattleshipGrid;
  opponentGrid: BattleshipGrid;
  myShips: Ship[];
  isMyTurn: boolean;
  winner: "me" | "opponent" | null;
  roomCode: string | null;
  opponentName: string | null;
}

export interface GameOverResult {
  winner: string; // userId or guestSessionId
  loser: string;
  winnerScore: number;
  loserScore: number;
  totalTurns: number;
}
