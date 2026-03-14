"use client";

import { useState, useCallback } from "react";
import type { Ship, Orientation } from "@arcade-hub/types";
import { STANDARD_FLEET, validateShipPlacement } from "@arcade-hub/game-logic/battleship";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ShipPlacementProps {
  onConfirm: (ships: Ship[]) => void;
}

const GRID_SIZE = 10;

function buildShip(
  definitionName: string,
  definitionSize: number,
  row: number,
  col: number,
  orientation: Orientation,
): Ship | null {
  const positions: Array<[number, number]> = [];
  for (let i = 0; i < definitionSize; i++) {
    const r = orientation === "horizontal" ? row : row + i;
    const c = orientation === "horizontal" ? col + i : col;
    if (r >= GRID_SIZE || c >= GRID_SIZE) return null;
    positions.push([r, c]);
  }
  return {
    definition: { name: definitionName, size: definitionSize },
    positions,
    orientation,
    hits: [],
    isSunk: false,
  };
}

function randomPlacement(): Ship[] {
  const ships: Ship[] = [];
  for (const def of STANDARD_FLEET) {
    let placed = false;
    let attempts = 0;
    while (!placed && attempts < 100) {
      attempts++;
      const orientation: Orientation = Math.random() > 0.5 ? "horizontal" : "vertical";
      const row = Math.floor(Math.random() * GRID_SIZE);
      const col = Math.floor(Math.random() * GRID_SIZE);
      const ship = buildShip(def.name, def.size, row, col, orientation);
      if (ship && validateShipPlacement([...ships, ship], GRID_SIZE, false)) {
        ships.push(ship);
        placed = true;
      }
    }
    if (!placed) return randomPlacement(); // Retry entire placement
  }
  return ships;
}

export function ShipPlacement({ onConfirm }: ShipPlacementProps) {
  const [ships, setShips] = useState<Ship[]>([]);
  const [selectedShipIndex, setSelectedShipIndex] = useState<number>(0);
  const [orientation, setOrientation] = useState<Orientation>("horizontal");

  const occupiedCells = new Set(ships.flatMap((s) => s.positions.map(([r, c]) => `${r},${c}`)));

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      const def = STANDARD_FLEET[selectedShipIndex];
      if (!def) return;

      // Check if we already placed this ship
      if (ships.length > selectedShipIndex) {
        // Remove existing ship at this index and replace
        const newShips = ships.filter((_, i) => i !== selectedShipIndex);
        setShips(newShips);
      }

      const ship = buildShip(def.name, def.size, row, col, orientation);
      if (!ship) return;

      const newShips = [...ships.filter((_, i) => i !== selectedShipIndex), ship];
      if (!validateShipPlacement(newShips, GRID_SIZE, false)) return;

      // Sort by STANDARD_FLEET order
      newShips.sort((a, b) => {
        const ai = STANDARD_FLEET.findIndex((f) => f.name === a.definition.name);
        const bi = STANDARD_FLEET.findIndex((f) => f.name === b.definition.name);
        return ai - bi;
      });

      setShips(newShips);
      if (selectedShipIndex < STANDARD_FLEET.length - 1) {
        setSelectedShipIndex(selectedShipIndex + 1);
      }
    },
    [ships, selectedShipIndex, orientation],
  );

  function handleRandom() {
    const placed = randomPlacement();
    setShips(placed);
    setSelectedShipIndex(STANDARD_FLEET.length - 1);
  }

  function handleConfirm() {
    if (ships.length === STANDARD_FLEET.length) {
      onConfirm(ships);
    }
  }

  const currentDef = STANDARD_FLEET[selectedShipIndex];

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-center">
        <h2 className="text-xl font-bold">Place Your Ships</h2>
        {currentDef && ships.length < STANDARD_FLEET.length && (
          <p className="text-sm text-muted-foreground mt-1">
            Placing: <strong>{currentDef.name}</strong> (size {currentDef.size})
          </p>
        )}
      </div>

      {/* Grid */}
      <div
        className="border-2 border-foreground/20 rounded overflow-hidden"
        style={{ width: "min(90vw, 400px)", height: "min(90vw, 400px)" }}
      >
        <div className="grid grid-cols-10 w-full h-full">
          {Array.from({ length: 100 }, (_, idx) => {
            const row = Math.floor(idx / 10);
            const col = idx % 10;
            const key = `${row},${col}`;
            const hasShip = occupiedCells.has(key);
            return (
              <button
                key={idx}
                onClick={() => handleCellClick(row, col)}
                className={cn(
                  "border border-blue-200 dark:border-blue-900 transition-colors",
                  hasShip
                    ? "bg-slate-400 dark:bg-slate-600"
                    : "bg-blue-100 dark:bg-blue-950 hover:bg-blue-200",
                )}
                aria-label={`Cell ${row + 1},${col + 1}`}
              />
            );
          })}
        </div>
      </div>

      {/* Ship list */}
      <div className="flex flex-wrap gap-2 justify-center">
        {STANDARD_FLEET.map((def, i) => {
          const placed = ships.some((s) => s.definition.name === def.name);
          return (
            <button
              key={def.name}
              onClick={() => setSelectedShipIndex(i)}
              className={cn(
                "px-3 py-1.5 rounded text-sm border font-medium transition-colors",
                selectedShipIndex === i
                  ? "bg-primary text-primary-foreground border-primary"
                  : placed
                    ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-300"
                    : "bg-background border-border text-muted-foreground",
              )}
            >
              {def.name} ({def.size})
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={() => setOrientation(orientation === "horizontal" ? "vertical" : "horizontal")}
        >
          Rotate ({orientation})
        </Button>
        <Button variant="outline" onClick={handleRandom}>
          Random
        </Button>
        <Button
          onClick={handleConfirm}
          disabled={ships.length < STANDARD_FLEET.length}
        >
          Confirm Placement
        </Button>
      </div>
    </div>
  );
}
