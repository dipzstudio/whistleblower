"use client";
import { tr } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { api, getToken, setToken } from "@/lib/api";
import LogoutButton from "./LogoutButton";
import type { Lang } from "@/lib/i18n";

type Me = { user: { name: string; email: string; phone: string | null; role: string }; donations: { id: number; amount: number; frequency: string; status: string; created_at: string }[] };

export default function AccountView({ lang }: { lang: Lang }) {
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<"load" | "ok" | "err">("load");

  useEffect(() => {
    if (!getToken()) { window.location.replace(`/${lang}/login/`); return; }
    api("/api/me").then((r) => {
      if (r.status === 401) { setToken(null); window.location.replace(`/${lang}/login/`); }
      else if (r.ok) { setMe(r.data); setState("ok"); }
      else setState("err");
    });
  }, [lang]);

  const fmt = (s: string) => new Date(s).toLocaleDateString(lang === "bn" ? "bn-IN" : lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });

  if (state === "load") return <section className="band"><div className="wrap"><p className="small">{t("Loading…", "লোড হচ্ছে…")}</p></div></section>;
  if (state === "err" || !me) return <section className="band"><div className="wrap"><p>{t("We could not load your account. Please try again in a moment.", "আপনার অ্যাকাউন্ট লোড করা গেল না। একটু পরে আবার চেষ্টা করুন।")}</p></div></section>;

  const u = me.user;
  return (
    <section className="band">
      <div className="wrap split">
        <div className="c-4">
          <p className="kicker">{t("My account", "আমার অ্যাকাউন্ট")}</p>
          <h1 style={{ fontSize: "clamp(2rem,4vw,3rem)" }}>{t("Hello, ", "নমস্কার, ")}{u.name.split(" ")[0]}.</h1>
          <p>{u.email}{u.phone ? <><br />{u.phone}</> : null}</p>
          <p className="small">{t("Editing your details is coming. For changes, contact us.", "তথ্য নিজে বদলানোর সুবিধা আসছে। বদলাতে চাইলে আমাদের জানান।")}</p>
          <LogoutButton label={t("Sign out", "লগ আউট")} to={`/${lang}/`} />
        </div>
        <div className="c-8">
          <h2>{t("Your donations", "আপনার দান")}</h2>
          {me.donations.length === 0 ? (
            <p>{t("Nothing yet.", "এখনও কিছু নেই।")} <a href={`/${lang}/donate/`}>{t("Make a first gift →", "প্রথম দান করুন →")}</a></p>
          ) : (
            <ul className="rows">
              {me.donations.map((g) => (
                <li key={g.id} style={{ gridTemplateColumns: "140px 1fr auto" }}>
                  <span>{fmt(g.created_at)}</span>
                  <span>₹{g.amount.toLocaleString("en-IN")} · {g.frequency === "monthly" ? t("monthly", "মাসিক") : t("one time", "একবার")}</span>
                  <span className="small">{g.status === "test" ? t("draft pledge", "খসড়া প্রতিশ্রুতি") : g.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
