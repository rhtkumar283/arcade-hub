import type { Metadata } from "next";
import { WordleGame } from "@/components/games/wordle/WordleGame";
import { createServerClient } from "@/lib/supabase/server";
import { GuestBanner } from "@/components/shared/GuestBanner";

export const metadata: Metadata = { title: "Wordle" };

export default async function WordlePage() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {!user && <GuestBanner />}
      <WordleGame />
    </div>
  );
}
