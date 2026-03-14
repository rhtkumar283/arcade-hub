import Link from "next/link";
import { createServerClient } from "@/lib/supabase/server";
import { NavbarClient } from "./NavbarClient";

export async function Navbar() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  let profile = null;
  let isAdmin = false;

  if (user) {
    const { data } = await supabase
      .from("user_profiles")
      .select("username, display_name, avatar_url")
      .eq("id", user.id)
      .single();
    profile = data;

    const { data: adminData } = await supabase
      .from("admin_users")
      .select("role")
      .eq("user_id", user.id)
      .single();
    isAdmin = !!adminData;
  }

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl tracking-tight hover:opacity-80 transition-opacity">
          Arcade Hub
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/wordle" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Wordle
          </Link>
          <Link href="/sudoku" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Sudoku
          </Link>
          <Link href="/battleship" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Battleship
          </Link>
          <Link href="/leaderboard" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Leaderboard
          </Link>

          <NavbarClient user={user} profile={profile} isAdmin={isAdmin} />
        </div>
      </div>
    </nav>
  );
}
