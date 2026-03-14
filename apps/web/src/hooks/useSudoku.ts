"use client";

import { useEffect, useRef, useCallback } from "react";
import { useSudokuStore } from "@/stores/sudokuStore";
import { isSolved } from "@arcade-hub/game-logic/sudoku";
import { toast } from "@/hooks/use-toast";
import type { DailySudokuPuzzle, SudokuGrid, Difficulty } from "@arcade-hub/types";

interface UseSudokuReturn {
  puzzle: DailySudokuPuzzle | null;
  loading: boolean;
  handleCellClick: (row: number, col: number) => void;
  handleNumberInput: (value: number) => void;
  handleDelete: () => void;
  handleHint: () => void;
}

export function useSudoku(difficulty: Difficulty = "medium"): UseSudokuReturn {
  const store = useSudokuStore();
  const puzzleRef = useRef<DailySudokuPuzzle | null>(null);
  const solutionRef = useRef<SudokuGrid | null>(null);
  const loadingRef = useRef(true);
  const [loading, setLoading] = [loadingRef.current, (v: boolean) => { loadingRef.current = v; }];

  useEffect(() => {
    async function loadPuzzle() {
      try {
        const res = await fetch(`/api/daily/sudoku?difficulty=${difficulty}`);
        if (!res.ok) throw new Error("Failed to load");
        const data = await res.json() as DailySudokuPuzzle;
        puzzleRef.current = data;
        store.setPuzzle(data.id, data.puzzle_date, data.puzzle, data.difficulty);
      } catch {
        toast({ variant: "destructive", description: "Failed to load today's Sudoku" });
      } finally {
        setLoading(false);
      }
    }
    void loadPuzzle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty]);

  // Timer tick
  useEffect(() => {
    if (store.isComplete || !store.startedAt) return;
    const interval = setInterval(() => store.tick(), 1000);
    return () => clearInterval(interval);
  }, [store.isComplete, store.startedAt, store.tick]);

  const checkCompletion = useCallback(async () => {
    if (!solutionRef.current || store.isComplete) return;

    const grid = store.cells.map((row) => row.map((cell) => cell.value));
    if (!isSolved(grid, solutionRef.current)) return;

    try {
      const res = await fetch("/api/daily/sudoku/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          puzzleId: store.puzzleId,
          timeSecs: store.elapsedSecs,
          hintsUsed: store.hintsUsed,
          difficulty: store.difficulty,
        }),
      });
      const { score } = await res.json() as { score: number };
      store.setComplete(score);
      toast({ title: "Puzzle solved!", description: `Score: ${score}` });
    } catch {
      store.setComplete(0);
    }
  }, [store]);

  const handleCellClick = useCallback((row: number, col: number) => {
    store.selectCell(row, col);
  }, [store]);

  const handleNumberInput = useCallback((value: number) => {
    if (store.isPencilMode) {
      store.togglePencilMark(value);
    } else {
      store.setValue(value);
    }
    void checkCompletion();
  }, [store, checkCompletion]);

  const handleDelete = useCallback(() => {
    store.setValue(0);
  }, [store]);

  const handleHint = useCallback(() => {
    if (!solutionRef.current) return;
    const used = store.useHint(solutionRef.current);
    if (!used) {
      toast({ description: "Select an empty cell to get a hint" });
    } else {
      void checkCompletion();
    }
  }, [store, checkCompletion]);

  // Keyboard support
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey) return;
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= 9) {
        handleNumberInput(num);
      } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
        handleDelete();
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const [row, col] = store.selectedCell ?? [4, 4];
        const deltas: Record<string, [number, number]> = {
          ArrowUp: [-1, 0],
          ArrowDown: [1, 0],
          ArrowLeft: [0, -1],
          ArrowRight: [0, 1],
        };
        const [dr, dc] = deltas[e.key] ?? [0, 0];
        const newRow = Math.max(0, Math.min(8, row + dr));
        const newCol = Math.max(0, Math.min(8, col + dc));
        store.selectCell(newRow, newCol);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNumberInput, handleDelete, store]);

  return {
    puzzle: puzzleRef.current,
    loading: loadingRef.current,
    handleCellClick,
    handleNumberInput,
    handleDelete,
    handleHint,
  };
}
