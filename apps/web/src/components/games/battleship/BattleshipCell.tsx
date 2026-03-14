"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";
import type { CellState } from "@arcade-hub/types";

interface BattleshipCellProps {
  state: CellState;
  isOpponent: boolean;
  row: number;
  col: number;
  isMyTurn: boolean;
  onClick?: (row: number, col: number) => void;
}

const CELL_CLASSES: Record<CellState, string> = {
  empty: "bg-blue-100 dark:bg-blue-950 hover:bg-blue-200 dark:hover:bg-blue-900",
  ship: "bg-slate-400 dark:bg-slate-600",
  hit: "bg-red-500",
  miss: "bg-blue-300 dark:bg-blue-800",
  sunk: "bg-red-800",
};

export const BattleshipCell = memo(function BattleshipCell({
  state,
  isOpponent,
  row,
  col,
  isMyTurn,
  onClick,
}: BattleshipCellProps) {
  const canClick =
    isOpponent && isMyTurn && (state === "empty") && onClick;

  const displayState = isOpponent && state === "ship" ? "empty" : state;

  return (
    <button
      onClick={canClick ? () => onClick(row, col) : undefined}
      disabled={!canClick}
      className={cn(
        "w-full h-full border border-blue-200 dark:border-blue-900 transition-colors",
        CELL_CLASSES[displayState],
        canClick && "cursor-crosshair hover:opacity-80 active:scale-95",
        !canClick && "cursor-default",
      )}
      aria-label={`${isOpponent ? "Opponent" : "Your"} cell row ${row + 1} col ${col + 1}: ${displayState}`}
    >
      {state === "hit" && <span className="text-white text-xs">💥</span>}
      {state === "sunk" && <span className="text-white text-xs">✕</span>}
      {state === "miss" && <span className="text-blue-400 text-xs">·</span>}
    </button>
  );
});
