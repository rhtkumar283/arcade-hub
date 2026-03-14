import { createServiceClient } from "@/lib/supabase/server";
import { PuzzleManager } from "@/components/admin/PuzzleManager";

async function getPuzzles() {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("daily_puzzles")
    .select("id, game_type, puzzle_date, difficulty, is_active, created_at")
    .order("puzzle_date", { ascending: false })
    .limit(100);
  return data ?? [];
}

export default async function AdminPuzzlesPage() {
  const puzzles = await getPuzzles();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Puzzle Manager</h1>
      <PuzzleManager puzzles={puzzles} />
    </div>
  );
}
