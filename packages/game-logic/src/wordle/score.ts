/**
 * Calculates Wordle score.
 * Base score: (7 - attempts) * 100
 * Speed bonus: up to 200 points, decays linearly over 5 minutes
 * 1 attempt = 600pts, 6 attempts = 100pts, fail = 0pts
 */
export function calculateWordleScore(attempts: number, timeSecs: number): number {
  if (attempts < 1 || attempts > 6) return 0;

  const baseScore = (7 - attempts) * 100;
  const maxSpeedBonus = 200;
  const speedBonusDecaySeconds = 300; // 5 minutes

  const speedBonus = Math.max(
    0,
    Math.round(maxSpeedBonus * (1 - timeSecs / speedBonusDecaySeconds)),
  );

  return baseScore + speedBonus;
}
