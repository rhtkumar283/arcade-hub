import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData } from "@arcade-hub/types";
import { socketAuthMiddleware } from "./middleware/socketAuth.js";
import { RoomManager } from "./rooms/RoomManager.js";
import { GameRoom } from "./rooms/GameRoom.js";
import { calculateBattleshipScore } from "@arcade-hub/game-logic/battleship";
import { createClient } from "@supabase/supabase-js";

const app = express();
const httpServer = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>(
  httpServer,
  {
    cors: {
      origin: process.env["NEXT_PUBLIC_SITE_URL"] ?? "http://localhost:3000",
      methods: ["GET", "POST"],
      credentials: true,
    },
    pingInterval: 25000,
    pingTimeout: 10000,
    transports: ["websocket", "polling"],
  },
);

const roomManager = new RoomManager();
// In-memory game room states (keyed by roomCode)
const activeGameRooms = new Map<string, GameRoom>();

const supabaseAdmin = createClient(
  process.env["SUPABASE_URL"] ?? "",
  process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? "",
  { auth: { autoRefreshToken: false, persistSession: false } },
);

// Health check endpoint
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Apply auth middleware
io.use(socketAuthMiddleware);

io.on("connection", (socket) => {
  const playerId = socket.data.userId ?? socket.data.guestSessionId;
  if (!playerId) {
    socket.disconnect(true);
    return;
  }

  const playerUsername = socket.data.username;
  const isGuest = socket.data.userId === null;

  console.log(`[WS] Connected: ${playerUsername} (${playerId.slice(0, 8)})`);

  // --- Room events ---

  socket.on("room:create", async () => {
    try {
      // Check if player already in a room
      const existingCode = await roomManager.getPlayerRoom(playerId);
      if (existingCode) {
        await roomManager.leaveRoom(existingCode, playerId);
        socket.leave(existingCode);
        activeGameRooms.delete(existingCode);
      }

      const room = await roomManager.createRoom({
        id: playerId,
        username: playerUsername,
        socketId: socket.id,
        isGuest,
      });

      socket.data.roomCode = room.code;
      await socket.join(room.code);
      socket.emit("room:created", room.code);
      console.log(`[WS] Room created: ${room.code} by ${playerUsername}`);
    } catch (error) {
      socket.emit("room:error", error instanceof Error ? error.message : "Failed to create room");
    }
  });

  socket.on("room:join", async (code: string) => {
    try {
      const normalizedCode = code.trim().toUpperCase();

      const room = await roomManager.joinRoom(normalizedCode, {
        id: playerId,
        username: playerUsername,
        socketId: socket.id,
        isGuest,
      });

      socket.data.roomCode = room.code;
      await socket.join(room.code);

      // Initialize game room state
      const gameRoom = new GameRoom(room);
      activeGameRooms.set(room.code, gameRoom);

      // Notify both players
      socket.emit("room:joined", room.code, room.host.username);
      io.to(room.code).except(socket.id).emit("room:joined", room.code, playerUsername);

      console.log(`[WS] ${playerUsername} joined room ${room.code}`);
    } catch (error) {
      socket.emit("room:error", error instanceof Error ? error.message : "Failed to join room");
    }
  });

  socket.on("room:leave", async () => {
    await handlePlayerLeave(socket, playerId);
  });

  // --- Battleship events ---

  socket.on("battleship:place_ships", async (ships) => {
    try {
      const roomCode = socket.data.roomCode;
      if (!roomCode) {
        socket.emit("room:error", "Not in a room");
        return;
      }

      const gameRoom = activeGameRooms.get(roomCode);
      if (!gameRoom) {
        socket.emit("room:error", "Game room not found");
        return;
      }

      const success = gameRoom.placeShips(playerId, ships);
      if (!success) {
        socket.emit("room:error", "Invalid ship placement");
        return;
      }

      // Notify opponent that this player is ready
      socket.to(roomCode).emit("battleship:opponent_ready");

      if (gameRoom.state.phase === "playing") {
        // Both players placed ships — start game
        const GAME_CONFIG = {
          gridSize: 10,
          fleet: [
            { name: "Carrier", size: 5 },
            { name: "Battleship", size: 4 },
            { name: "Cruiser", size: 3 },
            { name: "Submarine", size: 3 },
            { name: "Destroyer", size: 2 },
          ],
        };

        // Send each player their own grid info and the start signal
        for (const [sid, s] of io.sockets.sockets) {
          const pid = s.data.userId ?? s.data.guestSessionId;
          if (!pid || s.data.roomCode !== roomCode) continue;

          const playerState = gameRoom.getPlayerState(pid);
          // Build a 10x10 grid from ship positions for the client
          const grid: string[][] = Array.from({ length: 10 }, () => new Array(10).fill("empty"));
          for (const ship of playerState.ships) {
            for (const [r, c] of ship.positions) {
              if (grid[r]?.[c] !== undefined) grid[r]![c] = "ship";
            }
          }

          s.emit("battleship:game_start", grid as unknown as import("@arcade-hub/types").BattleshipGrid, GAME_CONFIG);

          if (gameRoom.isCurrentTurn(pid)) {
            s.emit("battleship:your_turn");
          } else {
            s.emit("battleship:opponent_turn");
          }
        }
      }
    } catch (error) {
      socket.emit("room:error", error instanceof Error ? error.message : "Failed to place ships");
    }
  });

  socket.on("battleship:fire", async (row: number, col: number) => {
    try {
      const roomCode = socket.data.roomCode;
      if (!roomCode) {
        socket.emit("room:error", "Not in a room");
        return;
      }

      const gameRoom = activeGameRooms.get(roomCode);
      if (!gameRoom) {
        socket.emit("room:error", "Game room not found");
        return;
      }

      const { valid, result, gameOver, winnerId } = gameRoom.fireShot(playerId, row, col);

      if (!valid || !result) {
        socket.emit("room:error", "Invalid shot");
        return;
      }

      // Send shot result to shooter
      socket.emit("battleship:shot_result", result);

      // Send incoming shot to opponent
      const incomingResult = {
        hit: result.hit,
        sunk: result.sunk,
        shipName: result.shipName,
        position: result.position,
      };
      socket.to(roomCode).emit("battleship:incoming_shot", incomingResult);

      if (gameOver && winnerId) {
        const loserId = winnerId === gameRoom.state.hostId
          ? gameRoom.state.guestId
          : gameRoom.state.hostId;

        const winnerShots = gameRoom.getPlayerShotsFired(winnerId);
        const loserShots = gameRoom.getPlayerShotsFired(loserId);
        const totalShipCells = gameRoom.getTotalShipCells();

        const winnerScore = calculateBattleshipScore(true, winnerShots, totalShipCells);
        const loserScore = 0;

        const gameOverResult = {
          winner: winnerId,
          loser: loserId,
          winnerScore,
          loserScore,
          totalTurns: gameRoom.state.totalTurns,
        };

        io.to(roomCode).emit("battleship:game_over", gameOverResult);

        // Persist scores to Supabase asynchronously
        void persistGameScores(gameOverResult, gameRoom).catch((err) => {
          console.error("[WS] Failed to persist game scores:", err);
        });

        // Clean up room
        activeGameRooms.delete(roomCode);
        await roomManager.leaveRoom(roomCode, winnerId);
        await roomManager.leaveRoom(roomCode, loserId);
      } else {
        // Signal turn change
        const currentTurnId = gameRoom.state.currentTurnPlayerId;
        for (const [, s] of io.sockets.sockets) {
          const pid = s.data.userId ?? s.data.guestSessionId;
          if (!pid || s.data.roomCode !== roomCode) continue;

          if (pid === currentTurnId) {
            s.emit("battleship:your_turn");
          } else {
            s.emit("battleship:opponent_turn");
          }
        }
      }
    } catch (error) {
      socket.emit("room:error", error instanceof Error ? error.message : "Shot failed");
    }
  });

  socket.on("battleship:rematch", async () => {
    // Rematches are handled by creating a new room
    socket.emit("room:error", "Please create a new room for a rematch");
  });

  socket.on("disconnect", async () => {
    console.log(`[WS] Disconnected: ${playerUsername}`);
    await handlePlayerLeave(socket, playerId);
  });
});

async function handlePlayerLeave(
  socket: import("socket.io").Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>,
  playerId: string,
): Promise<void> {
  const roomCode = socket.data.roomCode;
  if (!roomCode) return;

  socket.data.roomCode = null;
  socket.leave(roomCode);

  // Notify opponent
  socket.to(roomCode).emit("battleship:opponent_left");

  // Clean up game room state
  activeGameRooms.delete(roomCode);

  await roomManager.leaveRoom(roomCode, playerId);
}

async function persistGameScores(
  result: { winner: string; loser: string; winnerScore: number; loserScore: number; totalTurns: number },
  gameRoom: GameRoom,
): Promise<void> {
  // Create game record
  const { data: game } = await supabaseAdmin
    .from("games")
    .insert({
      game_type: "battleship",
      status: "completed",
      config: { totalTurns: result.totalTurns },
      started_at: gameRoom.state.startedAt
        ? new Date(gameRoom.state.startedAt).toISOString()
        : null,
      ended_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (!game) return;

  // Insert participants (only for authenticated users)
  const participants = [
    { userId: result.winner, score: result.winnerScore, resultType: "win" as const },
    { userId: result.loser, score: result.loserScore, resultType: "loss" as const },
  ].filter((p) => !p.userId.includes("-") || p.userId.length === 36); // basic UUID check for registered users

  for (const participant of participants) {
    // Skip if userId looks like a guest session
    const isLikelyUserId = /^[0-9a-f-]{36}$/i.test(participant.userId);
    if (!isLikelyUserId) continue;

    await supabaseAdmin.from("game_participants").insert({
      game_id: game.id,
      user_id: participant.userId,
      role: "player",
      score: participant.score,
      result: participant.resultType,
    });

    // Update user_game_stats
    await supabaseAdmin.rpc("upsert_game_stats", {
      p_user_id: participant.userId,
      p_game_type: "battleship",
      p_won: participant.resultType === "win",
      p_score: participant.score,
    });
  }
}

const PORT = parseInt(process.env["PORT"] ?? "3001", 10);
httpServer.listen(PORT, () => {
  console.log(`[WS] Server running on port ${PORT}`);
});
