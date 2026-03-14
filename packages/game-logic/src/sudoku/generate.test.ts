import { describe, it, expect } from "vitest";
import { generatePuzzle } from "./generate.js";
import { isSolved } from "./validate.js";
import { solve } from "./solve.js";
import type { Difficulty } from "@arcade-hub/types";

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

describe("generatePuzzle", () => {
  for (const difficulty of DIFFICULTIES) {
    it(`generates a valid ${difficulty} puzzle`, () => {
      const { puzzle, solution } = generatePuzzle(difficulty);

      // Grid dimensions
      expect(puzzle).toHaveLength(9);
      expect(solution).toHaveLength(9);
      puzzle.forEach((row) => expect(row).toHaveLength(9));
      solution.forEach((row) => expect(row).toHaveLength(9));
    });

    it(`${difficulty} solution is a valid complete Sudoku`, () => {
      const { solution } = generatePuzzle(difficulty);
      // All cells filled (no zeros)
      const hasEmpty = solution.some((row) => row.some((v) => v === 0));
      expect(hasEmpty).toBe(false);
      // All values 1-9
      const allValid = solution.every((row) =>
        row.every((v) => v >= 1 && v <= 9),
      );
      expect(allValid).toBe(true);
    });

    it(`${difficulty} puzzle is solvable to the solution`, () => {
      const { puzzle, solution } = generatePuzzle(difficulty);
      const copy = puzzle.map((r) => [...r]);
      const solved = solve(copy);
      expect(solved).toBe(true);
      expect(isSolved(copy, solution)).toBe(true);
    });

    it(`${difficulty} puzzle has correct number of givens`, () => {
      const { puzzle } = generatePuzzle(difficulty);
      const givens = puzzle.flat().filter((v) => v !== 0).length;
      const expectedRanges: Record<Difficulty, [number, number]> = {
        easy: [30, 42],
        medium: [24, 34],
        hard: [18, 28],
      };
      const [min, max] = expectedRanges[difficulty];
      expect(givens).toBeGreaterThanOrEqual(min);
      expect(givens).toBeLessThanOrEqual(max);
    });
  }
});
