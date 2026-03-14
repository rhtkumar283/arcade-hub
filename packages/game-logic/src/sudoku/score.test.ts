import { describe, it, expect } from "vitest";
import { calculateSudokuScore } from "./score.js";

describe("calculateSudokuScore", () => {
  it("returns base score + max time bonus for fast completion with no hints", () => {
    const score = calculateSudokuScore("easy", 0, 0);
    expect(score).toBe(300 + 500);
  });

  it("medium base is higher than easy", () => {
    const easy = calculateSudokuScore("easy", 0, 0);
    const medium = calculateSudokuScore("medium", 0, 0);
    expect(medium).toBeGreaterThan(easy);
  });

  it("hard base is highest", () => {
    const medium = calculateSudokuScore("medium", 0, 0);
    const hard = calculateSudokuScore("hard", 0, 0);
    expect(hard).toBeGreaterThan(medium);
  });

  it("hint penalty reduces score by 50 per hint", () => {
    const noHints = calculateSudokuScore("easy", 0, 0);
    const oneHint = calculateSudokuScore("easy", 0, 1);
    const twoHints = calculateSudokuScore("easy", 0, 2);
    expect(noHints - oneHint).toBe(50);
    expect(noHints - twoHints).toBe(100);
  });

  it("time beyond max gives no time bonus", () => {
    const score = calculateSudokuScore("hard", 1800, 0); // 30 minutes
    expect(score).toBe(1000); // base only
  });

  it("score never goes below 0", () => {
    const score = calculateSudokuScore("easy", 99999, 100);
    expect(score).toBeGreaterThanOrEqual(0);
  });

  it("faster time yields higher score", () => {
    const fast = calculateSudokuScore("medium", 60, 0);
    const slow = calculateSudokuScore("medium", 600, 0);
    expect(fast).toBeGreaterThan(slow);
  });
});
