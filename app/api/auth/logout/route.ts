import { destroySession } from "@/lib/auth";
import { checkRequest, fail, ok } from "@/lib/security";

export async function POST(req: Request) {
  if (!checkRequest(req)) return fail("bad_request", 403);
  await destroySession();
  return ok({ redirect: "/" });
}
