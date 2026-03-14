import { create } from "zustand";
import type { BattleshipGameState, Ship, BattleshipGrid, CellState } from "@arcade-hub/types";

function emptyGrid(): BattleshipGrid {
  return Array.from({ length: 10 }, () => new Array<CellState>(10).fill("empty"));
}

interface BattleshipStoreState extends BattleshipGameState {
  shotsFired: number;
  // Actions
  setPhase: (phase: BattleshipGameState["phase"]) => void;
  setRoomCode: (code: string) => void;
  setOpponent: (name: string) => void;
  placeShips: (ships: Ship[]) => void;
  setMyGrid: (grid: BattleshipGrid) => void;
  recordShot: (row: number, col: number, hit: boolean, sunk: boolean) => void;
  recordIncoming: (row: number, col: number, hit: boolean) => void;
  setMyTurn: (myTurn: boolean) => void;
  setWinner: (winner: "me" | "opponent") => void;
  reset: () => void;
}

const initialState: BattleshipGameState & { shotsFired: number } = {
  phase: "waiting",
  myGrid: emptyGrid(),
  opponentGrid: emptyGrid(),
  myShips: [],
  isMyTurn: false,
  winner: null,
  roomCode: null,
  opponentName: null,
  shotsFired: 0,
};

export const useBattleshipStore = create<BattleshipStoreState>()((set) => ({
  ...initialState,

  setPhase(phase) {
    set({ phase });
  },

  setRoomCode(code) {
    set({ roomCode: code });
  },

  setOpponent(name) {
    set({ opponentName: name, phase: "placement" });
  },

  placeShips(ships) {
    set({ myShips: ships });
  },

  setMyGrid(grid) {
    set({ myGrid: grid });
  },

  recordShot(row, col, hit, sunk) {
    set((state) => {
      const newGrid = state.opponentGrid.map((r, ri) =>
        r.map((cell, ci) => {
          if (ri === row && ci === col) {
            return hit ? (sunk ? "sunk" : "hit") : "miss";
          }
          // If ship sunk, mark all its cells as sunk (handled via ship tracking)
          return cell;
        }),
      );
      return { opponentGrid: newGrid, shotsFired: state.shotsFired + 1 };
    });
  },

  recordIncoming(row, col, hit) {
    set((state) => {
      const newGrid = state.myGrid.map((r, ri) =>
        r.map((cell, ci) => {
          if (ri === row && ci === col) {
            return hit ? "hit" : "miss";
          }
          return cell;
        }),
      );
      return { myGrid: newGrid };
    });
  },

  setMyTurn(isMyTurn) {
    set({ isMyTurn });
  },

  setWinner(winner) {
    set({ winner, phase: "game_over" });
  },

  reset() {
    set(initialState);
  },
}));
