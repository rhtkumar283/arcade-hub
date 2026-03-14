"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "./UserAvatar";

interface NavbarClientProps {
  user: User | null;
  profile: { username: string; display_name: string | null; avatar_url: string | null } | null;
  isAdmin: boolean;
}

export function NavbarClient({ user, profile, isAdmin }: NavbarClientProps) {
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/login">Log in</Link>
        </Button>
        <Button size="sm" asChild>
          <Link href="/register">Sign up</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {isAdmin && (
        <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          Admin
        </Link>
      )}
      <div className="flex items-center gap-2">
        <UserAvatar
          username={profile?.username ?? "User"}
          avatarUrl={profile?.avatar_url}
          size="sm"
        />
        <div className="flex flex-col">
          <Link
            href={`/profile/${user.id}`}
            className="text-sm font-medium leading-tight hover:underline"
          >
            {profile?.display_name ?? profile?.username ?? "Player"}
          </Link>
        </div>
      </div>
      <Button variant="ghost" size="sm" onClick={() => { void handleSignOut(); }}>
        Sign out
      </Button>
    </div>
  );
}
