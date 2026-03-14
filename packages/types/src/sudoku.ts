export type Difficulty = "easy" | "medium" | "hard";

/** 9x9 grid — 0 means empty */
export type SudokuGrid = number[][];

export interface SudokuPuzzle {
  puzzle: SudokuGrid;
  /** Never sent to client during active play */
  solution?: SudokuGrid;
  difficulty: Difficulty;
}

export interface SudokuCellState {
  value: number; // 0 = empty
  isGiven: boolean;
  pencilMarks: number[];
  isError: boolean;
  isHighlighted: boolean;
}

export interface SudokuGameState {
  cells: SudokuCellState[][];
  difficulty: Difficulty;
  hintsUsed: number;
  startedAt: number;
  completedAt: number | null;
  isComplete: boolean;
  selectedCell: [number, number] | null;
}

export interface DailySudokuPuzzle {
  id: string;
  puzzle_date: string;
  puzzle: SudokuGrid;
  difficulty: Difficulty;
}

export interface SudokuSubmitResult {
  valid: boolean;
  solved: boolean;
  score?: number;
}
