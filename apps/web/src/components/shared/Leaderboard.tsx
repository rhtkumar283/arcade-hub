"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { UserAvatar } from "./UserAvatar";
import { Badge } from "@/components/ui/badge";
import { getOrdinal } from "@/lib/utils";
import type { LeaderboardResponse, GameType, LeaderboardPeriod } from "@arcade-hub/types";

const GAME_TYPES: { value: GameType; label: string }[] = [
  { value: "wordle", label: "Wordle" },
  { value: "sudoku", label: "Sudoku" },
  { value: "battleship", label: "Battleship" },
];

const PERIODS: { value: LeaderboardPeriod; label: string }[] = [
  { value: "daily", label: "Today" },
  { value: "weekly", label: "This Week" },
  { value: "all_time", label: "All Time" },
];

export function LeaderboardView() {
  const [gameType, setGameType] = useState<GameType>("wordle");
  const [period, setPeriod] = useState<LeaderboardPeriod>("daily");
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard/${gameType}?period=${period}`)
      .then((r) => r.json())
      .then((d: LeaderboardResponse) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [gameType, period]);

  return (
    <div className="space-y-6">
      {/* Game type tabs */}
      <div className="flex gap-2 border-b">
        {GAME_TYPES.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setGameType(value)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px ${
              gameType === value
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Period selector */}
      <div className="flex gap-2">
        {PERIODS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setPeriod(value)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              period === value
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:bg-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* User rank */}
      {data?.userRank && (
        <div className="text-sm text-muted-foreground">
          Your rank: <strong>{getOrdinal(data.userRank)}</strong>
        </div>
      )}

      {/* Entries */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : !data?.entries.length ? (
        <div className="text-center py-16 text-muted-foreground">
          No entries yet. Be the first!
        </div>
      ) : (
        <ol className="space-y-2">
          {data.entries.map((entry, i) => (
            <li
              key={entry.id}
              className={`flex items-center gap-4 p-3 rounded-lg border ${
                i < 3 ? "border-primary/30 bg-primary/5" : "border-border bg-card"
              }`}
            >
              <div className="w-8 text-center font-bold text-lg text-muted-foreground">
                {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
              </div>
              <UserAvatar
                username={entry.username ?? "?"}
                avatarUrl={entry.avatar_url}
                size="sm"
              />
              <div className="flex-1 min-w-0">
                <Link
                  href={`/profile/${entry.user_id}`}
                  className="font-medium hover:underline truncate block"
                >
                  {entry.display_name ?? entry.username}
                </Link>
                {entry.display_name && (
                  <div className="text-xs text-muted-foreground">@{entry.username}</div>
                )}
              </div>
              <Badge variant="secondary" className="font-mono">
                {entry.score.toLocaleString()}
              </Badge>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
