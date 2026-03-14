import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("user_profiles")
    .select("id, username, display_name, avatar_url, created_at")
    .eq("id", params.id)
    .eq("is_banned", false)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}
