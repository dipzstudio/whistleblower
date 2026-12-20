"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import { t3, rupees, catName } from "@/lib/t3";
import ShareKit from "./ShareKit";

export type Campaign = { code: string; category: string; title: string; beneficiary: string; relation: string | null; goal: number; story: string; place: string | null; status: string; verified: boolean; ends_on: string | null; created_at: string; owner: string; raised: number; donors: number };

export const daysLeft = (iso: string | null) => (iso ? Math.max(0, Math.ceil((new Date(iso + "T23:59:59").getTime() - Date.now()) / 864e5)) : null);

export function Progress({ raised, goal }: { raised: number; goal: number }) {
  const pct = Math.min(100, Math.round((raised / Math.max(goal, 1)) * 100));
  return <div className="pg" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><b style={{ width: `${Math.max(pct, raised > 0 ? 3 : 0)}%` }} /></div>;
}

export default function CampaignView({ lang }: { lang: Lang }) {
  const t = t3(lang);
  const [c, setC] = useState<Campaign | null>(null);
  const [state, setState] = useState<"load" | "ok" | "none" | "err">("load");

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("c") || "";
    if (!code) { setState("none"); return; }
    api("/api/campaign?c=" + encodeURIComponent(code)).then((r) => {
      if (r.ok) { setC(r.data.campaign); setState("ok"); document.title = r.data.campaign.title + " · Whistle Blower Association"; }
      else setState(r.status === 404 ? "none" : "err");
    });
  }, []);

  if (state === "load") return <section className="band"><div className="wrap"><p className="small">{t("Loading…", "লোড হচ্ছে…", "लोड हो रहा है…")}</p></div></section>;
  if (state !== "ok" || !c) return (
    <section className="band"><div className="wrap">
      <h1 style={{ fontSize: "clamp(2rem,4vw,3rem)" }}>{state === "err" ? t("We could not load this page.", "এই পাতা লোড করা গেল না।", "यह पेज लोड नहीं हो सका।") : t("We could not find this fundraiser.", "এই তহবিলটি খুঁজে পাওয়া গেল না।", "यह फ़ंडरेज़र नहीं मिला।")}</h1>
      <p>{t("The link may be wrong or the fundraiser may have been removed.", "লিংকটি ভুল হতে পারে, অথবা তহবিলটি সরানো হয়েছে।", "हो सकता है लिंक गलत हो या फ़ंडरेज़र हटा दिया गया हो।")}</p>
      <Link className="btn" href={`/${lang}/fundraise/`}>{t("Start a fundraiser", "তহবিল শুরু করুন", "फ़ंडरेज़र शुरू करें")}</Link>
    </div></section>
  );

  const left = daysLeft(c.ends_on);
  const ended = c.status !== "active" || left === 0;
  const fmt = (s: string) => new Date(s).toLocaleDateString(lang === "bn" ? "bn-IN" : lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });
  return (
    <section className="band">
      <div className="wrap split cv">
        <div className="c-7">
          <p className="kicker">{catName(lang, c.category)}</p>
          <h1 style={{ fontSize: "clamp(1.9rem,4vw,3.1rem)" }}>{c.title}</h1>
          <p className="cv-by">
            {c.verified
              ? <span className="chipx ok"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{t("Verified by Whistle Blower Association", "হুইসেল ব্লোয়ার অ্যাসোসিয়েশন দ্বারা যাচাইকৃত", "व्हिसल ब्लोअर एसोसिएशन द्वारा सत्यापित")}</span>
              : <span className="chipx wait">{t("Verification in progress", "যাচাই চলছে", "जाँच जारी है")}</span>}
            {c.owner && <span>{t("Started by ", "শুরু করেছেন ", "शुरू किया: ")}<b>{c.owner}</b></span>}
            {c.place && <span>{c.place}</span>}
          </p>
          {!c.verified && <p className="note">{t("Our team has not finished checking this case yet. Please give with care, and only to people you trust.", "আমাদের দল এই ঘটনাটির যাচাই এখনও শেষ করেনি। সাবধানে দিন, আর শুধু ভরসার মানুষকেই দিন।", "हमारी टीम ने इस मामले की जाँच अभी पूरी नहीं की है। सावधानी से दें, और केवल भरोसेमंद लोगों को।")}</p>}
          <h2 style={{ fontSize: "1.3rem", marginTop: "1.6rem" }}>{t("For ", "যাঁর জন্য: ", "किसके लिए: ")}{c.beneficiary}</h2>
          <p className="cv-story">{c.story}</p>
          <p className="small">{t("Started on ", "শুরু: ", "शुरू: ")}{fmt(c.created_at)}</p>
        </div>
        <aside className="c-5 cv-side">
          <div className="cv-card">
            <p className="cv-raised"><b>{rupees(c.raised)}</b> <span>{t("raised of ", "উঠেছে, লক্ষ্য ", "जुटा, लक्ष्य ")}{rupees(c.goal)}</span></p>
            <Progress raised={c.raised} goal={c.goal} />
            <p className="small cv-meta">{c.donors} {t(c.donors === 1 ? "donor" : "donors", "জন দাতা", "दानदाता")}{left !== null ? ` · ${left > 0 ? t(`${left} days left`, `আর ${left} দিন`, `${left} दिन बाकी`) : t("ended", "শেষ", "समाप्त")}` : ""}</p>
            {ended
              ? <p className="msg" style={{ color: "var(--muted)" }}>{t("This fundraiser is not taking donations right now.", "এই তহবিল এখন দান নিচ্ছে না।", "यह फ़ंडरेज़र अभी दान नहीं ले रहा।")}</p>
              : <Link className="btn donate wide" href={`/${lang}/donate/?c=${c.code}`}>{t("Donate to this fundraiser", "এই তহবিলে দান করুন", "इस फ़ंडरेज़र में दान करें")}</Link>}
            <p className="small" style={{ marginTop: ".8rem" }}>{t("You will be asked to sign in before you give, so your receipt and history are saved.", "দেওয়ার আগে লগ ইন করতে হবে, যাতে আপনার রসিদ ও ইতিহাস সংরক্ষিত থাকে।", "देने से पहले साइन इन करना होगा, ताकि आपकी रसीद और इतिहास सुरक्षित रहे।")}</p>
          </div>
          <div className="cv-card">
            <ShareKit lang={lang} camp={c} compact />
          </div>
        </aside>
      </div>
    </section>
  );
}
