"use client";

import { useState } from "react";
import { DataTable } from "./DataTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/utils";

interface UserRow {
  id: string;
  username: string;
  display_name: string | null;
  is_guest: boolean;
  is_banned: boolean;
  ban_reason: string | null;
  created_at: string;
}

interface UserManagementProps {
  users: UserRow[];
  currentAdminId: string;
}

export function UserManagement({ users: initialUsers, currentAdminId }: UserManagementProps) {
  const [users, setUsers] = useState(initialUsers);
  const [loading, setLoading] = useState<string | null>(null);

  async function handleBan(userId: string, reason: string) {
    setLoading(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}/ban`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      if (!res.ok) throw new Error("Failed to ban user");
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_banned: true, ban_reason: reason } : u)),
      );
      toast({ description: "User banned" });
    } catch {
      toast({ variant: "destructive", description: "Failed to ban user" });
    } finally {
      setLoading(null);
    }
  }

  async function handleUnban(userId: string) {
    setLoading(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}/unban`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to unban user");
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_banned: false, ban_reason: null } : u)),
      );
      toast({ description: "User restored" });
    } catch {
      toast({ variant: "destructive", description: "Failed to unban user" });
    } finally {
      setLoading(null);
    }
  }

  return (
    <DataTable
      data={users}
      searchable
      searchKeys={["username", "display_name"]}
      columns={[
        {
          key: "username",
          header: "User",
          render: (row) => (
            <div>
              <div className="font-medium">{row.display_name ?? row.username}</div>
              <div className="text-xs text-muted-foreground">@{row.username}</div>
            </div>
          ),
        },
        {
          key: "is_guest",
          header: "Type",
          render: (row) => (
            <Badge variant={row.is_guest ? "secondary" : "outline"}>
              {row.is_guest ? "Guest" : "Member"}
            </Badge>
          ),
        },
        {
          key: "is_banned",
          header: "Status",
          render: (row) => (
            <Badge variant={row.is_banned ? "destructive" : "success"}>
              {row.is_banned ? "Banned" : "Active"}
            </Badge>
          ),
        },
        {
          key: "created_at",
          header: "Joined",
          render: (row) => (
            <span className="text-muted-foreground text-xs">{formatDate(row.created_at)}</span>
          ),
        },
        {
          key: "actions",
          header: "Actions",
          render: (row) =>
            row.id === currentAdminId ? (
              <span className="text-xs text-muted-foreground">You</span>
            ) : row.is_banned ? (
              <Button
                size="sm"
                variant="outline"
                disabled={loading === row.id}
                onClick={() => void handleUnban(row.id)}
              >
                Restore
              </Button>
            ) : (
              <Button
                size="sm"
                variant="destructive"
                disabled={loading === row.id}
                onClick={() => {
                  const reason = window.prompt("Ban reason:");
                  if (reason) void handleBan(row.id, reason);
                }}
              >
                Ban
              </Button>
            ),
        },
      ]}
    />
  );
}
