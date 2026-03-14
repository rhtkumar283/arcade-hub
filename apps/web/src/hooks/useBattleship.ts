"use client";

import { useEffect, useRef, useCallback } from "react";
import { useBattleshipStore } from "@/stores/battleshipStore";
import { getSocket, disconnectSocket } from "@/lib/socket";
import { getGuestSessionId } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import type { Ship } from "@arcade-hub/types";
import { createClient } from "@/lib/supabase/client";

interface UseBattleshipReturn {
  roomCode: string | null;
  createRoom: () => void;
  joinRoom: (code: string) => void;
  leaveRoom: () => void;
  placeShips: (ships: Ship[]) => void;
  fireShot: (row: number, col: number) => void;
}

export function useBattleship(): UseBattleshipReturn {
  const store = useBattleshipStore();
  const socketRef = useRef<ReturnType<typeof getSocket> | null>(null);
  const supabase = createClient();

  useEffect(() => {
    let token: string | null = null;
    let guestId: string | null = null;

    async function connect() {
      const { data: { session } } = await supabase.auth.getSession();
      token = session?.access_token ?? null;
      guestId = token ? null : getGuestSessionId();

      const socket = getSocket(token, guestId);
      socketRef.current = socket;

      socket.on("room:created", (roomCode) => {
        store.setRoomCode(roomCode);
        toast({ description: `Room created: ${roomCode}` });
      });

      socket.on("room:joined", (roomCode, opponentName) => {
        store.setRoomCode(roomCode);
        store.setOpponent(opponentName);
        // Store roomCode in sessionStorage for reconnect
        sessionStorage.setItem("battleship_room", roomCode);
        toast({ description: `${opponentName} joined the room` });
      });

      socket.on("room:error", (message) => {
        toast({ variant: "destructive", description: message });
      });

      socket.on("battleship:game_start", (grid, _config) => {
        store.setMyGrid(grid);
        store.setPhase("playing");
      });

      socket.on("battleship:opponent_ready", () => {
        toast({ description: "Opponent placed their ships" });
      });

      socket.on("battleship:your_turn", () => {
        store.setMyTurn(true);
        toast({ description: "Your turn!" });
      });

      socket.on("battleship:opponent_turn", () => {
        store.setMyTurn(false);
      });

      socket.on("battleship:shot_result", (result) => {
        store.recordShot(result.position[0], result.position[1], result.hit, result.sunk);
        if (result.sunk) {
          toast({ description: `You sunk their ${result.shipName ?? "ship"}!` });
        }
      });

      socket.on("battleship:incoming_shot", (result) => {
        store.recordIncoming(result.position[0], result.position[1], result.hit);
        if (result.sunk) {
          toast({ variant: "destructive", description: `Your ${result.shipName ?? "ship"} was sunk!` });
        }
      });

      socket.on("battleship:game_over", (result) => {
        const myId = token ? session?.user.id : guestId;
        const won = result.winner === myId;
        store.setWinner(won ? "me" : "opponent");
        toast({
          title: won ? "You won! 🎉" : "You lost",
          description: `Score: ${won ? result.winnerScore : result.loserScore}`,
        });
      });

      socket.on("battleship:opponent_left", () => {
        toast({ description: "Opponent disconnected — you win!" });
        store.setWinner("me");
      });

      // Try to rejoin stored room on reconnect
      socket.on("connect", () => {
        const storedRoom = sessionStorage.getItem("battleship_room");
        if (storedRoom && store.phase !== "waiting" && store.phase !== "game_over") {
          socket.emit("room:join", storedRoom);
        }
      });
    }

    void connect();

    return () => {
      disconnectSocket();
      sessionStorage.removeItem("battleship_room");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createRoom = useCallback(() => {
    store.reset();
    store.setPhase("waiting");
    socketRef.current?.emit("room:create");
  }, [store]);

  const joinRoom = useCallback((code: string) => {
    store.reset();
    socketRef.current?.emit("room:join", code.trim().toUpperCase());
  }, [store]);

  const leaveRoom = useCallback(() => {
    socketRef.current?.emit("room:leave");
    store.reset();
    sessionStorage.removeItem("battleship_room");
  }, [store]);

  const placeShips = useCallback((ships: Ship[]) => {
    store.placeShips(ships);
    store.setPhase("placement");
    socketRef.current?.emit("battleship:place_ships", ships);
  }, [store]);

  const fireShot = useCallback((row: number, col: number) => {
    if (!store.isMyTurn) return;
    socketRef.current?.emit("battleship:fire", row, col);
  }, [store.isMyTurn]);

  return {
    roomCode: store.roomCode,
    createRoom,
    joinRoom,
    leaveRoom,
    placeShips,
    fireShot,
  };
}
