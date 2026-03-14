import type { SudokuGrid } from "@arcade-hub/types";
import { isValidPlacement } from "./solve.js";

/**
 * Validates a single cell move. Returns true if the value can be placed at (row, col).
 */
export function validateMove(grid: SudokuGrid, row: number, col: number, value: number): boolean {
  if (value < 1 || value > 9) return false;
  if (row < 0 || row > 8 || col < 0 || col > 8) return false;

  // Temporarily clear the cell to check placement validity
  const original = grid[row]![col];
  const tempGrid = grid.map((r) => [...r]);
  tempGrid[row]![col] = 0;

  return isValidPlacement(tempGrid, row, col, value);
}

/**
 * Returns true if the puzzle is fully and correctly solved.
 */
export function isSolved(grid: SudokuGrid, solution: SudokuGrid): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (grid[r]![c] !== solution[r]![c]) return false;
    }
  }
  return true;
}

/**
 * Returns coordinates of all conflicting cells given the current grid state.
 */
export function findConflicts(grid: SudokuGrid): Array<[number, number]> {
  const conflicts: Array<[number, number]> = [];

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const value = grid[r]![c];
      if (value === 0) continue;

      // Temporarily clear to use isValidPlacement
      const temp = grid.map((row) => [...row]);
      temp[r]![c] = 0;

      if (!isValidPlacement(temp, r, c, value)) {
        conflicts.push([r, c]);
      }
    }
  }

  return conflicts;
}
