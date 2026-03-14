import { formatDate } from "@/lib/utils";

interface AuditLog {
  id: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  created_at: string;
  admin_id: string;
}

interface AuditLogTableProps {
  logs: AuditLog[];
  compact?: boolean;
}

export function AuditLogTable({ logs, compact }: AuditLogTableProps) {
  if (logs.length === 0) {
    return <p className="text-sm text-muted-foreground">No audit logs yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-muted-foreground">
            <th className="text-left py-2 pr-4 font-medium">Action</th>
            {!compact && <th className="text-left py-2 pr-4 font-medium">Admin</th>}
            <th className="text-left py-2 pr-4 font-medium">Target</th>
            <th className="text-left py-2 font-medium">Time</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id} className="border-b last:border-0 hover:bg-muted/30">
              <td className="py-2 pr-4">
                <code className="bg-muted rounded px-1 py-0.5 text-xs">{log.action}</code>
              </td>
              {!compact && (
                <td className="py-2 pr-4 text-muted-foreground font-mono text-xs">
                  {log.admin_id.slice(0, 8)}…
                </td>
              )}
              <td className="py-2 pr-4 text-muted-foreground text-xs">
                {log.target_type && `${log.target_type}: `}
                {log.target_id ? log.target_id.slice(0, 8) + "…" : "—"}
              </td>
              <td className="py-2 text-muted-foreground text-xs whitespace-nowrap">
                {formatDate(log.created_at)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
