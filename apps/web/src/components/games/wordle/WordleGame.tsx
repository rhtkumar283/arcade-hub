"use client";

import { useWordleStore } from "@/stores/wordleStore";
import { useWordle } from "@/hooks/useWordle";
import { WordleBoard } from "./WordleBoard";
import { WordleKeyboard } from "./WordleKeyboard";
import { ShareResult } from "@/components/shared/ShareResult";

export function WordleGame() {
  const { puzzle, loading, submitting, invalidWord, handleKey } = useWordle();
  const { guesses, currentGuess, gamePhase, letterMap, answer, score, puzzleDate } =
    useWordleStore();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 gap-8 py-8">
        <div className="animate-pulse text-muted-foreground">Loading today&apos;s puzzle...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center flex-1 gap-6 py-6 px-4">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold">Wordle</h1>
        {puzzle && (
          <p className="text-sm text-muted-foreground mt-1">
            {new Date(puzzle.puzzle_date).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
        )}
      </div>

      {/* Game over banner */}
      {gamePhase !== "playing" && (
        <div
          className={`rounded-md px-4 py-2 text-sm font-medium flex items-center gap-3 ${
            gamePhase === "won"
              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          {gamePhase === "won" ? (
            <>
              <span>Solved! Score: {score ?? 0}</span>
              <ShareResult
                gameType="wordle"
                date={puzzleDate ?? ""}
                success
                attempts={guesses.length}
                guesses={guesses}
                score={score ?? 0}
              />
            </>
          ) : (
            <>
              <span>The word was: {answer}</span>
              <ShareResult
                gameType="wordle"
                date={puzzleDate ?? ""}
                success={false}
                attempts={guesses.length}
                guesses={guesses}
              />
            </>
          )}
        </div>
      )}

      {/* Board */}
      <WordleBoard
        guesses={guesses}
        currentGuess={currentGuess}
        gamePhase={gamePhase}
        invalidGuess={invalidWord}
      />

      {/* Keyboard */}
      <WordleKeyboard
        letterMap={letterMap}
        onKey={handleKey}
        disabled={gamePhase !== "playing" || submitting}
      />
    </div>
  );
}
