"use client";

import { memo } from "react";
import { WordleTile } from "./WordleTile";
import { cn } from "@/lib/utils";
import type { WordleGuess, LetterState } from "@arcade-hub/types";

interface WordleRowProps {
  guess?: WordleGuess;
  currentInput?: string;
  isActive: boolean;
  isInvalid: boolean;
}

const EMPTY_STATES: LetterState[] = ["empty", "empty", "empty", "empty", "empty"];

export const WordleRow = memo(function WordleRow({
  guess,
  currentInput = "",
  isActive,
  isInvalid,
}: WordleRowProps) {
  const letters = guess
    ? guess.word.split("")
    : isActive
      ? currentInput.padEnd(5, "").split("")
      : ["", "", "", "", ""];

  const states = guess ? guess.states : EMPTY_STATES;
  const revealed = !!guess;

  return (
    <div className={cn("flex gap-1.5", isInvalid && "row-shake")} aria-label="Wordle row">
      {letters.map((letter, i) => (
        <WordleTile
          key={i}
          letter={letter}
          state={states[i] ?? "empty"}
          position={i}
          revealed={revealed}
        />
      ))}
    </div>
  );
});
