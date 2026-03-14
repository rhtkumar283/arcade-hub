"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/utils";

interface Puzzle {
  id: string;
  game_type: string;
  puzzle_date: string;
  difficulty: string | null;
  is_active: boolean;
  created_at: string;
}

interface PuzzleManagerProps {
  puzzles: Puzzle[];
}

export function PuzzleManager({ puzzles: initialPuzzles }: PuzzleManagerProps) {
  const [puzzles, setPuzzles] = useState(initialPuzzles);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    game_type: "wordle",
    puzzle_date: new Date().toISOString().split("T")[0]!,
    difficulty: "medium",
    answer: "",
  });
  const [submitting, setSubmitting] = useState(false);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const puzzleData =
        form.game_type === "wordle"
          ? { answer: form.answer.toUpperCase() }
          : { answer: form.answer };

      const res = await fetch("/api/admin/puzzles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game_type: form.game_type,
          puzzle_date: form.puzzle_date,
          difficulty: form.game_type === "sudoku" ? form.difficulty : null,
          puzzle_data: puzzleData,
        }),
      });

      if (!res.ok) {
        const { error } = await res.json() as { error: string };
        throw new Error(error);
      }

      const newPuzzle = await res.json() as Puzzle;
      setPuzzles((prev) => [newPuzzle, ...prev]);
      setShowForm(false);
      toast({ description: "Puzzle created" });
    } catch (error) {
      toast({
        variant: "destructive",
        description: error instanceof Error ? error.message : "Failed to create puzzle",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this puzzle?")) return;
    try {
      const res = await fetch(`/api/admin/puzzles/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setPuzzles((prev) => prev.filter((p) => p.id !== id));
      toast({ description: "Puzzle deleted" });
    } catch {
      toast({ variant: "destructive", description: "Failed to delete puzzle" });
    }
  }

  return (
    <div className="space-y-4">
      <Button onClick={() => setShowForm(!showForm)}>
        {showForm ? "Cancel" : "+ Add Puzzle"}
      </Button>

      {showForm && (
        <form onSubmit={(e) => { void handleCreate(e); }} className="border rounded-md p-4 space-y-3 max-w-md">
          <h3 className="font-semibold">New Puzzle</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium block mb-1">Game</label>
              <select
                value={form.game_type}
                onChange={(e) => setForm((f) => ({ ...f, game_type: e.target.value }))}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="wordle">Wordle</option>
                <option value="sudoku">Sudoku</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Date</label>
              <Input
                type="date"
                value={form.puzzle_date}
                onChange={(e) => setForm((f) => ({ ...f, puzzle_date: e.target.value }))}
                required
              />
            </div>
          </div>

          {form.game_type === "wordle" && (
            <div>
              <label className="text-sm font-medium block mb-1">Answer (5 letters)</label>
              <Input
                value={form.answer}
                onChange={(e) => setForm((f) => ({ ...f, answer: e.target.value.toUpperCase() }))}
                maxLength={5}
                placeholder="CRANE"
                pattern="[A-Za-z]{5}"
                required
              />
            </div>
          )}

          {form.game_type === "sudoku" && (
            <div>
              <label className="text-sm font-medium block mb-1">Difficulty</label>
              <select
                value={form.difficulty}
                onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
              <p className="text-xs text-muted-foreground mt-1">
                Puzzle will be auto-generated server-side
              </p>
            </div>
          )}

          <Button type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Create Puzzle"}
          </Button>
        </form>
      )}

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">Date</th>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">Game</th>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">Difficulty</th>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">Status</th>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {puzzles.map((puzzle) => (
              <tr key={puzzle.id} className="border-t hover:bg-muted/20">
                <td className="py-2.5 px-4 font-mono text-xs">{puzzle.puzzle_date}</td>
                <td className="py-2.5 px-4 capitalize">{puzzle.game_type}</td>
                <td className="py-2.5 px-4 capitalize">{puzzle.difficulty ?? "—"}</td>
                <td className="py-2.5 px-4">
                  <Badge variant={puzzle.is_active ? "success" : "secondary"}>
                    {puzzle.is_active ? "Active" : "Inactive"}
                  </Badge>
                </td>
                <td className="py-2.5 px-4">
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => void handleDelete(puzzle.id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
