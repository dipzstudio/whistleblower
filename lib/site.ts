"use client";
// Content that staff edit in the admin portal (Site content). The pages are static, so the browser fetches it once
// (kept for 5 minutes in this tab) and swaps it in. If nothing is saved or the request fails, the built-in text stays.
import { useEffect, useState } from "react";
import { api } from "./api";
import { PHONE, EMAIL, type Lang } from "./i18n";

export type L3 = Partial<Record<Lang, string>>;
export type Site = {
  banner?: { enabled?: boolean; text?: L3; link?: string };
  contact?: { phone?: string; email?: string; whatsapp?: string; hours?: L3 };
  donate?: { amounts?: number[]; note?: L3 };
  stories?: { title?: L3; body?: L3; image?: string }[];
  faq?: { q?: L3; a?: L3 }[];
  chat_fallback?: L3;
};

export const contact = { phone: PHONE, email: EMAIL };
const KEY = "wba_site";
let data: Site = {};
let pending: Promise<Site> | null = null;

function apply() {
  contact.phone = data.contact?.phone?.trim() || PHONE;
  contact.email = data.contact?.email?.trim() || EMAIL;
}
function peek(): Site {
  try { const c = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (c && Date.now() - c.t < 300_000 && c.d) { data = c.d; apply(); } } catch {}
  return data;
}
export function loadSite(): Promise<Site> {
  if (!pending) {
    peek();
    pending = api("/api/settings").then((r) => {
      if (r.ok) { data = r.data; apply(); try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: data })); } catch {} }
      return data;
    });
  }
  return pending;
}
export function useSite(): Site {
  const [s, setS] = useState<Site>({});
  useEffect(() => { let on = true; setS(peek()); loadSite().then((d) => { if (on) setS({ ...d }); }); return () => { on = false; }; }, []);
  return s;
}

export const tx = (v: L3 | undefined, lang: Lang) => String(v?.[lang] || v?.en || "").trim();
// The built-in texts contain the placeholder phone number and email; swap in the saved ones.
export const live = (text: string) => text.split(PHONE).join(contact.phone).split(EMAIL).join(contact.email);
