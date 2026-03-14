import type { Socket } from "socket.io";
import type { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData } from "@arcade-hub/types";
import { verifyToken } from "../auth/verifyToken.js";

type ArcadeSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

/**
 * Socket.IO middleware that validates authentication on connection.
 * Accepts either a Supabase JWT (authenticated users) or a guestSessionId (guests).
 */
export async function socketAuthMiddleware(
  socket: ArcadeSocket,
  next: (err?: Error) => void,
): Promise<void> {
  try {
    const { token, guestSessionId } = socket.handshake.auth as {
      token?: string;
      guestSessionId?: string;
    };

    if (token) {
      // Authenticated user
      const { userId, email } = await verifyToken(token);
      socket.data.userId = userId;
      socket.data.guestSessionId = null;
      socket.data.username = email?.split("@")[0] ?? `user_${userId.slice(0, 8)}`;
      socket.data.roomCode = null;
      next();
    } else if (guestSessionId && typeof guestSessionId === "string" && guestSessionId.length > 0) {
      // Guest user
      socket.data.userId = null;
      socket.data.guestSessionId = guestSessionId;
      socket.data.username = `guest_${guestSessionId.slice(0, 8)}`;
      socket.data.roomCode = null;
      next();
    } else {
      next(new Error("Authentication required: provide token or guestSessionId"));
    }
  } catch (error) {
    next(error instanceof Error ? error : new Error("Authentication failed"));
  }
}
