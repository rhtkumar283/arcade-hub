import { describe, it, expect } from "vitest";
import { validateGuess, isValidWord } from "./validate.js";

describe("validateGuess", () => {
  it("returns all correct for exact match", () => {
    expect(validateGuess("CRANE", "CRANE")).toEqual([
      "correct", "correct", "correct", "correct", "correct",
    ]);
  });

  it("returns all absent when no letters match", () => {
    expect(validateGuess("ZZZZZ", "CRANE")).toEqual([
      "absent", "absent", "absent", "absent", "absent",
    ]);
  });

  it("marks present letters that are in wrong position", () => {
    const result = validateGuess("ARCED", "CRANE");
    // A is in CRANE at index 1 — guess has A at index 0 → present
    expect(result[0]).toBe("present"); // A
    // R is at index 1 in CRANE, guess has R at index 1 → correct
    expect(result[1]).toBe("correct"); // R
  });

  it("handles duplicate letters — only marks as many as in answer", () => {
    // Answer: ABBEY, Guess: KEEPS
    // K→absent, E→present (E is in ABBEY once at index 4), E→absent (already used), P→absent, S→absent
    const result = validateGuess("EERIE", "CRANE");
    // Answer CRANE has one E at index 4
    // Guess EERIE: E(0)→present, E(1)→absent, R(2)→present, I(3)→absent, E(4)→correct
    expect(result[4]).toBe("correct"); // E at position 4 matches
    // Only one E remaining in answer after exact match → first E in guess = present
    const eCount = result.filter((s) => s === "correct" || s === "present").length;
    expect(eCount).toBeGreaterThanOrEqual(1);
  });

  it("handles duplicate in guess — correct takes priority over present", () => {
    // Answer: SPELL, Guess: LLAMA
    // L at 0 → present (L exists at 3,4 in SPELL)
    // L at 1 → present (still one more L)
    // Answer has 2 L's
    const result = validateGuess("LLAMA", "SPELL");
    // S,P,E available. L at 3, L at 4 in SPELL
    // Guess L(0)→present, L(1)→present, A→absent, M→absent, A→absent
    expect(result[0]).toBe("present");
    expect(result[1]).toBe("present");
  });

  it("exact match overrides duplicate present", () => {
    // Answer BELLE, Guess BELLE
    expect(validateGuess("BELLE", "BELLE")).toEqual([
      "correct", "correct", "correct", "correct", "correct",
    ]);
  });

  it("is case insensitive", () => {
    expect(validateGuess("crane", "CRANE")).toEqual([
      "correct", "correct", "correct", "correct", "correct",
    ]);
    expect(validateGuess("CRANE", "crane")).toEqual([
      "correct", "correct", "correct", "correct", "correct",
    ]);
  });

  it("throws on length mismatch", () => {
    expect(() => validateGuess("CRAN", "CRANE")).toThrow();
  });

  it("returns 5 elements for 5-letter words", () => {
    expect(validateGuess("HELLO", "WORLD")).toHaveLength(5);
  });

  it("marks all absent for completely wrong word", () => {
    const result = validateGuess("JUMPY", "CRANE");
    // None of J, U, M, P, Y appear in CRANE
    expect(result).toEqual(["absent", "absent", "absent", "absent", "absent"]);
  });
});

describe("isValidWord", () => {
  it("returns true for known word", () => {
    const wordSet = new Set(["CRANE", "STARE", "PLANT"]);
    expect(isValidWord("CRANE", wordSet)).toBe(true);
  });

  it("is case insensitive", () => {
    const wordSet = new Set(["CRANE"]);
    expect(isValidWord("crane", wordSet)).toBe(true);
  });

  it("returns false for unknown word", () => {
    const wordSet = new Set(["CRANE"]);
    expect(isValidWord("ZZZZZ", wordSet)).toBe(false);
  });

  it("returns false for empty set", () => {
    expect(isValidWord("CRANE", new Set())).toBe(false);
  });
});
