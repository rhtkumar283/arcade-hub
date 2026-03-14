import { Redis } from "@upstash/redis";

export const redis = new Redis({
  url: process.env["UPSTASH_REDIS_REST_URL"] ?? "",
  token: process.env["UPSTASH_REDIS_REST_TOKEN"] ?? "",
});

// Key helpers
export const KEYS = {
  room: (code: string) => `room:${code}`,
  playerRoom: (userId: string) => `player:${userId}:room`,
} as const;

export const ROOM_TTL_SECONDS = 7200; // 2 hours
