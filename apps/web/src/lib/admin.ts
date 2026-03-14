import { createServiceClient } from "@/lib/supabase/server";
import type { AdminRole } from "@arcade-hub/types";

/**
 * Verifies the current user is an admin. Returns the admin role or null.
 * Always uses service client to bypass RLS.
 */
export async function getAdminRole(userId: string): Promise<AdminRole | null> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("admin_users")
    .select("role")
    .eq("user_id", userId)
    .single();

  return (data?.role as AdminRole | null) ?? null;
}

/**
 * Logs an admin action to the audit log.
 */
export async function logAdminAction(params: {
  adminId: string;
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}): Promise<void> {
  const supabase = createServiceClient();
  await supabase.from("admin_audit_logs").insert({
    admin_id: params.adminId,
    action: params.action,
    target_type: params.targetType ?? null,
    target_id: params.targetId ?? null,
    metadata: params.metadata ?? {},
    ip_address: params.ipAddress ?? null,
  });
}
