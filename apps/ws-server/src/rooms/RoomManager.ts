import { v4 as uuidv4 } from "uuid";
import { redis, KEYS, ROOM_TTL_SECONDS } from "../redis/client.js";

export type RoomStatus = "waiting" | "placement" | "playing" | "game_over";

export interface RoomPlayer {
  id: string; // userId or guestSessionId
  username: string;
  socketId: string;
  isGuest: boolean;
}

export interface Room {
  code: string;
  status: RoomStatus;
  host: RoomPlayer;
  guest: RoomPlayer | null;
  createdAt: number;
}

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Unambiguous chars
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export class RoomManager {
  async createRoom(host: RoomPlayer): Promise<Room> {
    let code: string;
    let attempts = 0;

    // Generate unique room code
    do {
      code = generateRoomCode();
      attempts++;
      if (attempts > 10) throw new Error("Failed to generate unique room code");
    } while (await redis.exists(KEYS.room(code)));

    const room: Room = {
      code,
      status: "waiting",
      host,
      guest: null,
      createdAt: Date.now(),
    };

    await Promise.all([
      redis.set(KEYS.room(code), JSON.stringify(room), { ex: ROOM_TTL_SECONDS }),
      redis.set(KEYS.playerRoom(host.id), code, { ex: ROOM_TTL_SECONDS }),
    ]);

    return room;
  }

  async joinRoom(code: string, guest: RoomPlayer): Promise<Room> {
    const raw = await redis.get<string>(KEYS.room(code));
    if (!raw) throw new Error("Room not found");

    const room: Room = JSON.parse(raw) as Room;

    if (room.status !== "waiting") {
      throw new Error("Room is not accepting players");
    }

    if (room.guest !== null) {
      throw new Error("Room is full");
    }

    if (room.host.id === guest.id) {
      throw new Error("Cannot join your own room");
    }

    room.guest = guest;
    room.status = "placement";

    await Promise.all([
      redis.set(KEYS.room(code), JSON.stringify(room), { ex: ROOM_TTL_SECONDS }),
      redis.set(KEYS.playerRoom(guest.id), code, { ex: ROOM_TTL_SECONDS }),
    ]);

    return room;
  }

  async getRoom(code: string): Promise<Room | null> {
    const raw = await redis.get<string>(KEYS.room(code));
    if (!raw) return null;
    return JSON.parse(raw) as Room;
  }

  async updateRoom(room: Room): Promise<void> {
    await redis.set(KEYS.room(room.code), JSON.stringify(room), { ex: ROOM_TTL_SECONDS });
  }

  async leaveRoom(code: string, playerId: string): Promise<Room | null> {
    const room = await this.getRoom(code);
    if (!room) return null;

    const isHost = room.host.id === playerId;
    const isGuest = room.guest?.id === playerId;

    if (!isHost && !isGuest) return room;

    // Delete player→room mapping
    await redis.del(KEYS.playerRoom(playerId));

    if (isHost) {
      // If host leaves, destroy room (guest will be notified via socket event)
      if (room.guest) {
        await redis.del(KEYS.playerRoom(room.guest.id));
      }
      await redis.del(KEYS.room(code));
      return null;
    }

    // Guest leaves: revert to waiting
    room.guest = null;
    room.status = "waiting";
    await this.updateRoom(room);
    return room;
  }

  async getPlayerRoom(playerId: string): Promise<string | null> {
    return redis.get<string>(KEYS.playerRoom(playerId));
  }
}
