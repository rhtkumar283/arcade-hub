import { createServiceClient } from "@/lib/supabase/server";
import { LeaderboardControl } from "@/components/admin/LeaderboardControl";

export default async function AdminLeaderboardsPage() {
  const supabase = createServiceClient();
  const { data: entries } = await supabase
    .from("leaderboard_entries")
    .select("id, user_id, game_type, period, period_key, score, rank")
    .order("score", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Leaderboard Control</h1>
      <LeaderboardControl entries={entries ?? []} />
    </div>
  );
}
