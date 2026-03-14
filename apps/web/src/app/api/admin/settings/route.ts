import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { getAdminRole, logAdminAction } from "@/lib/admin";

const schema = z.object({
  maintenance_mode: z.boolean(),
  games_enabled: z.object({
    wordle: z.boolean(),
    sudoku: z.boolean(),
    battleship: z.boolean(),
  }),
  max_game_duration: z.number().int().min(60).max(86400),
  guest_play: z.boolean(),
});

export async function PUT(request: NextRequest) {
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

  const { maintenance_mode, games_enabled, max_game_duration, guest_play } = parsed.data;
  const serviceClient = createServiceClient();

  await Promise.all([
    serviceClient.from("system_settings").update({ value: maintenance_mode, updated_by: user.id, updated_at: new Date().toISOString() }).eq("key", "maintenance_mode"),
    serviceClient.from("system_settings").update({ value: games_enabled, updated_by: user.id, updated_at: new Date().toISOString() }).eq("key", "games_enabled"),
    serviceClient.from("system_settings").update({ value: max_game_duration, updated_by: user.id, updated_at: new Date().toISOString() }).eq("key", "max_game_duration"),
    serviceClient.from("system_settings").update({ value: guest_play, updated_by: user.id, updated_at: new Date().toISOString() }).eq("key", "guest_play"),
  ]);

  await logAdminAction({
    adminId: user.id,
    action: "update_settings",
    targetType: "setting",
    metadata: { maintenance_mode, games_enabled, max_game_duration, guest_play },
    ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ success: true });
}
