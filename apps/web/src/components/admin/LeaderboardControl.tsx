"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";

interface Entry {
  id: string;
  user_id: string;
  game_type: string;
  period: string;
  period_key: string;
  score: number;
  rank: number | null;
}

interface LeaderboardControlProps {
  entries: Entry[];
}

export function LeaderboardControl({ entries: initialEntries }: LeaderboardControlProps) {
  const [entries, setEntries] = useState(initialEntries);
  const [resetting, setResetting] = useState<string | null>(null);

  async function handleReset(gameType: string, period: string) {
    if (!confirm(`Reset ${period} ${gameType} leaderboard? This cannot be undone.`)) return;
    setResetting(`${gameType}:${period}`);
    try {
      const res = await fetch("/api/admin/leaderboard/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameType, period }),
      });
      if (!res.ok) throw new Error("Failed to reset");
      setEntries((prev) =>
        prev.filter((e) => !(e.game_type === gameType && e.period === period)),
      );
      toast({ description: `${gameType} ${period} leaderboard reset` });
    } catch {
      toast({ variant: "destructive", description: "Failed to reset leaderboard" });
    } finally {
      setResetting(null);
    }
  }

  async function handleRemoveEntry(entryId: string, userId: string) {
    if (!confirm("Remove this entry?")) return;
    try {
      const res = await fetch(`/api/admin/leaderboard/${userId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to remove");
      setEntries((prev) => prev.filter((e) => e.id !== entryId));
      toast({ description: "Entry removed" });
    } catch {
      toast({ variant: "destructive", description: "Failed to remove entry" });
    }
  }

  const GAMES = ["wordle", "sudoku", "battleship"] as const;
  const PERIODS = ["daily", "weekly"] as const;

  return (
    <div className="space-y-6">
      {/* Reset controls */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {GAMES.flatMap((game) =>
          PERIODS.map((period) => (
            <Button
              key={`${game}:${period}`}
              variant="destructive"
              size="sm"
              disabled={resetting === `${game}:${period}`}
              onClick={() => void handleReset(game, period)}
            >
              Reset {game} {period}
            </Button>
          )),
        )}
      </div>

      {/* Entry list */}
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">User</th>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">Game</th>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">Period</th>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">Score</th>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id} className="border-t hover:bg-muted/20">
                <td className="py-2.5 px-4 font-mono text-xs text-muted-foreground">
                  {entry.user_id.slice(0, 8)}…
                </td>
                <td className="py-2.5 px-4 capitalize">{entry.game_type}</td>
                <td className="py-2.5 px-4">
                  <Badge variant="secondary">{entry.period}</Badge>
                </td>
                <td className="py-2.5 px-4 font-mono">{entry.score.toLocaleString()}</td>
                <td className="py-2.5 px-4">
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => void handleRemoveEntry(entry.id, entry.user_id)}
                  >
                    Remove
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
