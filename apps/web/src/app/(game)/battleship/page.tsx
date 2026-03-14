import type { Metadata } from "next";
import { createServerClient } from "@/lib/supabase/server";
import { GuestBanner } from "@/components/shared/GuestBanner";
import { BattleshipGame } from "@/components/games/battleship/BattleshipGame";

export const metadata: Metadata = { title: "Battleship" };

export default async function BattleshipPage() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {!user && <GuestBanner />}
      <BattleshipGame />
    </div>
  );
}
