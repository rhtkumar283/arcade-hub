import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage({
  searchParams,
}: {
  searchParams: { redirect?: string };
}) {
  return <LoginForm redirectTo={searchParams.redirect} />;
}
