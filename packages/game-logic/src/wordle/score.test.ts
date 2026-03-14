import { describe, it, expect } from "vitest";
import { calculateWordleScore } from "./score.js";

describe("calculateWordleScore", () => {
  it("returns 0 for invalid attempts (0)", () => {
    expect(calculateWordleScore(0, 0)).toBe(0);
  });

  it("returns 0 for invalid attempts (7)", () => {
    expect(calculateWordleScore(7, 0)).toBe(0);
  });

  it("returns max base + speed bonus for 1 attempt in 0 seconds", () => {
    const score = calculateWordleScore(1, 0);
    expect(score).toBe(600 + 200); // (7-1)*100 + 200
  });

  it("returns correct base for 6 attempts", () => {
    const score = calculateWordleScore(6, 0);
    expect(score).toBe(100 + 200); // (7-6)*100 + 200
  });

  it("returns 0 speed bonus when time exceeds decay threshold", () => {
    const score = calculateWordleScore(3, 300); // 5 minutes = full decay
    expect(score).toBe(400 + 0); // (7-3)*100 + 0
  });

  it("speed bonus decreases linearly with time", () => {
    const score150 = calculateWordleScore(1, 150); // half of 300s
    // base = 600, speedBonus = max(0, 200 * (1 - 150/300)) = 100
    expect(score150).toBe(700);
  });

  it("speed bonus never goes below 0", () => {
    const score = calculateWordleScore(1, 9999);
    expect(score).toBe(600); // base only
  });

  it("score for each attempt is strictly decreasing", () => {
    const scores = [1, 2, 3, 4, 5, 6].map((a) => calculateWordleScore(a, 60));
    for (let i = 0; i < scores.length - 1; i++) {
      expect(scores[i]!).toBeGreaterThan(scores[i + 1]!);
    }
  });
});
