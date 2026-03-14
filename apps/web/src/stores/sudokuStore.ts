import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SudokuCellState, Difficulty, SudokuGrid } from "@arcade-hub/types";
import { findConflicts } from "@arcade-hub/game-logic/sudoku";

interface SudokuState {
  puzzleId: string | null;
  puzzleDate: string | null;
  difficulty: Difficulty | null;
  cells: SudokuCellState[][];
  selectedCell: [number, number] | null;
  hintsUsed: number;
  startedAt: number | null;
  completedAt: number | null;
  isComplete: boolean;
  isPencilMode: boolean;
  score: number | null;
  elapsedSecs: number;

  // Actions
  setPuzzle: (puzzleId: string, date: string, puzzle: SudokuGrid, difficulty: Difficulty) => void;
  selectCell: (row: number, col: number) => void;
  setValue: (value: number) => void;
  togglePencilMark: (value: number) => void;
  togglePencilMode: () => void;
  useHint: (solution: SudokuGrid) => boolean;
  setComplete: (score: number) => void;
  tick: () => void;
  reset: () => void;
}

function initCells(puzzle: SudokuGrid): SudokuCellState[][] {
  return puzzle.map((row) =>
    row.map((value) => ({
      value,
      isGiven: value !== 0,
      pencilMarks: [],
      isError: false,
      isHighlighted: false,
    })),
  );
}

function getCurrentGrid(cells: SudokuCellState[][]): SudokuGrid {
  return cells.map((row) => row.map((cell) => cell.value));
}

const EMPTY_CELLS: SudokuCellState[][] = Array.from({ length: 9 }, () =>
  Array.from({ length: 9 }, () => ({
    value: 0,
    isGiven: false,
    pencilMarks: [],
    isError: false,
    isHighlighted: false,
  })),
);

export const useSudokuStore = create<SudokuState>()(
  persist(
    (set, get) => ({
      puzzleId: null,
      puzzleDate: null,
      difficulty: null,
      cells: EMPTY_CELLS,
      selectedCell: null,
      hintsUsed: 0,
      startedAt: null,
      completedAt: null,
      isComplete: false,
      isPencilMode: false,
      score: null,
      elapsedSecs: 0,

      setPuzzle(puzzleId, date, puzzle, difficulty) {
        const state = get();
        if (state.puzzleId === puzzleId) return; // Already loaded
        set({
          puzzleId,
          puzzleDate: date,
          difficulty,
          cells: initCells(puzzle),
          selectedCell: null,
          hintsUsed: 0,
          startedAt: Date.now(),
          completedAt: null,
          isComplete: false,
          score: null,
          elapsedSecs: 0,
        });
      },

      selectCell(row, col) {
        const { cells } = get();
        // Highlight related cells (same row, col, box)
        const newCells = cells.map((r, ri) =>
          r.map((cell, ci) => {
            const sameRow = ri === row;
            const sameCol = ci === col;
            const sameBox =
              Math.floor(ri / 3) === Math.floor(row / 3) &&
              Math.floor(ci / 3) === Math.floor(col / 3);
            return { ...cell, isHighlighted: sameRow || sameCol || sameBox };
          }),
        );
        set({ selectedCell: [row, col], cells: newCells });
      },

      setValue(value) {
        const { selectedCell, cells, isComplete } = get();
        if (!selectedCell || isComplete) return;
        const [row, col] = selectedCell;
        const cell = cells[row]![col]!;
        if (cell.isGiven) return;

        const newCells = cells.map((r, ri) =>
          r.map((c, ci) => {
            if (ri === row && ci === col) {
              return { ...c, value, pencilMarks: [], isError: false };
            }
            return c;
          }),
        );

        // Recheck conflicts
        const grid = getCurrentGrid(newCells);
        const conflicts = findConflicts(grid);
        const conflictSet = new Set(conflicts.map(([r, c]) => `${r},${c}`));

        const finalCells = newCells.map((r, ri) =>
          r.map((c, ci) => ({ ...c, isError: conflictSet.has(`${ri},${ci}`) })),
        );

        set({ cells: finalCells });
      },

      togglePencilMark(value) {
        const { selectedCell, cells, isComplete } = get();
        if (!selectedCell || isComplete) return;
        const [row, col] = selectedCell;
        const cell = cells[row]![col]!;
        if (cell.isGiven || cell.value !== 0) return;

        const marks = cell.pencilMarks.includes(value)
          ? cell.pencilMarks.filter((m) => m !== value)
          : [...cell.pencilMarks, value].sort((a, b) => a - b);

        const newCells = cells.map((r, ri) =>
          r.map((c, ci) =>
            ri === row && ci === col ? { ...c, pencilMarks: marks } : c,
          ),
        );
        set({ cells: newCells });
      },

      togglePencilMode() {
        set((s) => ({ isPencilMode: !s.isPencilMode }));
      },

      useHint(solution) {
        const { selectedCell, cells, isComplete } = get();
        if (!selectedCell || isComplete) return false;
        const [row, col] = selectedCell;
        const cell = cells[row]![col]!;
        if (cell.isGiven || cell.value === solution[row]![col]) return false;

        const correctValue = solution[row]![col]!;
        const newCells = cells.map((r, ri) =>
          r.map((c, ci) =>
            ri === row && ci === col
              ? { ...c, value: correctValue, pencilMarks: [], isError: false, isGiven: true }
              : c,
          ),
        );

        set((s) => ({ cells: newCells, hintsUsed: s.hintsUsed + 1 }));
        return true;
      },

      setComplete(score) {
        set({ isComplete: true, completedAt: Date.now(), score });
      },

      tick() {
        set((s) => ({ elapsedSecs: s.elapsedSecs + 1 }));
      },

      reset() {
        set({
          puzzleId: null,
          puzzleDate: null,
          difficulty: null,
          cells: EMPTY_CELLS,
          selectedCell: null,
          hintsUsed: 0,
          startedAt: null,
          completedAt: null,
          isComplete: false,
          isPencilMode: false,
          score: null,
          elapsedSecs: 0,
        });
      },
    }),
    {
      name: "sudoku-state",
      partialize: (state) => ({
        puzzleId: state.puzzleId,
        puzzleDate: state.puzzleDate,
        difficulty: state.difficulty,
        cells: state.cells,
        hintsUsed: state.hintsUsed,
        startedAt: state.startedAt,
        completedAt: state.completedAt,
        isComplete: state.isComplete,
        score: state.score,
        elapsedSecs: state.elapsedSecs,
      }),
    },
  ),
);
