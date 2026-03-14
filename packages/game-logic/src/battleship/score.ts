/**
 * Calculates Battleship score.
 * Win base: 500
 * Efficiency bonus: up to 300 points based on shot accuracy
 * Loss: 0
 */
export function calculateBattleshipScore(
  won: boolean,
  shotsUsed: number,
  totalShipCells: number, // minimum possible shots (17 for standard fleet)
): number {
  if (!won) return 0;

  const winBase = 500;
  const maxEfficiencyBonus = 300;

  // Efficiency: ratio of minimum possible shots to actual shots used
  // Perfect efficiency = 1.0, decreases as more shots are wasted
  const perfectShots = totalShipCells; // minimum shots to win
  const efficiency = Math.min(1, perfectShots / Math.max(shotsUsed, perfectShots));
  const efficiencyBonus = Math.round(maxEfficiencyBonus * efficiency);

  return winBase + efficiencyBonus;
}
