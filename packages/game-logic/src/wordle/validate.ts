import type { LetterState } from "@arcade-hub/types";

/**
 * Validates a Wordle guess against the answer using the standard Wordle algorithm.
 * Handles duplicate letters correctly:
 * - First pass marks exact matches as 'correct'
 * - Second pass marks remaining letters as 'present' if they appear in the answer
 *   but only as many times as they appear in the remaining (unmatched) answer letters
 */
export function validateGuess(guess: string, answer: string): LetterState[] {
  if (guess.length !== answer.length) {
    throw new Error(`Guess length ${guess.length} does not match answer length ${answer.length}`);
  }

  const length = answer.length;
  const result: LetterState[] = new Array(length).fill("absent");
  const answerLetterCounts = new Map<string, number>();
  const guessLetters = guess.toUpperCase().split("");
  const answerLetters = answer.toUpperCase().split("");

  // First pass: mark correct positions
  for (let i = 0; i < length; i++) {
    if (guessLetters[i] === answerLetters[i]) {
      result[i] = "correct";
    } else {
      // Count remaining (unmatched) answer letters for second pass
      const letter = answerLetters[i]!;
      answerLetterCounts.set(letter, (answerLetterCounts.get(letter) ?? 0) + 1);
    }
  }

  // Second pass: mark present letters (not already correct)
  for (let i = 0; i < length; i++) {
    if (result[i] === "correct") continue;
    const letter = guessLetters[i]!;
    const remaining = answerLetterCounts.get(letter) ?? 0;
    if (remaining > 0) {
      result[i] = "present";
      answerLetterCounts.set(letter, remaining - 1);
    }
  }

  return result;
}

/**
 * Validates that a word is a known valid word.
 */
export function isValidWord(word: string, wordList: Set<string>): boolean {
  return wordList.has(word.toUpperCase());
}
