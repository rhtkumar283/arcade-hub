import type { Ship } from "@arcade-hub/types";

/**
 * Validates ship placement on the grid.
 * Rules:
 * - Ships must be within bounds
 * - Ships must not overlap
 * - Ships must not be adjacent (optional, controlled by allowAdjacent)
 */
export function validateShipPlacement(
  ships: Ship[],
  gridSize = 10,
  allowAdjacent = false,
): boolean {
  const occupiedCells = new Set<string>();
  const adjacentCells = new Set<string>();

  for (const ship of ships) {
    for (const [row, col] of ship.positions) {
      // Check bounds
      if (row < 0 || row >= gridSize || col < 0 || col >= gridSize) {
        return false;
      }

      const key = `${row},${col}`;

      // Check overlap
      if (occupiedCells.has(key)) return false;

      // Check adjacency (if not allowed)
      if (!allowAdjacent && adjacentCells.has(key)) return false;

      occupiedCells.add(key);

      // Mark adjacent cells
      if (!allowAdjacent) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            adjacentCells.add(`${row + dr},${col + dc}`);
          }
        }
      }
    }
  }

  return true;
}

/**
 * Checks if all ships in a fleet are placed (have the correct number of positions).
 */
export function isFleetComplete(ships: Ship[]): boolean {
  return ships.every((ship) => ship.positions.length === ship.definition.size);
}
