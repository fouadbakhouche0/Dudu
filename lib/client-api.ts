export type ApiResult = { ok: boolean; error?: string; [k: string]: unknown };

export async function postJson(url: string, body: unknown): Promise<ApiResult> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => null)) as ApiResult | null;
    if (!data) return { ok: false, error: "server_error" };
    return data;
  } catch {
    return { ok: false, error: "network_error" };
  }
}
