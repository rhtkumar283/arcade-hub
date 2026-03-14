"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import type { SystemSettings } from "@arcade-hub/types";

interface SettingsFormProps {
  settings: SystemSettings;
}

export function SettingsForm({ settings: initial }: SettingsFormProps) {
  const [settings, setSettings] = useState(initial);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast({ description: "Settings saved" });
    } catch {
      toast({ variant: "destructive", description: "Failed to save settings" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(e) => { void handleSave(e); }} className="space-y-6">
      <div className="flex items-center justify-between py-3 border-b">
        <div>
          <p className="font-medium">Maintenance Mode</p>
          <p className="text-sm text-muted-foreground">Show maintenance page to all users</p>
        </div>
        <input
          type="checkbox"
          checked={settings.maintenance_mode}
          onChange={(e) => setSettings((s) => ({ ...s, maintenance_mode: e.target.checked }))}
          className="h-5 w-5"
        />
      </div>

      <div className="flex items-center justify-between py-3 border-b">
        <div>
          <p className="font-medium">Guest Play</p>
          <p className="text-sm text-muted-foreground">Allow unauthenticated users to play</p>
        </div>
        <input
          type="checkbox"
          checked={settings.guest_play}
          onChange={(e) => setSettings((s) => ({ ...s, guest_play: e.target.checked }))}
          className="h-5 w-5"
        />
      </div>

      <div className="space-y-3">
        <p className="font-medium">Games Enabled</p>
        {(["wordle", "sudoku", "battleship"] as const).map((game) => (
          <div key={game} className="flex items-center justify-between py-2 border-b">
            <span className="text-sm capitalize">{game}</span>
            <input
              type="checkbox"
              checked={settings.games_enabled[game]}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  games_enabled: { ...s.games_enabled, [game]: e.target.checked },
                }))
              }
              className="h-5 w-5"
            />
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <label className="font-medium text-sm">Max Game Duration (seconds)</label>
        <input
          type="number"
          value={settings.max_game_duration}
          onChange={(e) =>
            setSettings((s) => ({ ...s, max_game_duration: parseInt(e.target.value, 10) }))
          }
          min={60}
          max={86400}
          className="w-24 h-9 rounded-md border border-input bg-background px-3 text-sm"
        />
      </div>

      <Button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save Settings"}
      </Button>
    </form>
  );
}
