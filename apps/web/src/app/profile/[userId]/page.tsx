import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { UserProfile, UserGameStats } from "@arcade-hub/types";

interface ProfilePageProps {
  params: { userId: string };
}

export async function generateMetadata({ params }: ProfilePageProps): Promise<Metadata> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("user_profiles")
    .select("username, display_name")
    .eq("id", params.userId)
    .single();
  return { title: data?.display_name ?? data?.username ?? "Profile" };
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const supabase = createServiceClient();

  const [{ data: profile }, { data: stats }] = await Promise.all([
    supabase
      .from("user_profiles")
      .select("*")
      .eq("id", params.userId)
      .eq("is_banned", false)
      .single(),
    supabase
      .from("user_game_stats")
      .select("*")
      .eq("user_id", params.userId),
  ]);

  if (!profile) notFound();

  const typedProfile = profile as UserProfile;
  const typedStats = (stats ?? []) as UserGameStats[];

  const GAME_LABELS: Record<string, string> = {
    wordle: "Wordle",
    sudoku: "Sudoku",
    battleship: "Battleship",
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      {/* Profile header */}
      <div className="flex items-center gap-6 mb-10">
        <UserAvatar
          username={typedProfile.username}
          avatarUrl={typedProfile.avatar_url}
          size="lg"
        />
        <div>
          <h1 className="text-3xl font-bold">
            {typedProfile.display_name ?? typedProfile.username}
          </h1>
          {typedProfile.display_name && (
            <p className="text-muted-foreground">@{typedProfile.username}</p>
          )}
          <p className="text-sm text-muted-foreground mt-1">
            Member since {formatDate(typedProfile.created_at)}
          </p>
        </div>
      </div>

      {/* Stats grid */}
      {typedStats.length === 0 ? (
        <p className="text-muted-foreground">No games played yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {typedStats.map((stat) => (
            <Card key={stat.game_type}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{GAME_LABELS[stat.game_type] ?? stat.game_type}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Games played</span>
                  <span className="font-medium">{stat.games_played}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Win rate</span>
                  <span className="font-medium">
                    {stat.games_played > 0
                      ? Math.round((stat.games_won / stat.games_played) * 100)
                      : 0}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current streak</span>
                  <span className="font-medium">🔥 {stat.current_streak}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Best streak</span>
                  <span className="font-medium">{stat.max_streak}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total score</span>
                  <span className="font-medium">{stat.total_score.toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
