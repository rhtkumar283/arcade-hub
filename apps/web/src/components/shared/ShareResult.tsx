"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import type { WordleGuess } from "@arcade-hub/types";

interface ShareResultProps {
  gameType: "wordle" | "sudoku";
  date: string;
  success: boolean;
  attempts?: number;
  guesses?: WordleGuess[];
  timeSecs?: number;
  score?: number;
}

function generateWordleShareText(
  date: string,
  success: boolean,
  attempts: number,
  guesses: WordleGuess[],
): string {
  const header = `Arcade Hub Wordle ${date} ${success ? attempts : "X"}/6`;
  const grid = guesses
    .map((guess) =>
      guess.states
        .map((state) => {
          if (state === "correct") return "🟩";
          if (state === "present") return "🟨";
          return "⬛";
        })
        .join(""),
    )
    .join("\n");
  return `${header}\n\n${grid}\n\narcade-hub.vercel.app`;
}

export function ShareResult({
  gameType,
  date,
  success,
  attempts = 0,
  guesses = [],
  timeSecs,
  score,
}: ShareResultProps) {
  const [copied, setCopied] = useState(false);

  function getShareText(): string {
    if (gameType === "wordle") {
      return generateWordleShareText(date, success, attempts, guesses);
    }

    const mins = timeSecs ? Math.floor(timeSecs / 60) : null;
    return `Arcade Hub Sudoku ${date}\n${success ? `Solved in ${mins}m` : "Not completed"}\nScore: ${score ?? 0}\n\narcade-hub.vercel.app`;
  }

  async function handleShare() {
    const text = getShareText();

    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // Fall through to clipboard
      }
    }

    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast({ description: "Copied to clipboard!" });
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => { void handleShare(); }}
    >
      {copied ? "Copied!" : "Share"}
    </Button>
  );
}
