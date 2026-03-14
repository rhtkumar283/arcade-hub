"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { useState } from "react";

export function GuestBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-primary text-primary-foreground px-4 py-2.5 text-sm flex items-center justify-between gap-4">
      <span className="flex-1 text-center">
        Playing as guest — your progress won&apos;t be saved.{" "}
        <Link href="/register" className="font-semibold underline underline-offset-2 hover:no-underline">
          Sign up free
        </Link>{" "}
        to track streaks and appear on the leaderboard.
      </span>
      <button
        onClick={() => setDismissed(true)}
        className="shrink-0 rounded-sm opacity-70 hover:opacity-100 transition-opacity focus:outline-none focus:ring-2 focus:ring-offset-2"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
