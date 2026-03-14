import type { ShipDefinition } from "@arcade-hub/types";

export const STANDARD_FLEET: ShipDefinition[] = [
  { name: "Carrier", size: 5 },
  { name: "Battleship", size: 4 },
  { name: "Cruiser", size: 3 },
  { name: "Submarine", size: 3 },
  { name: "Destroyer", size: 2 },
];

export const TOTAL_SHIP_CELLS = STANDARD_FLEET.reduce((sum, ship) => sum + ship.size, 0); // 17

export const GRID_SIZE = 10;
