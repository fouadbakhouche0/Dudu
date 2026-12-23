import fs from "node:fs";
import path from "node:path";

/** Returns "/relative/path" if the file exists in /public, otherwise null. */
export function publicAsset(rel: string): string | null {
  if (!rel) return null;
  try {
    return fs.existsSync(path.join(process.cwd(), "public", rel)) ? `/${rel}` : null;
  } catch {
    return null;
  }
}
