import { createServerClient } from "@/lib/supabase/server";
import { getAdminRole } from "@/lib/admin";
import { redirect } from "next/navigation";
import { UserManagement } from "@/components/admin/UserManagement";

async function getUsers() {
  const { createServiceClient } = await import("@/lib/supabase/server");
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("user_profiles")
    .select("id, username, display_name, is_guest, is_banned, ban_reason, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  return data ?? [];
}

export default async function AdminUsersPage() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const role = await getAdminRole(user.id);
  if (!role || role === "analyst") redirect("/admin");

  const users = await getUsers();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">User Management</h1>
      <UserManagement users={users} currentAdminId={user.id} />
    </div>
  );
}
