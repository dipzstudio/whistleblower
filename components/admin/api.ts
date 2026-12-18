// Calls from the admin portal to the Worker. The portal keeps its own sign-in (separate from a member's), in this browser only.
import { API } from "@/lib/api";

const KEY = "wba_admin_token";
export const adminToken = (): string | null => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const setAdminToken = (t: string | null) => { try { if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY); } catch {} };

export type Res = { ok: boolean; status: number; data: any };

export async function call(path: string, body?: unknown): Promise<Res> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const t = adminToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  try {
    const r = await fetch(API + path, { method: body !== undefined ? "POST" : "GET", headers, body: body !== undefined ? JSON.stringify(body) : undefined });
    let data: any = {};
    try { data = await r.json(); } catch {}
    if (r.status === 401 && path !== "/api/auth/login") window.dispatchEvent(new Event("wba-admin-out"));
    return { ok: r.ok && data.ok !== false, status: r.status, data };
  } catch {
    return { ok: false, status: 0, data: {} };
  }
}
export const API_BASE = API;

export type Me = { name: string; email: string; role: "admin" | "superadmin" };
