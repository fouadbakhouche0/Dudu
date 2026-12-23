import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, roleForNewUser } from "@/lib/auth";
import { getOrigin } from "@/lib/security";

export async function GET(req: Request) {
  const appId = process.env.FACEBOOK_APP_ID;
  const secret = process.env.FACEBOOK_APP_SECRET;
  const origin = await getOrigin();
  const back = (q: string) => NextResponse.redirect(`${origin}/login?${q}`);
  if (!appId || !secret) return new NextResponse("Not configured", { status: 404 });

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const store = await cookies();
  const expected = store.get("dl_fb_state")?.value;
  store.delete("dl_fb_state");
  if (!code || !state || !expected || state !== expected) return back("error=oauth");

  try {
    const tokenUrl = new URL("https://graph.facebook.com/v19.0/oauth/access_token");
    tokenUrl.searchParams.set("client_id", appId);
    tokenUrl.searchParams.set("client_secret", secret);
    tokenUrl.searchParams.set("redirect_uri", `${origin}/api/auth/facebook/callback`);
    tokenUrl.searchParams.set("code", code);
    const tokenRes = await fetch(tokenUrl);
    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) return back("error=oauth");

    const meRes = await fetch(
      `https://graph.facebook.com/v19.0/me?fields=id,name,email&access_token=${encodeURIComponent(tokenJson.access_token)}`,
    );
    const me = (await meRes.json()) as { id?: string; name?: string; email?: string };
    if (!me.id || !me.email) return back("error=oauth_email");

    const email = me.email.toLowerCase();
    let [user] = await db.select().from(users).where(eq(users.facebookId, me.id)).limit(1);
    if (!user) {
      [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (user) {
        await db.update(users).set({ facebookId: me.id }).where(eq(users.id, user.id));
      } else {
        [user] = await db
          .insert(users)
          .values({ email, name: me.name ?? email, facebookId: me.id, role: await roleForNewUser(email) })
          .returning();
      }
    }
    await createSession(user.id);
    return NextResponse.redirect(`${origin}${user.role === "admin" ? "/admin" : "/account"}`);
  } catch {
    return back("error=oauth");
  }
}
