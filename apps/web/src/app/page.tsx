import Link from "next/link";
import { GameCard } from "@/components/shared/GameCard";
import { createServerClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  const games = [
    {
      title: "Wordle",
      description: "Guess the 5-letter word in 6 tries. A new word every day.",
      href: "/wordle",
      emoji: "🟩",
      badge: "Daily",
      players: "Solo",
    },
    {
      title: "Sudoku",
      description: "Fill the 9×9 grid with digits. Three difficulties: easy, medium, hard.",
      href: "/sudoku",
      emoji: "🔢",
      badge: "Daily",
      players: "Solo",
    },
    {
      title: "Battleship",
      description: "Sink your opponent's fleet in real-time 2-player naval combat.",
      href: "/battleship",
      emoji: "⚓",
      badge: "Live",
      players: "2 Players",
    },
  ];

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold tracking-tight mb-4">Arcade Hub</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your daily destination for Wordle, Sudoku, and real-time Battleship.
          Compete on the leaderboard and track your streaks.
        </p>
        {!user && (
          <div className="mt-6 flex gap-3 justify-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Sign up free
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-md border border-input bg-background px-6 py-2.5 text-sm font-medium hover:bg-accent transition-colors"
            >
              Log in
            </Link>
          </div>
        )}
      </div>

      {/* Game Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {games.map((game) => (
          <GameCard key={game.title} {...game} />
        ))}
      </div>

      {/* Leaderboard CTA */}
      <div className="text-center mt-16">
        <Link
          href="/leaderboard"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
        >
          View global leaderboards
        </Link>
      </div>
    </div>
  );
}
