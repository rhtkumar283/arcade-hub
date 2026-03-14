import type { SudokuGrid } from "@arcade-hub/types";

/**
 * Returns true if placing `value` at (row, col) in `grid` is valid.
 */
export function isValidPlacement(grid: SudokuGrid, row: number, col: number, value: number): boolean {
  // Check row
  for (let c = 0; c < 9; c++) {
    if (c !== col && grid[row]![c] === value) return false;
  }

  // Check column
  for (let r = 0; r < 9; r++) {
    if (r !== row && grid[r]![col] === value) return false;
  }

  // Check 3x3 box
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (r !== row && c !== col && grid[r]![c] === value) return false;
    }
  }

  return true;
}

/**
 * Solves a Sudoku grid in-place using backtracking.
 * Returns true if a solution was found.
 */
export function solve(grid: SudokuGrid): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row]![col] !== 0) continue;

      // Shuffle to generate random solutions
      for (let value = 1; value <= 9; value++) {
        if (isValidPlacement(grid, row, col, value)) {
          grid[row]![col] = value;
          if (solve(grid)) return true;
          grid[row]![col] = 0;
        }
      }

      return false; // No valid value found → backtrack
    }
  }
  return true; // All cells filled
}

/**
 * Solves with shuffled value order for random puzzle generation.
 */
export function solveWithShuffle(grid: SudokuGrid): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row]![col] !== 0) continue;

      const values = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      for (const value of values) {
        if (isValidPlacement(grid, row, col, value)) {
          grid[row]![col] = value;
          if (solveWithShuffle(grid)) return true;
          grid[row]![col] = 0;
        }
      }

      return false;
    }
  }
  return true;
}

function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/**
 * Counts the number of solutions for a given puzzle (stops at 2).
 * Used to verify uniqueness.
 */
export function countSolutions(grid: SudokuGrid, limit = 2): number {
  let count = 0;

  function backtrack(g: SudokuGrid): void {
    if (count >= limit) return;

    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (g[row]![col] !== 0) continue;

        for (let v = 1; v <= 9; v++) {
          if (isValidPlacement(g, row, col, v)) {
            g[row]![col] = v;
            backtrack(g);
            g[row]![col] = 0;
          }
        }
        return; // Empty cell with no valid solution in this branch
      }
    }
    count++; // All cells filled → valid solution found
  }

  const copy = grid.map((row) => [...row]);
  backtrack(copy);
  return count;
}
