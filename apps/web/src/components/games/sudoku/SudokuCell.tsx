"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";
import type { SudokuCellState } from "@arcade-hub/types";

interface SudokuCellProps {
  cell: SudokuCellState;
  row: number;
  col: number;
  isSelected: boolean;
  onClick: (row: number, col: number) => void;
}

export const SudokuCell = memo(function SudokuCell({
  cell,
  row,
  col,
  isSelected,
  onClick,
}: SudokuCellProps) {
  const borderRight = col === 2 || col === 5 ? "border-r-2 border-r-foreground/40" : "border-r border-r-border";
  const borderBottom = row === 2 || row === 5 ? "border-b-2 border-b-foreground/40" : "border-b border-b-border";

  return (
    <button
      onClick={() => onClick(row, col)}
      className={cn(
        "w-full h-full flex items-center justify-center text-lg font-medium transition-colors select-none",
        "focus:outline-none",
        borderRight,
        borderBottom,
        isSelected && "bg-primary/20",
        !isSelected && cell.isHighlighted && "bg-muted/60",
        !isSelected && !cell.isHighlighted && "bg-background hover:bg-muted/30",
        cell.isError && "text-destructive",
        cell.isGiven && "text-foreground font-bold",
        !cell.isGiven && cell.value !== 0 && "text-primary",
      )}
      aria-label={`Row ${row + 1}, column ${col + 1}: ${cell.value || "empty"}`}
      aria-selected={isSelected}
    >
      {cell.value !== 0 ? (
        <span>{cell.value}</span>
      ) : cell.pencilMarks.length > 0 ? (
        <div className="grid grid-cols-3 gap-0 w-full h-full p-0.5">
          {Array.from({ length: 9 }, (_, i) => (
            <span
              key={i}
              className={cn(
                "flex items-center justify-center text-[8px] leading-none text-muted-foreground",
                !cell.pencilMarks.includes(i + 1) && "invisible",
              )}
            >
              {i + 1}
            </span>
          ))}
        </div>
      ) : null}
    </button>
  );
});
