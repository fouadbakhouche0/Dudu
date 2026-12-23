import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getOrigin, isSecureRequest } from "@/lib/security";

// Optional. Needs FACEBOOK_APP_ID + FACEBOOK_APP_SECRET (server-side) and the
// redirect URI `<site>/api/auth/facebook/callback` registered in the Meta app.
export async function GET() {
  const appId = process.env.FACEBOOK_APP_ID;
  if (!appId || !process.env.FACEBOOK_APP_SECRET) return new NextResponse("Not configured", { status: 404 });
  const origin = await getOrigin();
  const state = randomBytes(16).toString("hex");
  const url = new URL("https://www.facebook.com/v19.0/dialog/oauth");
  url.searchParams.set("client_id", appId);
  url.searchParams.set("redirect_uri", `${origin}/api/auth/facebook/callback`);
  url.searchParams.set("state", state);
  url.searchParams.set("scope", "email,public_profile");
  const res = NextResponse.redirect(url);
  res.cookies.set("dl_fb_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: await isSecureRequest(),
    path: "/",
    maxAge: 600,
  });
  return res;
}
