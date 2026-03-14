"use client";

import { useCallback, useEffect, useState } from "react";
import { useWordleStore } from "@/stores/wordleStore";
import { toast } from "@/hooks/use-toast";
import type { DailyWordlePuzzle } from "@arcade-hub/types";

interface UseWordleReturn {
  puzzle: DailyWordlePuzzle | null;
  loading: boolean;
  submitting: boolean;
  invalidWord: boolean;
  handleKey: (key: string) => void;
}

export function useWordle(): UseWordleReturn {
  const store = useWordleStore();
  const [puzzle, setPuzzle] = useState<DailyWordlePuzzle | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [invalidWord, setInvalidWord] = useState(false);

  useEffect(() => {
    async function loadPuzzle() {
      try {
        const res = await fetch("/api/daily/wordle");
        if (!res.ok) throw new Error("Failed to load puzzle");
        const data = await res.json() as DailyWordlePuzzle;
        setPuzzle(data);
        store.setPuzzle(data.id, data.puzzle_date);
      } catch {
        toast({ variant: "destructive", description: "Failed to load today's puzzle" });
      } finally {
        setLoading(false);
      }
    }
    void loadPuzzle();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitGuess = useCallback(async () => {
    const { currentGuess, guesses, puzzleId, startedAt } = store;
    if (currentGuess.length !== 5 || !puzzleId || submitting) return;

    setSubmitting(true);
    try {
      const timeSecs = startedAt ? Math.floor((Date.now() - startedAt) / 1000) : 0;
      const res = await fetch("/api/daily/wordle/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          puzzleId,
          guess: currentGuess,
          attemptNumber: guesses.length + 1,
          timeSecs,
        }),
      });

      if (res.status === 400) {
        const { error } = await res.json() as { error: string };
        if (error === "invalid_word") {
          setInvalidWord(true);
          setTimeout(() => setInvalidWord(false), 600);
          return;
        }
        toast({ variant: "destructive", description: error });
        return;
      }

      if (!res.ok) throw new Error("Submit failed");

      const { states, correct, gameOver, answer, score } = await res.json() as {
        states: import("@arcade-hub/types").LetterState[];
        correct: boolean;
        gameOver: boolean;
        answer?: string;
        score?: number;
      };

      store.submitGuess(states, correct, answer, score);

      if (correct) {
        toast({ title: "Brilliant!", description: `Score: ${score ?? 0}` });
      } else if (gameOver) {
        toast({ variant: "destructive", title: `The word was ${answer ?? ""}`, description: "Better luck tomorrow!" });
      }
    } catch {
      toast({ variant: "destructive", description: "Failed to submit guess" });
    } finally {
      setSubmitting(false);
    }
  }, [store, submitting]);

  const handleKey = useCallback(
    (key: string) => {
      if (store.gamePhase !== "playing") return;

      if (key === "ENTER") {
        if (store.currentGuess.length < 5) {
          toast({ description: "Not enough letters" });
          return;
        }
        void submitGuess();
      } else if (key === "BACKSPACE" || key === "DELETE") {
        store.removeLetter();
      } else if (/^[A-Z]$/.test(key)) {
        store.addLetter(key);
      }
    },
    [store, submitGuess],
  );

  // Physical keyboard support
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      handleKey(e.key.toUpperCase());
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleKey]);

  return { puzzle, loading, submitting, invalidWord, handleKey };
}
