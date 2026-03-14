"use client";

import { memo } from "react";
import { BattleshipCell } from "./BattleshipCell";
import type { BattleshipGrid } from "@arcade-hub/types";

interface BattleshipBoardProps {
  grid: BattleshipGrid;
  isOpponent: boolean;
  isMyTurn: boolean;
  label: string;
  onCellClick?: (row: number, col: number) => void;
}

const COL_LABELS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

export const BattleshipBoard = memo(function BattleshipBoard({
  grid,
  isOpponent,
  isMyTurn,
  label,
  onCellClick,
}: BattleshipBoardProps) {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="text-sm font-semibold text-center text-muted-foreground mb-1">{label}</h3>
      {/* Column labels */}
      <div className="flex">
        <div className="w-6" />
        {COL_LABELS.map((l) => (
          <div key={l} className="flex-1 text-center text-xs text-muted-foreground">{l}</div>
        ))}
      </div>
      {grid.map((row, ri) => (
        <div key={ri} className="flex items-center">
          <div className="w-6 text-xs text-muted-foreground text-center">{ri + 1}</div>
          <div className="flex flex-1" style={{ height: "min(4vw, 36px)" }}>
            {row.map((cell, ci) => (
              <div key={ci} className="flex-1">
                <BattleshipCell
                  state={cell}
                  isOpponent={isOpponent}
                  row={ri}
                  col={ci}
                  isMyTurn={isMyTurn}
                  onClick={onCellClick}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
});
