"use client";

import { memo } from "react";
import { Pencil, Lightbulb, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SudokuControlsProps {
  onNumberClick: (n: number) => void;
  onDelete: () => void;
  onHint: () => void;
  onTogglePencil: () => void;
  isPencilMode: boolean;
  hintsUsed: number;
  disabled: boolean;
}

const MAX_HINTS = 3;

export const SudokuControls = memo(function SudokuControls({
  onNumberClick,
  onDelete,
  onHint,
  onTogglePencil,
  isPencilMode,
  hintsUsed,
  disabled,
}: SudokuControlsProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      {/* Action buttons */}
      <div className="flex gap-2">
        <Button
          variant={isPencilMode ? "default" : "outline"}
          size="sm"
          onClick={onTogglePencil}
          disabled={disabled}
          className="gap-1.5"
        >
          <Pencil className="h-4 w-4" />
          Pencil
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onDelete}
          disabled={disabled}
          aria-label="Delete"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onHint}
          disabled={disabled || hintsUsed >= MAX_HINTS}
          className="gap-1.5"
        >
          <Lightbulb className="h-4 w-4" />
          Hint ({MAX_HINTS - hintsUsed} left)
        </Button>
      </div>

      {/* Number pad */}
      <div className="grid grid-cols-9 gap-1">
        {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            onClick={() => onNumberClick(n)}
            disabled={disabled}
            className={cn(
              "w-10 h-12 rounded border font-semibold text-lg transition-colors",
              "bg-secondary text-secondary-foreground border-border",
              "hover:bg-accent active:scale-95 disabled:opacity-50",
            )}
            aria-label={`Number ${n}`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
});
