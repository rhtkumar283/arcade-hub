import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { getAdminRole } from "@/lib/admin";
import { adminRateLimit } from "@/lib/ratelimit";

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
  const { success } = await adminRateLimit.limit(ip);
  if (!success) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = await getAdminRole(user.id);
  if (!role) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const serviceClient = createServiceClient();
  const today = new Date().toISOString().split("T")[0]!;
  const todayStart = `${today}T00:00:00.000Z`;

  const [
    { count: activeUsers },
    { count: gamesPlayed },
    { count: dailyCompletions },
    { count: newSignups },
  ] = await Promise.all([
    serviceClient.from("daily_puzzle_attempts").select("*", { count: "exact", head: true }).gte("created_at", todayStart),
    serviceClient.from("games").select("*", { count: "exact", head: true }).gte("created_at", todayStart),
    serviceClient.from("daily_puzzle_attempts").select("*", { count: "exact", head: true }).eq("completed", true).gte("created_at", todayStart),
    serviceClient.from("user_profiles").select("*", { count: "exact", head: true }).gte("created_at", todayStart),
  ]);

  return NextResponse.json({
    activeUsersToday: activeUsers ?? 0,
    gamesPlayedToday: gamesPlayed ?? 0,
    dailyCompletionsToday: dailyCompletions ?? 0,
    newSignupsToday: newSignups ?? 0,
  });
}
