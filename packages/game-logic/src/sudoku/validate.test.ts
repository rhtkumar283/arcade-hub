import { describe, it, expect } from "vitest";
import { validateMove, isSolved, findConflicts } from "./validate.js";

function makeGrid(val = 0): number[][] {
  return Array.from({ length: 9 }, () => new Array(9).fill(val) as number[]);
}

function makeSolvedGrid(): number[][] {
  // A known valid solved Sudoku
  return [
    [5, 3, 4, 6, 7, 8, 9, 1, 2],
    [6, 7, 2, 1, 9, 5, 3, 4, 8],
    [1, 9, 8, 3, 4, 2, 5, 6, 7],
    [8, 5, 9, 7, 6, 1, 4, 2, 3],
    [4, 2, 6, 8, 5, 3, 7, 9, 1],
    [7, 1, 3, 9, 2, 4, 8, 5, 6],
    [9, 6, 1, 5, 3, 7, 2, 8, 4],
    [2, 8, 7, 4, 1, 9, 6, 3, 5],
    [3, 4, 5, 2, 8, 6, 1, 7, 9],
  ];
}

describe("validateMove", () => {
  it("accepts valid move in empty grid", () => {
    const grid = makeGrid(0);
    expect(validateMove(grid, 0, 0, 5)).toBe(true);
  });

  it("rejects move that conflicts with row", () => {
    const grid = makeGrid(0);
    grid[0]![1] = 5;
    expect(validateMove(grid, 0, 0, 5)).toBe(false);
  });

  it("rejects move that conflicts with column", () => {
    const grid = makeGrid(0);
    grid[1]![0] = 3;
    expect(validateMove(grid, 0, 0, 3)).toBe(false);
  });

  it("rejects move that conflicts with 3x3 box", () => {
    const grid = makeGrid(0);
    grid[1]![1] = 7;
    expect(validateMove(grid, 0, 0, 7)).toBe(false);
  });

  it("rejects value out of range (0)", () => {
    expect(validateMove(makeGrid(0), 0, 0, 0)).toBe(false);
  });

  it("rejects value out of range (10)", () => {
    expect(validateMove(makeGrid(0), 0, 0, 10)).toBe(false);
  });

  it("rejects out-of-bounds row/col", () => {
    expect(validateMove(makeGrid(0), -1, 0, 1)).toBe(false);
    expect(validateMove(makeGrid(0), 9, 0, 1)).toBe(false);
    expect(validateMove(makeGrid(0), 0, -1, 1)).toBe(false);
    expect(validateMove(makeGrid(0), 0, 9, 1)).toBe(false);
  });

  it("allows overwriting existing value with valid one", () => {
    const grid = makeGrid(0);
    grid[0]![0] = 3;
    // Replacing 3 at (0,0) with 5 — no 5 anywhere in row/col/box
    expect(validateMove(grid, 0, 0, 5)).toBe(true);
  });
});

describe("isSolved", () => {
  it("returns true for matching grids", () => {
    const solution = makeSolvedGrid();
    const grid = solution.map((r) => [...r]);
    expect(isSolved(grid, solution)).toBe(true);
  });

  it("returns false when one cell differs", () => {
    const solution = makeSolvedGrid();
    const grid = solution.map((r) => [...r]);
    grid[0]![0] = 9;
    expect(isSolved(grid, solution)).toBe(false);
  });

  it("returns false for empty grid", () => {
    const solution = makeSolvedGrid();
    expect(isSolved(makeGrid(0), solution)).toBe(false);
  });
});

describe("findConflicts", () => {
  it("returns empty array for valid grid", () => {
    expect(findConflicts(makeSolvedGrid())).toHaveLength(0);
  });

  it("returns empty array for empty grid", () => {
    expect(findConflicts(makeGrid(0))).toHaveLength(0);
  });

  it("finds row conflict", () => {
    const grid = makeGrid(0);
    grid[0]![0] = 5;
    grid[0]![1] = 5;
    const conflicts = findConflicts(grid);
    const conflictKeys = conflicts.map(([r, c]) => `${r},${c}`);
    expect(conflictKeys).toContain("0,0");
    expect(conflictKeys).toContain("0,1");
  });

  it("finds column conflict", () => {
    const grid = makeGrid(0);
    grid[0]![0] = 3;
    grid[1]![0] = 3;
    const conflicts = findConflicts(grid);
    const conflictKeys = conflicts.map(([r, c]) => `${r},${c}`);
    expect(conflictKeys).toContain("0,0");
    expect(conflictKeys).toContain("1,0");
  });
});
