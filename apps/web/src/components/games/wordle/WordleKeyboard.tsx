"use client";

import { memo, useCallback } from "react";
import { cn } from "@/lib/utils";
import type { LetterState } from "@arcade-hub/types";

interface WordleKeyboardProps {
  letterMap: Record<string, LetterState>;
  onKey: (key: string) => void;
  disabled: boolean;
}

const ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["ENTER", "Z", "X", "C", "V", "B", "N", "M", "BACKSPACE"],
];

const STATE_CLASSES: Record<LetterState, string> = {
  correct: "bg-wordle-correct text-white border-wordle-correct",
  present: "bg-wordle-present text-white border-wordle-present",
  absent: "bg-wordle-absent text-white border-wordle-absent",
  empty: "bg-secondary text-secondary-foreground border-border",
};

export const WordleKeyboard = memo(function WordleKeyboard({
  letterMap,
  onKey,
  disabled,
}: WordleKeyboardProps) {
  const handleClick = useCallback(
    (key: string) => {
      if (!disabled) onKey(key);
    },
    [onKey, disabled],
  );

  return (
    <div className="flex flex-col gap-1.5 w-full max-w-[500px]" aria-label="On-screen keyboard">
      {ROWS.map((row, ri) => (
        <div key={ri} className="flex justify-center gap-1">
          {row.map((key) => {
            const state = letterMap[key];
            const isSpecial = key === "ENTER" || key === "BACKSPACE";
            return (
              <button
                key={key}
                onClick={() => handleClick(key)}
                disabled={disabled}
                className={cn(
                  "h-14 rounded border font-bold text-sm uppercase transition-colors select-none",
                  isSpecial ? "px-2 min-w-[64px] text-xs" : "w-[42px]",
                  state ? STATE_CLASSES[state] : STATE_CLASSES.empty,
                  "hover:opacity-90 active:scale-95 disabled:opacity-50",
                )}
                aria-label={key === "BACKSPACE" ? "Delete" : key}
              >
                {key === "BACKSPACE" ? "⌫" : key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
});
