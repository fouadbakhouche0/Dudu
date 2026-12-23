import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "DuduLuxe",
  robots: { index: false },
  referrer: "no-referrer", // keep the reset token out of Referer headers
};

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <AuthForm mode="reset" token={token ?? ""} />;
}
