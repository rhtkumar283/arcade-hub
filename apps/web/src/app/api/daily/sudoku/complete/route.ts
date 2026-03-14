import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { isSolved } from "@arcade-hub/game-logic/sudoku";
import { calculateSudokuScore } from "@arcade-hub/game-logic/sudoku";
import { puzzleRateLimit } from "@/lib/ratelimit";
import { redis, getTodayKey, getWeekKey } from "@/lib/redis";
import type { Difficulty } from "@arcade-hub/types";

const schema = z.object({
  puzzleId: z.string().uuid(),
  timeSecs: z.number().int().min(0),
  hintsUsed: z.number().int().min(0),
  difficulty: z.enum(["easy", "medium", "hard"]),
  grid: z.array(z.array(z.number().int().min(0).max(9))).length(9),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
  const { success } = await puzzleRateLimit.limit(`${ip}:sudoku:complete`);
  if (!success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = await request.json() as unknown;
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { puzzleId, timeSecs, hintsUsed, difficulty, grid } = parsed.data;

  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch puzzle with solution (server-only, service role)
  const serviceClient = createServiceClient();
  const { data: puzzle, error: puzzleError } = await serviceClient
    .from("daily_puzzles")
    .select("id, puzzle_data")
    .eq("id", puzzleId)
    .eq("game_type", "sudoku")
    .eq("is_active", true)
    .single();

  if (puzzleError || !puzzle) {
    return NextResponse.json({ error: "Puzzle not found" }, { status: 404 });
  }

  const { solution } = puzzle.puzzle_data as { puzzle: number[][]; solution: number[][] };

  // Server-authoritative validation
  if (!isSolved(grid, solution)) {
    return NextResponse.json({ error: "Puzzle not correctly solved" }, { status: 400 });
  }

  const score = calculateSudokuScore(difficulty as Difficulty, timeSecs, hintsUsed);

  if (user) {
    const { data: existing } = await supabase
      .from("daily_puzzle_attempts")
      .select("id")
      .eq("user_id", user.id)
      .eq("puzzle_id", puzzleId)
      .maybeSingle();

    if (!existing) {
      await serviceClient.from("daily_puzzle_attempts").insert({
        user_id: user.id,
        puzzle_id: puzzleId,
        game_type: "sudoku",
        completed: true,
        guesses: 0,
        time_taken_secs: timeSecs,
        score,
      });

      const today = getTodayKey();
      const weekKey = getWeekKey();
      await Promise.all([
        serviceClient.rpc("upsert_leaderboard_entry", {
          p_user_id: user.id,
          p_game_type: "sudoku",
          p_period: "daily",
          p_period_key: today,
          p_score: score,
        }),
        serviceClient.rpc("upsert_leaderboard_entry", {
          p_user_id: user.id,
          p_game_type: "sudoku",
          p_period: "weekly",
          p_period_key: weekKey,
          p_score: score,
        }),
        serviceClient.rpc("upsert_leaderboard_entry", {
          p_user_id: user.id,
          p_game_type: "sudoku",
          p_period: "all_time",
          p_period_key: "all",
          p_score: score,
        }),
        redis.del(`leaderboard:sudoku:daily:${today}`),
        redis.del(`leaderboard:sudoku:weekly:${weekKey}`),
        redis.del(`leaderboard:sudoku:all_time:all`),
      ]);
    }
  }

  return NextResponse.json({ score, solved: true });
}
