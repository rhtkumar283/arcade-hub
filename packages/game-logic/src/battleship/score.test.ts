import { describe, it, expect } from "vitest";
import { calculateBattleshipScore } from "./score.js";

const TOTAL_SHIP_CELLS = 17; // Standard fleet: 5+4+3+3+2

describe("calculateBattleshipScore", () => {
  it("returns 0 for a loss", () => {
    expect(calculateBattleshipScore(false, 50, TOTAL_SHIP_CELLS)).toBe(0);
  });

  it("returns win base (500) + full efficiency bonus (300) for perfect shots", () => {
    const score = calculateBattleshipScore(true, TOTAL_SHIP_CELLS, TOTAL_SHIP_CELLS);
    expect(score).toBe(500 + 300);
  });

  it("efficiency bonus decreases with more shots than minimum", () => {
    const perfect = calculateBattleshipScore(true, TOTAL_SHIP_CELLS, TOTAL_SHIP_CELLS);
    const wasteful = calculateBattleshipScore(true, 50, TOTAL_SHIP_CELLS);
    expect(perfect).toBeGreaterThan(wasteful);
  });

  it("win base is always at least 500 when won", () => {
    const score = calculateBattleshipScore(true, 99, TOTAL_SHIP_CELLS);
    expect(score).toBeGreaterThanOrEqual(500);
  });

  it("handles shots equal to minimum (perfect efficiency)", () => {
    const score = calculateBattleshipScore(true, 17, 17);
    expect(score).toBe(800);
  });

  it("efficiency bonus never exceeds 300", () => {
    // Even if somehow shots < total cells (shouldn't happen but edge case)
    const score = calculateBattleshipScore(true, 1, TOTAL_SHIP_CELLS);
    expect(score).toBeLessThanOrEqual(800);
  });
});
