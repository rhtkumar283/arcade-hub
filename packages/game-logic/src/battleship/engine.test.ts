import { describe, it, expect } from "vitest";
import { processShot, isGameOver } from "./engine.js";
import type { Ship } from "@arcade-hub/types";

function makeShip(name: string, positions: Array<[number, number]>): Ship {
  return {
    definition: { name, size: positions.length },
    positions,
    orientation: "horizontal",
    hits: [],
    isSunk: false,
  };
}

describe("processShot", () => {
  it("returns miss for empty sea", () => {
    const ships = [makeShip("Carrier", [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]])];
    const result = processShot(5, 5, ships);
    expect(result.hit).toBe(false);
    expect(result.sunk).toBe(false);
    expect(result.gameOver).toBe(false);
  });

  it("returns hit for ship position", () => {
    const ships = [makeShip("Carrier", [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]])];
    const result = processShot(0, 0, ships);
    expect(result.hit).toBe(true);
    expect(result.sunk).toBe(false);
    expect(result.position).toEqual([0, 0]);
  });

  it("returns sunk when all positions hit", () => {
    const ships = [makeShip("Destroyer", [[0, 0], [0, 1]])];
    processShot(0, 0, ships); // first hit
    const result = processShot(0, 1, ships); // sinks it
    expect(result.hit).toBe(true);
    expect(result.sunk).toBe(true);
    expect(result.shipName).toBe("Destroyer");
    expect(ships[0]!.isSunk).toBe(true);
  });

  it("returns gameOver when all ships sunk", () => {
    const ships = [makeShip("Destroyer", [[0, 0], [0, 1]])];
    processShot(0, 0, ships);
    const result = processShot(0, 1, ships);
    expect(result.gameOver).toBe(true);
  });

  it("does not count already-hit position as new hit", () => {
    const ships = [makeShip("Destroyer", [[0, 0], [0, 1]])];
    processShot(0, 0, ships);
    const repeat = processShot(0, 0, ships);
    expect(repeat.hit).toBe(false);
  });

  it("mutates ship.hits array", () => {
    const ships = [makeShip("Carrier", [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]])];
    processShot(0, 2, ships);
    expect(ships[0]!.hits).toContainEqual([0, 2]);
  });

  it("game not over with multiple ships if only one sunk", () => {
    const ships = [
      makeShip("Destroyer", [[0, 0], [0, 1]]),
      makeShip("Carrier", [[5, 0], [5, 1], [5, 2], [5, 3], [5, 4]]),
    ];
    processShot(0, 0, ships);
    const result = processShot(0, 1, ships);
    expect(result.sunk).toBe(true);
    expect(result.gameOver).toBe(false); // Carrier still alive
  });
});

describe("isGameOver", () => {
  it("returns false for fleet with no hits", () => {
    const ships = [makeShip("Destroyer", [[0, 0], [0, 1]])];
    expect(isGameOver(ships)).toBe(false);
  });

  it("returns true when all ships sunk", () => {
    const ships = [makeShip("Destroyer", [[0, 0], [0, 1]])];
    ships[0]!.hits = [[0, 0], [0, 1]];
    ships[0]!.isSunk = true;
    expect(isGameOver(ships)).toBe(true);
  });

  it("returns false for empty fleet", () => {
    expect(isGameOver([])).toBe(false);
  });

  it("returns false if any ship not sunk", () => {
    const ships = [
      makeShip("Destroyer", [[0, 0], [0, 1]]),
      makeShip("Carrier", [[5, 0], [5, 1], [5, 2], [5, 3], [5, 4]]),
    ];
    ships[0]!.hits = [[0, 0], [0, 1]];
    ships[0]!.isSunk = true;
    expect(isGameOver(ships)).toBe(false);
  });
});
