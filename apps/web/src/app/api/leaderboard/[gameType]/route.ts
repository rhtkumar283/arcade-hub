import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { redis, CACHE_KEYS, getTodayKey, getWeekKey } from "@/lib/redis";
import { leaderboardRateLimit } from "@/lib/ratelimit";
import type { LeaderboardPeriod, GameType } from "@arcade-hub/types";

const VALID_GAME_TYPES: GameType[] = ["wordle", "sudoku", "battleship"];
const VALID_PERIODS: LeaderboardPeriod[] = ["daily", "weekly", "all_time"];
const CACHE_TTL = 60; // 60 seconds

export async function GET(
  request: NextRequest,
  { params }: { params: { gameType: string } },
) {
  const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
  const { success } = await leaderboardRateLimit.limit(ip);
  if (!success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const gameType = params.gameType as GameType;
  if (!VALID_GAME_TYPES.includes(gameType)) {
    return NextResponse.json({ error: "Invalid game type" }, { status: 400 });
  }

  const { searchParams } = new URL(request.url);
  const period = (searchParams.get("period") ?? "daily") as LeaderboardPeriod;
  if (!VALID_PERIODS.includes(period)) {
    return NextResponse.json({ error: "Invalid period" }, { status: 400 });
  }

  const today = getTodayKey();
  const weekKey = getWeekKey();
  const periodKey =
    period === "daily" ? today : period === "weekly" ? weekKey : "all";

  const cacheKey = CACHE_KEYS.leaderboard(gameType, period, periodKey);
  const cached = await redis.get<string>(cacheKey);
  if (cached) {
    return NextResponse.json(JSON.parse(cached));
  }

  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  const serviceClient = createServiceClient();
  const { data: entries, error } = await serviceClient
    .from("leaderboard_entries")
    .select(`
      id, user_id, score, rank,
      user_profiles!inner(username, display_name, avatar_url)
    `)
    .eq("game_type", gameType)
    .eq("period", period)
    .eq("period_key", periodKey)
    .order("score", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }

  let userRank: number | null = null;
  if (user) {
    const { data: myEntry } = await serviceClient
      .from("leaderboard_entries")
      .select("rank, score")
      .eq("user_id", user.id)
      .eq("game_type", gameType)
      .eq("period", period)
      .eq("period_key", periodKey)
      .maybeSingle();
    userRank = myEntry?.rank ?? null;
  }

  const response = {
    entries: (entries ?? []).map((e, i) => ({
      id: e.id,
      user_id: e.user_id,
      score: e.score,
      rank: i + 1,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      username: (e.user_profiles as any)?.username,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      display_name: (e.user_profiles as any)?.display_name,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      avatar_url: (e.user_profiles as any)?.avatar_url,
    })),
    userRank,
    total: entries?.length ?? 0,
    period,
    periodKey,
  };

  await redis.set(cacheKey, JSON.stringify(response), { ex: CACHE_TTL });

  return NextResponse.json(response);
}
