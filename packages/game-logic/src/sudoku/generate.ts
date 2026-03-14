import type { Difficulty, SudokuGrid } from "@arcade-hub/types";
import { solveWithShuffle, countSolutions } from "./solve.js";

const GIVENS_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 36,
  medium: 28,
  hard: 22,
};

function emptyGrid(): SudokuGrid {
  return Array.from({ length: 9 }, () => new Array(9).fill(0) as number[]);
}

function deepCopy(grid: SudokuGrid): SudokuGrid {
  return grid.map((row) => [...row]);
}

/**
 * Generates a valid Sudoku puzzle with a unique solution.
 */
export function generatePuzzle(difficulty: Difficulty): { puzzle: SudokuGrid; solution: SudokuGrid } {
  // 1. Generate a complete valid grid
  const solution = emptyGrid();
  solveWithShuffle(solution);

  // 2. Remove cells while maintaining unique solution
  const puzzle = deepCopy(solution);
  const targetGivens = GIVENS_BY_DIFFICULTY[difficulty];
  const totalCells = 81;
  const cellsToRemove = totalCells - targetGivens;

  // Generate random cell removal order
  const cells: Array<[number, number]> = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      cells.push([r, c]);
    }
  }

  // Fisher-Yates shuffle
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j]!, cells[i]!];
  }

  let removed = 0;
  for (const [row, col] of cells) {
    if (removed >= cellsToRemove) break;

    const backup = puzzle[row]![col]!;
    puzzle[row]![col] = 0;

    // Verify unique solution
    if (countSolutions(puzzle, 2) !== 1) {
      puzzle[row]![col] = backup; // Restore if not unique
    } else {
      removed++;
    }
  }

  return { puzzle, solution };
}
