import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { validateGuess } from "@arcade-hub/game-logic/wordle";
import { calculateWordleScore } from "@arcade-hub/game-logic/wordle";
import { puzzleRateLimit } from "@/lib/ratelimit";
import { redis, getTodayKey, getWeekKey } from "@/lib/redis";

const schema = z.object({
  puzzleId: z.string().uuid(),
  guess: z.string().length(5).regex(/^[A-Za-z]+$/),
  attemptNumber: z.number().int().min(1).max(6),
  timeSecs: z.number().int().min(0),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
  const { success } = await puzzleRateLimit.limit(`${ip}:wordle:complete`);
  if (!success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const body = await request.json() as unknown;
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { puzzleId, guess, attemptNumber, timeSecs } = parsed.data;
  const normalizedGuess = guess.toUpperCase();

  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch puzzle WITH answer (server-side only)
  const serviceClient = createServiceClient();
  const { data: puzzle, error: puzzleError } = await serviceClient
    .from("daily_puzzles")
    .select("id, puzzle_data, puzzle_date")
    .eq("id", puzzleId)
    .eq("game_type", "wordle")
    .eq("is_active", true)
    .single();

  if (puzzleError || !puzzle) {
    return NextResponse.json({ error: "Puzzle not found" }, { status: 404 });
  }

  const answer = (puzzle.puzzle_data as { answer: string }).answer.toUpperCase();

  // Validate the guess is a known word
  const { data: wordData } = await serviceClient
    .from("word_lists")
    .select("word")
    .eq("word", normalizedGuess)
    .eq("game_type", "wordle")
    .eq("is_active", true)
    .maybeSingle();

  if (!wordData) {
    return NextResponse.json({ error: "invalid_word" }, { status: 400 });
  }

  // Validate the guess
  const states = validateGuess(normalizedGuess, answer);
  const correct = normalizedGuess === answer;
  const gameOver = correct || attemptNumber >= 6;

  let score: number | undefined;

  if (gameOver && user) {
    // Check for existing attempt
    const { data: existingAttempt } = await supabase
      .from("daily_puzzle_attempts")
      .select("id")
      .eq("user_id", user.id)
      .eq("puzzle_id", puzzleId)
      .maybeSingle();

    if (existingAttempt) {
      return NextResponse.json({ error: "Already completed" }, { status: 409 });
    }

    score = correct ? calculateWordleScore(attemptNumber, timeSecs) : 0;

    // Save attempt
    await serviceClient.from("daily_puzzle_attempts").insert({
      user_id: user.id,
      puzzle_id: puzzleId,
      game_type: "wordle",
      completed: correct,
      guesses: attemptNumber,
      time_taken_secs: timeSecs,
      score,
    });

    // Update leaderboard if solved
    if (correct) {
      const today = getTodayKey();
      const weekKey = getWeekKey();
      await Promise.all([
        serviceClient.rpc("upsert_leaderboard_entry", {
          p_user_id: user.id,
          p_game_type: "wordle",
          p_period: "daily",
          p_period_key: today,
          p_score: score,
        }),
        serviceClient.rpc("upsert_leaderboard_entry", {
          p_user_id: user.id,
          p_game_type: "wordle",
          p_period: "weekly",
          p_period_key: weekKey,
          p_score: score,
        }),
        serviceClient.rpc("upsert_leaderboard_entry", {
          p_user_id: user.id,
          p_game_type: "wordle",
          p_period: "all_time",
          p_period_key: "all",
          p_score: score,
        }),
        // Invalidate leaderboard cache
        redis.del(`leaderboard:wordle:daily:${today}`),
        redis.del(`leaderboard:wordle:weekly:${weekKey}`),
        redis.del(`leaderboard:wordle:all_time:all`),
      ]);
    }
  }

  return NextResponse.json({
    states,
    correct,
    gameOver,
    answer: gameOver ? answer : undefined,
    score,
  });
}
