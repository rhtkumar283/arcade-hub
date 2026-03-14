import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { redis, CACHE_KEYS, getTodayKey, secondsUntilMidnightUTC } from "@/lib/redis";
import { puzzleRateLimit } from "@/lib/ratelimit";

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
  const { success } = await puzzleRateLimit.limit(ip);
  if (!success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const today = getTodayKey();
  const cacheKey = CACHE_KEYS.dailyPuzzle("wordle", today);

  // Check cache
  const cached = await redis.get<string>(cacheKey);
  if (cached) {
    return NextResponse.json(JSON.parse(cached));
  }

  // Fetch from DB (answer excluded by query)
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("daily_puzzles")
    .select("id, puzzle_date")
    .eq("game_type", "wordle")
    .eq("puzzle_date", today)
    .eq("is_active", true)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "No puzzle available for today" }, { status: 404 });
  }

  const response = { id: data.id, puzzle_date: data.puzzle_date };

  // Cache until midnight UTC
  const ttl = secondsUntilMidnightUTC();
  await redis.set(cacheKey, JSON.stringify(response), { ex: ttl });

  return NextResponse.json(response);
}
