"use client";

import { useBattleshipStore } from "@/stores/battleshipStore";
import { useBattleship } from "@/hooks/useBattleship";
import { GameLobby } from "./GameLobby";
import { ShipPlacement } from "./ShipPlacement";
import { BattleshipBoard } from "./BattleshipBoard";
import { Button } from "@/components/ui/button";
import type { Ship } from "@arcade-hub/types";

export function BattleshipGame() {
  const store = useBattleshipStore();
  const { roomCode, createRoom, joinRoom, leaveRoom, placeShips, fireShot } = useBattleship();

  if (store.phase === "waiting") {
    return (
      <GameLobby
        onCreateRoom={createRoom}
        onJoinRoom={joinRoom}
        isConnecting={false}
      />
    );
  }

  if (store.phase === "placement") {
    return (
      <div className="flex flex-col items-center gap-4 py-6 px-4">
        {roomCode && (
          <div className="flex items-center gap-3 p-3 rounded-md bg-muted text-sm">
            <span className="text-muted-foreground">Room:</span>
            <span className="font-mono font-bold tracking-widest text-lg">{roomCode}</span>
            {!store.opponentName && (
              <span className="text-muted-foreground">Waiting for opponent...</span>
            )}
            {store.opponentName && (
              <span className="text-green-600 dark:text-green-400">vs {store.opponentName}</span>
            )}
          </div>
        )}
        {store.opponentName ? (
          <ShipPlacement onConfirm={(ships: Ship[]) => placeShips(ships)} />
        ) : (
          <div className="text-muted-foreground text-sm animate-pulse">
            Waiting for opponent to join...
          </div>
        )}
        <Button variant="ghost" size="sm" onClick={leaveRoom}>
          Leave room
        </Button>
      </div>
    );
  }

  if (store.phase === "playing" || store.phase === "game_over") {
    return (
      <div className="flex flex-col items-center gap-6 py-6 px-4">
        {/* Status bar */}
        <div className="flex items-center justify-between w-full max-w-2xl">
          <div className="text-sm font-medium">
            {store.phase === "playing"
              ? store.isMyTurn
                ? "🎯 Your turn — click a cell to fire"
                : `⏳ ${store.opponentName ?? "Opponent"}'s turn`
              : store.winner === "me"
                ? "🏆 You won!"
                : "💀 You lost"}
          </div>
          <Button variant="ghost" size="sm" onClick={leaveRoom}>
            {store.phase === "game_over" ? "New game" : "Forfeit"}
          </Button>
        </div>

        {/* Boards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl">
          <BattleshipBoard
            grid={store.myGrid}
            isOpponent={false}
            isMyTurn={store.isMyTurn}
            label="Your fleet"
          />
          <BattleshipBoard
            grid={store.opponentGrid}
            isOpponent
            isMyTurn={store.isMyTurn}
            label={`${store.opponentName ?? "Opponent"}'s fleet`}
            onCellClick={(row, col) => fireShot(row, col)}
          />
        </div>
      </div>
    );
  }

  return null;
}
