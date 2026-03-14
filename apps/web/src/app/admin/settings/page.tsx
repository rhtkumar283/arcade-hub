import { createServiceClient } from "@/lib/supabase/server";
import { SettingsForm } from "@/components/admin/SettingsForm";
import type { SystemSettings } from "@arcade-hub/types";

async function getSettings(): Promise<SystemSettings> {
  const supabase = createServiceClient();
  const { data } = await supabase.from("system_settings").select("key, value");

  const settings: Partial<SystemSettings> = {};
  for (const row of data ?? []) {
    if (row.key === "maintenance_mode") settings.maintenance_mode = row.value as boolean;
    if (row.key === "games_enabled") settings.games_enabled = row.value as Record<"wordle" | "sudoku" | "battleship", boolean>;
    if (row.key === "max_game_duration") settings.max_game_duration = Number(row.value);
    if (row.key === "guest_play") settings.guest_play = row.value as boolean;
  }

  return {
    maintenance_mode: settings.maintenance_mode ?? false,
    games_enabled: settings.games_enabled ?? { wordle: true, sudoku: true, battleship: true },
    max_game_duration: settings.max_game_duration ?? 3600,
    guest_play: settings.guest_play ?? true,
  };
}

export default async function AdminSettingsPage() {
  const settings = await getSettings();
  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-2xl font-bold">System Settings</h1>
      <SettingsForm settings={settings} />
    </div>
  );
}
