import type { Ship } from "@arcade-hub/types";
import { processShot, isGameOver, STANDARD_FLEET, TOTAL_SHIP_CELLS, validateShipPlacement } from "@arcade-hub/game-logic/battleship";
import type { Room, RoomPlayer } from "./RoomManager.js";

export type GamePhase = "waiting" | "placement" | "playing" | "game_over";

export interface PlayerGameState {
  ships: Ship[];
  shotsReceived: Array<{ row: number; col: number; hit: boolean }>;
  ready: boolean;
  shotsFired: number;
}

export interface GameRoomState {
  roomCode: string;
  phase: GamePhase;
  hostState: PlayerGameState;
  guestState: PlayerGameState;
  currentTurnPlayerId: string; // host.id or guest.id
  hostId: string;
  guestId: string;
  winnerId: string | null;
  totalTurns: number;
  startedAt: number | null;
}

function emptyPlayerState(): PlayerGameState {
  return {
    ships: [],
    shotsReceived: [],
    ready: false,
    shotsFired: 0,
  };
}

export class GameRoom {
  state: GameRoomState;

  constructor(room: Room) {
    if (!room.guest) throw new Error("Cannot start game without two players");

    this.state = {
      roomCode: room.code,
      phase: "placement",
      hostState: emptyPlayerState(),
      guestState: emptyPlayerState(),
      currentTurnPlayerId: room.host.id,
      hostId: room.host.id,
      guestId: room.guest.id,
      winnerId: null,
      totalTurns: 0,
      startedAt: null,
    };
  }

  getPlayerState(playerId: string): PlayerGameState {
    if (playerId === this.state.hostId) return this.state.hostState;
    if (playerId === this.state.guestId) return this.state.guestState;
    throw new Error("Player not in this room");
  }

  getOpponentState(playerId: string): PlayerGameState {
    if (playerId === this.state.hostId) return this.state.guestState;
    if (playerId === this.state.guestId) return this.state.hostState;
    throw new Error("Player not in this room");
  }

  placeShips(playerId: string, ships: Ship[]): boolean {
    if (this.state.phase !== "placement") return false;

    if (!validateShipPlacement(ships, 10, false)) {
      return false;
    }

    // Validate fleet composition
    if (ships.length !== STANDARD_FLEET.length) return false;
    const sortedPlaced = [...ships].sort((a, b) => a.definition.name.localeCompare(b.definition.name));
    const sortedStandard = [...STANDARD_FLEET].sort((a, b) => a.name.localeCompare(b.name));
    for (let i = 0; i < sortedPlaced.length; i++) {
      if (
        sortedPlaced[i]!.definition.name !== sortedStandard[i]!.name ||
        sortedPlaced[i]!.definition.size !== sortedStandard[i]!.size
      ) {
        return false;
      }
    }

    const playerState = this.getPlayerState(playerId);
    playerState.ships = ships.map((s) => ({ ...s, hits: [], isSunk: false }));
    playerState.ready = true;

    // Start game if both players ready
    if (this.state.hostState.ready && this.state.guestState.ready) {
      this.state.phase = "playing";
      this.state.startedAt = Date.now();
      // Host goes first
      this.state.currentTurnPlayerId = this.state.hostId;
    }

    return true;
  }

  fireShot(
    shooterId: string,
    row: number,
    col: number,
  ): {
    valid: boolean;
    result?: ReturnType<typeof processShot>;
    gameOver?: boolean;
    winnerId?: string;
  } {
    if (this.state.phase !== "playing") return { valid: false };
    if (this.state.currentTurnPlayerId !== shooterId) return { valid: false };

    // Validate coordinates
    if (row < 0 || row > 9 || col < 0 || col > 9) return { valid: false };

    const opponentState = this.getOpponentState(shooterId);
    const shooterState = this.getPlayerState(shooterId);

    // Check not already shot here
    const alreadyShot = opponentState.shotsReceived.some(
      (s) => s.row === row && s.col === col,
    );
    if (alreadyShot) return { valid: false };

    const result = processShot(row, col, opponentState.ships);

    opponentState.shotsReceived.push({ row, col, hit: result.hit });
    shooterState.shotsFired++;
    this.state.totalTurns++;

    if (result.gameOver) {
      this.state.phase = "game_over";
      this.state.winnerId = shooterId;
    } else {
      // Switch turn
      this.state.currentTurnPlayerId =
        this.state.currentTurnPlayerId === this.state.hostId
          ? this.state.guestId
          : this.state.hostId;
    }

    return { valid: true, result, gameOver: result.gameOver, winnerId: this.state.winnerId ?? undefined };
  }

  isCurrentTurn(playerId: string): boolean {
    return this.state.currentTurnPlayerId === playerId;
  }

  getPlayerShotsFired(playerId: string): number {
    return this.getPlayerState(playerId).shotsFired;
  }

  getTotalShipCells(): number {
    return TOTAL_SHIP_CELLS;
  }
}
