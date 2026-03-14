import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { getAdminRole, logAdminAction } from "@/lib/admin";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const role = await getAdminRole(user.id);
  if (!role || role === "analyst" || role === "moderator") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const serviceClient = createServiceClient();
  const { error } = await serviceClient.from("daily_puzzles").delete().eq("id", params.id);
  if (error) return NextResponse.json({ error: "Failed to delete" }, { status: 500 });

  await logAdminAction({
    adminId: user.id,
    action: "delete_puzzle",
    targetType: "puzzle",
    targetId: params.id,
    metadata: {},
    ipAddress: request.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({ success: true });
}
