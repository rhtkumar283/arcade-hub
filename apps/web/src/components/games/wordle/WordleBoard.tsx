"use client";

import { memo } from "react";
import { WordleRow } from "./WordleRow";
import type { WordleGuess } from "@arcade-hub/types";

interface WordleBoardProps {
  guesses: WordleGuess[];
  currentGuess: string;
  gamePhase: "playing" | "won" | "lost";
  invalidGuess: boolean;
}

export const WordleBoard = memo(function WordleBoard({
  guesses,
  currentGuess,
  gamePhase,
  invalidGuess,
}: WordleBoardProps) {
  const rows = Array.from({ length: 6 }, (_, i) => {
    const guess = guesses[i];
    const isActive = !guess && i === guesses.length && gamePhase === "playing";
    return { guess, isActive, index: i };
  });

  return (
    <div className="flex flex-col gap-1.5" aria-label="Wordle board" role="grid">
      {rows.map(({ guess, isActive, index }) => (
        <WordleRow
          key={index}
          guess={guess}
          currentInput={isActive ? currentGuess : undefined}
          isActive={isActive}
          isInvalid={isActive && invalidGuess}
        />
      ))}
    </div>
  );
});
