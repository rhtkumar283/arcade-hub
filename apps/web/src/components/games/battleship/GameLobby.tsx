"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface GameLobbyProps {
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  isConnecting: boolean;
}

export function GameLobby({ onCreateRoom, onJoinRoom, isConnecting }: GameLobbyProps) {
  const [joinCode, setJoinCode] = useState("");

  function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (joinCode.trim().length === 6) {
      onJoinRoom(joinCode.trim().toUpperCase());
    }
  }

  return (
    <div className="flex flex-col items-center gap-6 py-12 px-4 max-w-md mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">⚓ Battleship</h1>
        <p className="text-muted-foreground">Real-time naval combat. Sink your opponent&apos;s fleet to win.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 w-full">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Create a game</CardTitle>
            <CardDescription>Get a room code to share with your opponent</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={onCreateRoom} disabled={isConnecting}>
              Create Room
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Join a game</CardTitle>
            <CardDescription>Enter the 6-character room code from your opponent</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleJoin} className="flex gap-2">
              <Input
                placeholder="ENTER CODE"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="font-mono tracking-widest uppercase text-center"
              />
              <Button type="submit" disabled={joinCode.trim().length !== 6 || isConnecting}>
                Join
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
