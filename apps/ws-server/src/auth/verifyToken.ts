import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env["SUPABASE_URL"] ?? "",
  process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? "",
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

export interface VerifiedUser {
  userId: string;
  email: string | undefined;
}

/**
 * Verifies a Supabase JWT and returns the user info.
 * Throws if the token is invalid or expired.
 */
export async function verifyToken(token: string): Promise<VerifiedUser> {
  const { data, error } = await supabaseAdmin.auth.getUser(token);

  if (error ?? !data.user) {
    throw new Error(`Invalid token: ${error?.message ?? "user not found"}`);
  }

  return {
    userId: data.user.id,
    email: data.user.email,
  };
}
