"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";
import type { LetterState } from "@arcade-hub/types";

interface WordleTileProps {
  letter: string;
  state: LetterState;
  position: number; // 0-4, used for animation delay
  revealed: boolean;
}

const STATE_CLASSES: Record<LetterState, string> = {
  correct: "bg-wordle-correct border-wordle-correct text-white",
  present: "bg-wordle-present border-wordle-present text-white",
  absent: "bg-wordle-absent border-wordle-absent text-white",
  empty: "bg-background border-border text-foreground",
};

export const WordleTile = memo(function WordleTile({
  letter,
  state,
  position,
  revealed,
}: WordleTileProps) {
  const hasLetter = letter.length > 0;

  return (
    <div
      className={cn(
        "w-14 h-14 border-2 flex items-center justify-center text-2xl font-bold uppercase select-none transition-colors",
        revealed ? STATE_CLASSES[state] : hasLetter ? "border-muted-foreground" : "border-border",
        revealed && "tile-flip",
        hasLetter && !revealed && "scale-105",
      )}
      style={revealed ? { animationDelay: `${position * 0.1}s` } : undefined}
      aria-label={`${letter || "empty"} ${revealed ? state : ""}`}
    >
      {letter}
    </div>
  );
});
