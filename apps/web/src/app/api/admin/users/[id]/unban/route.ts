import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { getAdminRole, logAdminAction } from "@/lib/admin";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = await getAdminRole(user.id);
  if (!role || role === "analyst") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const serviceClient = createServiceClient();
  await serviceClient
    .from("user_profiles")
    .update({ is_banned: false, ban_reason: null, banned_at: null, banned_by: null })
    .eq("id", params.id);

  await logAdminAction({
    adminId: user.id,
    action: "unban_user",
    targetType: "user",
    targetId: params.id,
    metadata: {},
    ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ success: true });
}
