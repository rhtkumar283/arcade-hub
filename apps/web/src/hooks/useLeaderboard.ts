"use client";

import { useState, useEffect, useCallback } from "react";
import type { LeaderboardResponse, GameType, LeaderboardPeriod } from "@arcade-hub/types";

interface UseLeaderboardOptions {
  gameType: GameType;
  period: LeaderboardPeriod;
  pollIntervalMs?: number;
}

interface UseLeaderboardReturn {
  data: LeaderboardResponse | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useLeaderboard({
  gameType,
  period,
  pollIntervalMs = 30_000,
}: UseLeaderboardOptions): UseLeaderboardReturn {
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch(`/api/leaderboard/${gameType}?period=${period}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as LeaderboardResponse;
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load leaderboard");
    } finally {
      setLoading(false);
    }
  }, [gameType, period]);

  useEffect(() => {
    setLoading(true);
    void fetch_();

    const interval = setInterval(() => { void fetch_(); }, pollIntervalMs);
    return () => clearInterval(interval);
  }, [fetch_, pollIntervalMs]);

  return { data, loading, error, refresh: () => { void fetch_(); } };
}
