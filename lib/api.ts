// Client for the Cloudflare Worker backend. The Worker talks to Supabase; the browser never does.
export const API = (process.env.NEXT_PUBLIC_API_URL || "https://whistleblower.dipzstudio.workers.dev").replace(/\/$/, "");

const TOKEN = "wba_token";
export const getToken = (): string | null => {
  try { return localStorage.getItem(TOKEN); } catch { return null; }
};
export const setToken = (t: string | null) => {
  try { if (t) localStorage.setItem(TOKEN, t); else localStorage.removeItem(TOKEN); } catch {}
  window.dispatchEvent(new Event("wba-auth"));
};

export async function api(path: string, body?: unknown, method?: string): Promise<{ ok: boolean; status: number; data: any }> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  try {
    const r = await fetch(API + path, { method: method ?? (body !== undefined ? "POST" : "GET"), headers, body: body !== undefined ? JSON.stringify(body) : undefined });
    let data: any = {};
    try { data = await r.json(); } catch {}
    return { ok: r.ok && data.ok !== false, status: r.status, data };
  } catch {
    return { ok: false, status: 0, data: {} };
  }
}
