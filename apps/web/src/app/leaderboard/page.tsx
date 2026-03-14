import type { Metadata } from "next";
import { LeaderboardView } from "@/components/shared/Leaderboard";

export const metadata: Metadata = { title: "Leaderboard" };

export default function LeaderboardPage() {
  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8">Leaderboard</h1>
      <LeaderboardView />
    </div>
  );
}
