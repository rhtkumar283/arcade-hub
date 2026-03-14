"use client";

import { useSudokuStore } from "@/stores/sudokuStore";
import { useSudoku } from "@/hooks/useSudoku";
import { SudokuGrid } from "./SudokuGrid";
import { SudokuControls } from "./SudokuControls";
import { ShareResult } from "@/components/shared/ShareResult";
import { formatDuration } from "@/lib/utils";
import type { Difficulty } from "@arcade-hub/types";

interface SudokuGameProps {
  difficulty: Difficulty;
}

export function SudokuGame({ difficulty }: SudokuGameProps) {
  const { puzzle, loading, handleCellClick, handleNumberInput, handleDelete, handleHint } =
    useSudoku(difficulty);

  const { cells, selectedCell, isPencilMode, hintsUsed, isComplete, score, elapsedSecs, puzzleDate, togglePencilMode } =
    useSudokuStore();

  if (loading) {
    return (
      <div className="flex items-center justify-center flex-1 py-16">
        <div className="animate-pulse text-muted-foreground">Loading puzzle...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 py-6 px-4">
      {/* Header */}
      <div className="flex items-center justify-between w-full max-w-[450px]">
        <div>
          <h1 className="text-2xl font-bold">Sudoku</h1>
          <p className="text-sm text-muted-foreground capitalize">{difficulty}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono font-bold tabular-nums">
            {formatDuration(elapsedSecs)}
          </div>
          {isComplete && (
            <div className="text-sm text-muted-foreground">Complete!</div>
          )}
        </div>
      </div>

      {/* Completion banner */}
      {isComplete && (
        <div className="rounded-md bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 px-4 py-2 text-sm font-medium flex items-center gap-3 w-full max-w-[450px]">
          <span>Solved in {formatDuration(elapsedSecs)}! Score: {score ?? 0}</span>
          <ShareResult
            gameType="sudoku"
            date={puzzleDate ?? ""}
            success
            timeSecs={elapsedSecs}
            score={score ?? 0}
          />
        </div>
      )}

      {/* Grid */}
      <SudokuGrid
        cells={cells}
        selectedCell={selectedCell}
        onCellClick={handleCellClick}
      />

      {/* Controls */}
      <SudokuControls
        onNumberClick={handleNumberInput}
        onDelete={handleDelete}
        onHint={handleHint}
        onTogglePencil={togglePencilMode}
        isPencilMode={isPencilMode}
        hintsUsed={hintsUsed}
        disabled={isComplete}
      />
    </div>
  );
}
