import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { authRateLimit } from "@/lib/ratelimit";

const schema = z.object({
  guestSessionId: z.string().min(1),
  localWordleScore: z.number().int().min(0).optional(),
});

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "anonymous";
  const { success } = await authRateLimit.limit(ip);
  if (!success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await request.json() as unknown;
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { guestSessionId } = parsed.data;
  const serviceClient = createServiceClient();

  // Migrate any game_participants entries from guest to user
  await serviceClient
    .from("game_participants")
    .update({ user_id: user.id, guest_session: null })
    .eq("guest_session", guestSessionId)
    .is("user_id", null);

  return NextResponse.json({ success: true });
}
