"use client";

import { memo } from "react";
import { SudokuCell } from "./SudokuCell";
import type { SudokuCellState } from "@arcade-hub/types";

interface SudokuGridProps {
  cells: SudokuCellState[][];
  selectedCell: [number, number] | null;
  onCellClick: (row: number, col: number) => void;
}

export const SudokuGrid = memo(function SudokuGrid({
  cells,
  selectedCell,
  onCellClick,
}: SudokuGridProps) {
  return (
    <div
      className="border-2 border-foreground/60 rounded-sm overflow-hidden"
      style={{ width: "min(90vw, 450px)", height: "min(90vw, 450px)" }}
      role="grid"
      aria-label="Sudoku grid"
    >
      <div className="grid grid-cols-9 w-full h-full">
        {cells.map((row, ri) =>
          row.map((cell, ci) => (
            <SudokuCell
              key={`${ri}-${ci}`}
              cell={cell}
              row={ri}
              col={ci}
              isSelected={selectedCell?.[0] === ri && selectedCell?.[1] === ci}
              onClick={onCellClick}
            />
          )),
        )}
      </div>
    </div>
  );
});
