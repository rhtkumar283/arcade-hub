import { createServiceClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

async function getActiveGames() {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("games")
    .select("id, game_type, status, config, started_at, created_at")
    .in("status", ["waiting", "active"])
    .order("created_at", { ascending: false })
    .limit(50);
  return data ?? [];
}

export default async function AdminGamesPage() {
  const games = await getActiveGames();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Game Monitor</h1>
      <p className="text-sm text-muted-foreground">{games.length} active/waiting games</p>

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">ID</th>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">Game</th>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">Status</th>
              <th className="text-left py-2.5 px-4 font-medium text-muted-foreground">Started</th>
            </tr>
          </thead>
          <tbody>
            {games.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-muted-foreground">
                  No active games
                </td>
              </tr>
            )}
            {games.map((game) => (
              <tr key={game.id} className="border-t hover:bg-muted/20">
                <td className="py-2.5 px-4 font-mono text-xs text-muted-foreground">
                  {game.id.slice(0, 8)}…
                </td>
                <td className="py-2.5 px-4 capitalize">{game.game_type}</td>
                <td className="py-2.5 px-4">
                  <Badge
                    variant={
                      game.status === "active"
                        ? "default"
                        : game.status === "waiting"
                          ? "secondary"
                          : "outline"
                    }
                  >
                    {game.status}
                  </Badge>
                </td>
                <td className="py-2.5 px-4 text-muted-foreground text-xs">
                  {game.started_at ? formatDate(game.started_at) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
