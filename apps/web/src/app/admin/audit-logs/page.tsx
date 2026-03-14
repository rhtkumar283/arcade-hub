import { createServiceClient } from "@/lib/supabase/server";
import { AuditLogTable } from "@/components/admin/AuditLogTable";

async function getAuditLogs() {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("admin_audit_logs")
    .select("id, action, target_type, target_id, created_at, admin_id, metadata")
    .order("created_at", { ascending: false })
    .limit(200);
  return data ?? [];
}

export default async function AuditLogsPage() {
  const logs = await getAuditLogs();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Audit Logs</h1>
      <p className="text-sm text-muted-foreground">{logs.length} entries (most recent 200)</p>
      <AuditLogTable logs={logs} />
    </div>
  );
}
