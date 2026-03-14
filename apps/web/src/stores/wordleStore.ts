import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { WordleGuess, GamePhase, LetterState } from "@arcade-hub/types";

interface WordleState {
  puzzleId: string | null;
  puzzleDate: string | null;
  guesses: WordleGuess[];
  currentGuess: string;
  gamePhase: GamePhase;
  answer: string | null; // only set after game ends
  score: number | null;
  startedAt: number | null;
  completedAt: number | null;
  letterMap: Record<string, LetterState>; // keyboard colors

  // Actions
  setPuzzle: (puzzleId: string, date: string) => void;
  addLetter: (letter: string) => void;
  removeLetter: () => void;
  submitGuess: (states: LetterState[], correct: boolean, answer?: string, score?: number) => void;
  reset: () => void;
}

const initialState = {
  puzzleId: null,
  puzzleDate: null,
  guesses: [] as WordleGuess[],
  currentGuess: "",
  gamePhase: "playing" as GamePhase,
  answer: null,
  score: null,
  startedAt: null,
  completedAt: null,
  letterMap: {} as Record<string, LetterState>,
};

export const useWordleStore = create<WordleState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setPuzzle(puzzleId, date) {
        const state = get();
        // Reset if it's a new puzzle date
        if (state.puzzleDate !== date) {
          set({ ...initialState, puzzleId, puzzleDate: date, startedAt: Date.now() });
        } else if (!state.startedAt) {
          set({ puzzleId, startedAt: Date.now() });
        }
      },

      addLetter(letter) {
        const { currentGuess, gamePhase } = get();
        if (gamePhase !== "playing" || currentGuess.length >= 5) return;
        set({ currentGuess: currentGuess + letter.toUpperCase() });
      },

      removeLetter() {
        const { currentGuess, gamePhase } = get();
        if (gamePhase !== "playing" || currentGuess.length === 0) return;
        set({ currentGuess: currentGuess.slice(0, -1) });
      },

      submitGuess(states, correct, answer, score) {
        const { currentGuess, guesses, letterMap } = get();

        const newGuess: WordleGuess = { word: currentGuess, states };

        // Update letter map (prefer 'correct' > 'present' > 'absent')
        const newLetterMap = { ...letterMap };
        const priority: Record<LetterState, number> = { correct: 3, present: 2, absent: 1, empty: 0 };
        currentGuess.split("").forEach((letter, i) => {
          const current = newLetterMap[letter];
          const incoming = states[i]!;
          if (!current || (priority[incoming] ?? 0) > (priority[current] ?? 0)) {
            newLetterMap[letter] = incoming;
          }
        });

        const newGuesses = [...guesses, newGuess];
        const won = correct;
        const lost = !correct && newGuesses.length >= 6;

        set({
          guesses: newGuesses,
          currentGuess: "",
          letterMap: newLetterMap,
          gamePhase: won ? "won" : lost ? "lost" : "playing",
          answer: answer ?? null,
          score: score ?? null,
          completedAt: won || lost ? Date.now() : null,
        });
      },

      reset() {
        set(initialState);
      },
    }),
    {
      name: "wordle-state",
      // Only persist if we have a puzzle loaded
      partialize: (state) => ({
        puzzleId: state.puzzleId,
        puzzleDate: state.puzzleDate,
        guesses: state.guesses,
        gamePhase: state.gamePhase,
        answer: state.answer,
        score: state.score,
        startedAt: state.startedAt,
        completedAt: state.completedAt,
        letterMap: state.letterMap,
      }),
    },
  ),
);
