// Shared validators. They return an error code (translated on the client) or null.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const clean = (v: unknown, max = 500): string =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "";

export function vName(v: string) {
  return v.length >= 2 && v.length <= 80 ? null : "invalid_name";
}
export function vEmail(v: string) {
  return v.length <= 254 && EMAIL_RE.test(v) ? null : "invalid_email";
}
export function vPassword(v: unknown) {
  return typeof v === "string" && v.length >= 8 && v.length <= 200 ? null : "weak_password";
}

/** Algerian numbers: +213 / 00213 / 0 followed by 8–9 digits. Returns normalized "+213…" or null. */
export function normalizePhone(raw: string): string | null {
  const s = raw.replace(/[\s.\-()]/g, "");
  const m = /^(?:\+213|00213|0)([1-9]\d{7,8})$/.exec(s);
  return m ? `+213${m[1]}` : null;
}
