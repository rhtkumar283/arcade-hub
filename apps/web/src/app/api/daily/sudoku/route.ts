import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { redis, CACHE_KEYS, getTodayKey, secondsUntilMidnightUTC } from "@/lib/redis";
import { puzzleRateLimit } from "@/lib/ratelimit";
import type { Difficulty } from "@arcade-hub/types";

const VALID_DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
  const { success } = await puzzleRateLimit.limit(ip);
  if (!success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const difficulty = (searchParams.get("difficulty") ?? "medium") as Difficulty;

  if (!VALID_DIFFICULTIES.includes(difficulty)) {
    return NextResponse.json({ error: "Invalid difficulty" }, { status: 400 });
  }

  const today = getTodayKey();
  const cacheKey = CACHE_KEYS.dailyPuzzle(`sudoku_${difficulty}`, today);

  const cached = await redis.get<string>(cacheKey);
  if (cached) {
    return NextResponse.json(JSON.parse(cached));
  }

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("daily_puzzles")
    .select("id, puzzle_date, difficulty, puzzle_data")
    .eq("game_type", "sudoku")
    .eq("puzzle_date", today)
    .eq("difficulty", difficulty)
    .eq("is_active", true)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "No puzzle available for today" }, { status: 404 });
  }

  const puzzleData = data.puzzle_data as { puzzle: number[][], solution: number[][] };

  // NEVER return the solution to the client
  const response = {
    id: data.id,
    puzzle_date: data.puzzle_date,
    puzzle: puzzleData.puzzle,
    difficulty: data.difficulty,
  };

  const ttl = secondsUntilMidnightUTC();
  await redis.set(cacheKey, JSON.stringify(response), { ex: ttl });

  return NextResponse.json(response);
}
