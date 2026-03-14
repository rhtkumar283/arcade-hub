import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { getAdminRole, logAdminAction } from "@/lib/admin";
import { redis } from "@/lib/redis";

const schema = z.object({
  gameType: z.enum(["wordle", "sudoku", "battleship"]),
  period: z.enum(["daily", "weekly"]),
});

export async function POST(request: NextRequest) {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = await getAdminRole(user.id);
  if (!role || role === "analyst" || role === "moderator") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json() as unknown;
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const { gameType, period } = parsed.data;
  const serviceClient = createServiceClient();

  // Delete from DB
  await serviceClient
    .from("leaderboard_entries")
    .delete()
    .eq("game_type", gameType)
    .eq("period", period);

  // Invalidate Redis cache (pattern-based delete using scan)
  const pattern = `leaderboard:${gameType}:${period}:*`;
  let cursor = 0;
  do {
    const [nextCursor, keys] = await redis.scan(cursor, { match: pattern, count: 100 });
    cursor = nextCursor;
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } while (cursor !== 0);

  await logAdminAction({
    adminId: user.id,
    action: "reset_leaderboard",
    targetType: "leaderboard",
    metadata: { gameType, period },
    ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ success: true });
}
