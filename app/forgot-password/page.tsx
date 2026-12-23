import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "DuduLuxe", robots: { index: false } };

export default function ForgotPasswordPage() {
  return <AuthForm mode="forgot" />;
}
