import { and, count, eq, gte, lt } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { rateLimits } from "@/db/schema";

export function ok(data: Record<string, unknown> = {}, status = 200) {
  return NextResponse.json({ ok: true, ...data }, { status });
}
export function fail(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/**
 * CSRF defence for cookie-authenticated JSON endpoints:
 *  1) cookies are SameSite=Lax + HttpOnly,
 *  2) body must be application/json (cannot be sent by a plain cross-site <form>),
 *  3) when an Origin header exists it must match the site's host.
 */
export function checkRequest(req: Request): boolean {
  const ct = req.headers.get("content-type") ?? "";
  if (req.method !== "GET" && !ct.includes("application/json")) return false;
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const oh = new URL(origin).host;
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    const extra = (process.env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    return oh === host || extra.some((e) => e === origin || e === oh);
  } catch {
    return false;
  }
}

export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json();
    return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Records an attempt and returns false when the limit for the window is exceeded. */
export async function rateLimit(key: string, limit: number, windowSec: number): Promise<boolean> {
  const since = new Date(Date.now() - windowSec * 1000);
  const [row] = await db
    .select({ n: count() })
    .from(rateLimits)
    .where(and(eq(rateLimits.key, key), gte(rateLimits.createdAt, since)));
  if ((row?.n ?? 0) >= limit) return false;
  await db.insert(rateLimits).values({ key });
  if (Math.random() < 0.02) {
    await db.delete(rateLimits).where(lt(rateLimits.createdAt, new Date(Date.now() - 86_400_000)));
  }
  return true;
}

export async function getOrigin(): Promise<string> {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function isSecureRequest(): Promise<boolean> {
  const h = await headers();
  return (h.get("x-forwarded-proto") ?? "").split(",")[0] === "https" || process.env.COOKIE_SECURE === "true";
}
