/**
 * Loads a word list from a newline-separated string.
 * Returns a Set of uppercase words.
 */
export function loadWordList(rawWordList: string): Set<string> {
  return new Set(
    rawWordList
      .split("\n")
      .map((w) => w.trim().toUpperCase())
      .filter((w) => w.length > 0),
  );
}

/**
 * Filters a word list to only include 5-letter words.
 */
export function filterFiveLetterWords(wordList: Set<string>): Set<string> {
  return new Set([...wordList].filter((w) => w.length === 5));
}
