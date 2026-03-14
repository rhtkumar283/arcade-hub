import type { Ship, ShotResult } from "@arcade-hub/types";

/**
 * Processes a shot against the opponent's fleet.
 * Mutates ship state (hits array, isSunk).
 */
export function processShot(
  row: number,
  col: number,
  opponentShips: Ship[],
): ShotResult {
  for (const ship of opponentShips) {
    for (const [shipRow, shipCol] of ship.positions) {
      if (shipRow === row && shipCol === col) {
        // Check if already hit
        const alreadyHit = ship.hits.some(([hr, hc]) => hr === row && hc === col);
        if (alreadyHit) {
          return { hit: false, sunk: false, gameOver: false, position: [row, col] };
        }

        ship.hits.push([row, col]);
        const sunk = ship.hits.length === ship.positions.length;
        if (sunk) {
          ship.isSunk = true;
        }

        return {
          hit: true,
          sunk,
          shipName: sunk ? ship.definition.name : undefined,
          gameOver: isGameOver(opponentShips),
          position: [row, col],
        };
      }
    }
  }

  return { hit: false, sunk: false, gameOver: false, position: [row, col] };
}

/**
 * Returns true if all ships are sunk.
 */
export function isGameOver(ships: Ship[]): boolean {
  return ships.length > 0 && ships.every((ship) => ship.isSunk);
}
