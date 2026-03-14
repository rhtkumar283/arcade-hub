import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { getAdminRole, logAdminAction } from "@/lib/admin";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { userId: string } },
) {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = await getAdminRole(user.id);
  if (!role || role === "analyst") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const serviceClient = createServiceClient();
  await serviceClient.from("leaderboard_entries").delete().eq("user_id", params.userId);

  await logAdminAction({
    adminId: user.id,
    action: "remove_leaderboard_entries",
    targetType: "user",
    targetId: params.userId,
    metadata: {},
    ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ success: true });
}
