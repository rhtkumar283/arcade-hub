import { Redis } from "@upstash/redis";

export const redis = new Redis({
  url: process.env["UPSTASH_REDIS_REST_URL"] ?? "",
  token: process.env["UPSTASH_REDIS_REST_TOKEN"] ?? "",
});

export const CACHE_KEYS = {
  dailyPuzzle: (gameType: string, date: string) => `daily:${gameType}:${date}`,
  leaderboard: (gameType: string, period: string, periodKey: string) =>
    `leaderboard:${gameType}:${period}:${periodKey}`,
  leaderboardZset: (gameType: string) => `lb:zset:${gameType}:all_time`,
} as const;

export function getTodayKey(): string {
  return new Date().toISOString().split("T")[0]!;
}

export function getWeekKey(date = new Date()): string {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay()); // Start of week (Sunday)
  const year = d.getFullYear();
  const weekNum = Math.ceil(
    ((d.getTime() - new Date(year, 0, 1).getTime()) / 86400000 + 1) / 7,
  );
  return `${year}-W${String(weekNum).padStart(2, "0")}`;
}

/** Returns seconds until midnight UTC (for puzzle cache TTL) */
export function secondsUntilMidnightUTC(): number {
  const now = new Date();
  const midnight = new Date();
  midnight.setUTCHours(24, 0, 0, 0);
  return Math.floor((midnight.getTime() - now.getTime()) / 1000);
}
