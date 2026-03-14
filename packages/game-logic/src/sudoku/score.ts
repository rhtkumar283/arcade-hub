import type { Difficulty } from "@arcade-hub/types";

const BASE_SCORE_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 300,
  medium: 600,
  hard: 1000,
};

const MAX_TIME_BONUS = 500;
const MAX_TIME_BONUS_SECS = 1800; // 30 minutes
const HINT_PENALTY = 50;

/**
 * Calculates Sudoku score.
 * Base: difficulty-based
 * Time bonus: up to 500 points, decays linearly over 30 minutes
 * Hint penalty: -50 per hint used
 */
export function calculateSudokuScore(
  difficulty: Difficulty,
  timeSecs: number,
  hintsUsed: number,
): number {
  const base = BASE_SCORE_BY_DIFFICULTY[difficulty];
  const timeBonus = Math.max(
    0,
    Math.round(MAX_TIME_BONUS * (1 - timeSecs / MAX_TIME_BONUS_SECS)),
  );
  const hintPenalty = hintsUsed * HINT_PENALTY;

  return Math.max(0, base + timeBonus - hintPenalty);
}
