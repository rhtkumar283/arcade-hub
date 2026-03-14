import type { Metadata } from "next";
import { createServerClient } from "@/lib/supabase/server";
import { GuestBanner } from "@/components/shared/GuestBanner";
import { SudokuGame } from "@/components/games/sudoku/SudokuGame";
import type { Difficulty } from "@arcade-hub/types";

export const metadata: Metadata = { title: "Sudoku" };

const VALID_DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

export default async function SudokuPage({
  searchParams,
}: {
  searchParams: { difficulty?: string };
}) {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  const rawDifficulty = searchParams.difficulty ?? "medium";
  const difficulty: Difficulty = VALID_DIFFICULTIES.includes(rawDifficulty as Difficulty)
    ? (rawDifficulty as Difficulty)
    : "medium";

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {!user && <GuestBanner />}
      {/* Difficulty selector */}
      <div className="flex justify-center gap-2 pt-4 px-4">
        {VALID_DIFFICULTIES.map((d) => (
          <a
            key={d}
            href={`/sudoku?difficulty=${d}`}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors capitalize ${
              difficulty === d
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-muted-foreground border-border hover:bg-muted"
            }`}
          >
            {d}
          </a>
        ))}
      </div>
      <SudokuGame difficulty={difficulty} />
    </div>
  );
}
