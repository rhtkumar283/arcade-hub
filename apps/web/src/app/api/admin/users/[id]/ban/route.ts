import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { getAdminRole, logAdminAction } from "@/lib/admin";

const schema = z.object({ reason: z.string().min(1) });

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = await getAdminRole(user.id);
  if (!role || role === "analyst") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await request.json() as unknown;
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const { reason } = parsed.data;
  const serviceClient = createServiceClient();

  await serviceClient
    .from("user_profiles")
    .update({ is_banned: true, ban_reason: reason, banned_at: new Date().toISOString(), banned_by: user.id })
    .eq("id", params.id);

  await logAdminAction({
    adminId: user.id,
    action: "ban_user",
    targetType: "user",
    targetId: params.id,
    metadata: { reason },
    ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ success: true });
}
