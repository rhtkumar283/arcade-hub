import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { getAdminRole, logAdminAction } from "@/lib/admin";
import { generatePuzzle } from "@arcade-hub/game-logic/sudoku";

const createSchema = z.object({
  game_type: z.enum(["wordle", "sudoku"]),
  puzzle_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  difficulty: z.enum(["easy", "medium", "hard"]).nullable().optional(),
  puzzle_data: z.record(z.unknown()),
});

export async function GET(request: NextRequest) {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = await getAdminRole(user.id);
  if (!role) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const serviceClient = createServiceClient();
  const { data } = await serviceClient
    .from("daily_puzzles")
    .select("id, game_type, puzzle_date, difficulty, is_active, created_at")
    .order("puzzle_date", { ascending: false })
    .limit(200);

  return NextResponse.json(data ?? []);
}

export async function POST(request: NextRequest) {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = await getAdminRole(user.id);
  if (!role || role === "analyst" || role === "moderator") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json() as unknown;
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const { game_type, puzzle_date, difficulty, puzzle_data } = parsed.data;

  // For Sudoku, auto-generate the puzzle if not provided
  let finalPuzzleData = puzzle_data;
  if (game_type === "sudoku" && difficulty) {
    const { puzzle, solution } = generatePuzzle(difficulty);
    finalPuzzleData = { puzzle, solution };
  }

  // Validate wordle answer
  if (game_type === "wordle") {
    const answer = String(puzzle_data["answer"] ?? "");
    if (!/^[A-Za-z]{5}$/.test(answer)) {
      return NextResponse.json({ error: "Wordle answer must be exactly 5 letters" }, { status: 400 });
    }
  }

  const serviceClient = createServiceClient();
  const { data, error } = await serviceClient
    .from("daily_puzzles")
    .insert({
      game_type,
      puzzle_date,
      difficulty: difficulty ?? null,
      puzzle_data: finalPuzzleData,
      created_by: user.id,
      is_active: true,
    })
    .select("id, game_type, puzzle_date, difficulty, is_active, created_at")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ error: "Puzzle already exists for this date" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create puzzle" }, { status: 500 });
  }

  await logAdminAction({
    adminId: user.id,
    action: "create_puzzle",
    targetType: "puzzle",
    targetId: data.id,
    metadata: { game_type, puzzle_date },
    ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json(data, { status: 201 });
}
