import { describe, it, expect } from "vitest";
import { validateShipPlacement, isFleetComplete } from "./validate.js";
import type { Ship } from "@arcade-hub/types";

function makeShip(name: string, size: number, row: number, col: number, horizontal = true): Ship {
  const positions: Array<[number, number]> = Array.from({ length: size }, (_, i) =>
    horizontal ? [row, col + i] : [row + i, col],
  );
  return {
    definition: { name, size },
    positions,
    orientation: horizontal ? "horizontal" : "vertical",
    hits: [],
    isSunk: false,
  };
}

describe("validateShipPlacement", () => {
  it("accepts valid horizontal ship in bounds", () => {
    const ships = [makeShip("Carrier", 5, 0, 0, true)];
    expect(validateShipPlacement(ships)).toBe(true);
  });

  it("accepts valid vertical ship in bounds", () => {
    const ships = [makeShip("Carrier", 5, 0, 0, false)];
    expect(validateShipPlacement(ships)).toBe(true);
  });

  it("rejects ship out of bounds horizontally", () => {
    const ships = [makeShip("Carrier", 5, 0, 7, true)]; // 7+4=11 > 9
    expect(validateShipPlacement(ships)).toBe(false);
  });

  it("rejects ship out of bounds vertically", () => {
    const ships = [makeShip("Carrier", 5, 7, 0, false)];
    expect(validateShipPlacement(ships)).toBe(false);
  });

  it("rejects overlapping ships", () => {
    const ships = [
      makeShip("Carrier", 5, 0, 0, true),
      makeShip("Battleship", 4, 0, 3, true), // overlaps at (0,3) and (0,4)
    ];
    expect(validateShipPlacement(ships)).toBe(false);
  });

  it("rejects adjacent ships when allowAdjacent=false", () => {
    const ships = [
      makeShip("Destroyer", 2, 0, 0, true), // occupies (0,0) and (0,1)
      makeShip("Destroyer", 2, 1, 0, true), // adjacent at row 1
    ];
    expect(validateShipPlacement(ships, 10, false)).toBe(false);
  });

  it("accepts adjacent ships when allowAdjacent=true", () => {
    const ships = [
      makeShip("Destroyer", 2, 0, 0, true),
      makeShip("Destroyer", 2, 1, 0, true),
    ];
    expect(validateShipPlacement(ships, 10, true)).toBe(true);
  });

  it("accepts multiple non-adjacent ships", () => {
    const ships = [
      makeShip("Carrier", 5, 0, 0, true),   // row 0, cols 0-4
      makeShip("Battleship", 4, 3, 0, true), // row 3, cols 0-3 (not adjacent to row 0)
      makeShip("Destroyer", 2, 6, 6, true),  // row 6, cols 6-7
    ];
    expect(validateShipPlacement(ships)).toBe(true);
  });

  it("accepts single ship anywhere on board", () => {
    expect(validateShipPlacement([makeShip("Destroyer", 2, 9, 8, true)])).toBe(true);
    expect(validateShipPlacement([makeShip("Destroyer", 2, 0, 0, false)])).toBe(true);
  });

  it("accepts empty fleet", () => {
    expect(validateShipPlacement([])).toBe(true);
  });
});

describe("isFleetComplete", () => {
  it("returns true when all ships have correct positions", () => {
    const ships = [makeShip("Carrier", 5, 0, 0)];
    expect(isFleetComplete(ships)).toBe(true);
  });

  it("returns false when a ship has wrong number of positions", () => {
    const ship: Ship = {
      definition: { name: "Carrier", size: 5 },
      positions: [[0, 0], [0, 1]], // only 2, needs 5
      orientation: "horizontal",
      hits: [],
      isSunk: false,
    };
    expect(isFleetComplete([ship])).toBe(false);
  });

  it("returns true for empty fleet", () => {
    expect(isFleetComplete([])).toBe(true);
  });
});
