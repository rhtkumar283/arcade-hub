import { Suspense } from "react";
import { createServiceClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "@/components/admin/StatsCard";
import { AuditLogTable } from "@/components/admin/AuditLogTable";

async function getDashboardStats() {
  const supabase = createServiceClient();
  const today = new Date().toISOString().split("T")[0]!;
  const todayStart = `${today}T00:00:00.000Z`;

  const [
    { count: activeUsers },
    { count: gamesPlayed },
    { count: dailyCompletions },
    { count: newSignups },
    { data: recentLogs },
    { data: gamesPerHour },
  ] = await Promise.all([
    supabase
      .from("daily_puzzle_attempts")
      .select("*", { count: "exact", head: true })
      .gte("created_at", todayStart),
    supabase
      .from("games")
      .select("*", { count: "exact", head: true })
      .gte("created_at", todayStart),
    supabase
      .from("daily_puzzle_attempts")
      .select("*", { count: "exact", head: true })
      .eq("completed", true)
      .gte("created_at", todayStart),
    supabase
      .from("user_profiles")
      .select("*", { count: "exact", head: true })
      .gte("created_at", todayStart),
    supabase
      .from("admin_audit_logs")
      .select("id, action, target_type, target_id, created_at, admin_id")
      .order("created_at", { ascending: false })
      .limit(10),
    // Games per hour for last 24h (simplified)
    supabase
      .from("games")
      .select("created_at")
      .gte("created_at", new Date(Date.now() - 86400000).toISOString())
      .order("created_at"),
  ]);

  // Aggregate games per hour
  const hourMap = new Map<string, number>();
  (gamesPerHour ?? []).forEach(({ created_at }) => {
    const hour = new Date(created_at).toISOString().slice(0, 13) + ":00";
    hourMap.set(hour, (hourMap.get(hour) ?? 0) + 1);
  });

  return {
    activeUsers: activeUsers ?? 0,
    gamesPlayed: gamesPlayed ?? 0,
    dailyCompletions: dailyCompletions ?? 0,
    newSignups: newSignups ?? 0,
    recentLogs: recentLogs ?? [],
    gamesPerHour: Array.from(hourMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([hour, count]) => ({ hour, count })),
  };
}

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Active Users Today" value={stats.activeUsers} icon="👤" />
        <StatsCard title="Games Played Today" value={stats.gamesPlayed} icon="🎮" />
        <StatsCard title="Daily Completions" value={stats.dailyCompletions} icon="✅" />
        <StatsCard title="New Signups Today" value={stats.newSignups} icon="🆕" />
      </div>

      {/* Recent audit log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <AuditLogTable logs={stats.recentLogs} compact />
        </CardContent>
      </Card>
    </div>
  );
}
