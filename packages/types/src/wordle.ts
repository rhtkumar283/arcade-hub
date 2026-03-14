export type LetterState = "correct" | "present" | "absent" | "empty";
export type GamePhase = "playing" | "won" | "lost";

export interface WordleGuess {
  word: string;
  states: LetterState[];
}

export interface WordleGameState {
  guesses: WordleGuess[];
  currentGuess: string;
  gamePhase: GamePhase;
  answer: string; // only populated client-side after game over
  attempts: number;
  startedAt: number;
  completedAt: number | null;
}

export interface DailyWordlePuzzle {
  id: string;
  puzzle_date: string;
  // answer is intentionally omitted from client-facing type
}

export interface WordleSubmitResult {
  states: LetterState[];
  correct: boolean;
  gameOver: boolean;
  answer?: string; // only returned when game ends
  score?: number;
}
