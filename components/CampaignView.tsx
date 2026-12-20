"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, getToken } from "@/lib/api";
import { useSite } from "@/lib/site";
import type { Lang } from "@/lib/i18n";
import { t3, rupees, catName } from "@/lib/t3";
import ShareKit from "./ShareKit";

export type Campaign = { code: string; category: string; title: string; beneficiary: string; relation: string | null; goal: number; story: string; place: string | null; status: string; verified: boolean; ends_on: string | null; created_at: string; owner: string; raised: number; donors: number };

// Whole calendar days from today to the end date (a fundraiser set for 60 days shows 60 on its first day). 0 = last day, below 0 = over.
export const daysLeft = (iso: string | null) => {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const now = new Date();
  return Math.round((new Date(y, m - 1, d).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 864e5);
};
export const leftText = (t: (en: string, bn: string, hi: string) => string, left: number) =>
  left > 1 ? t(`${left} days left`, `আর ${left} দিন`, `${left} दिन बाकी`) : left === 1 ? t("1 day left", "আর ১ দিন", "1 दिन बाकी") : left === 0 ? t("last day", "শেষ দিন", "आख़िरी दिन") : t("ended", "শেষ", "समाप्त");

export function Progress({ raised, goal }: { raised: number; goal: number }) {
  const pct = Math.min(100, Math.round((raised / Math.max(goal, 1)) * 100));
  return <div className="pg" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><b style={{ width: `${Math.max(pct, raised > 0 ? 3 : 0)}%` }} /></div>;
}

// Sign in / sign up link that returns to this exact payment page with the chosen amount.
const back = (lang: Lang, code: string, amount: number, kind: "login" | "signup") =>
  `/${lang}/${kind}/?next=${encodeURIComponent(`/${lang}/pay/?c=${code}${amount >= 10 ? "&a=" + amount : ""}`)}`;

export default function CampaignView({ lang, c }: { lang: Lang; c: Campaign }) {
  const t = t3(lang);
  const site = useSite().donate;
  const opts = (site?.amounts?.length ? site.amounts : [500, 1500, 5000]).map(String);
  const [amount, setAmount] = useState("");
  const [custom, setCustom] = useState("");
  const [needLogin, setNeedLogin] = useState(false);
  const [mine, setMine] = useState(false);   // true when the signed-in visitor started this fundraiser (only they can edit the share message)
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { if (!getToken()) return; api("/api/campaigns/mine").then((r) => { if (r.ok) setMine(r.data.rows.some((x: { code: string }) => x.code === c.code)); }); }, [c.code]);
  useEffect(() => { document.title = c.title + " · Whistle Blower Association"; }, [c.title]);
  // Coming back from sign-in: the chosen amount is in the link (?a=5000), so nothing has to be picked again.
  useEffect(() => {
    const a = new URLSearchParams(window.location.search).get("a");
    if (a && Number(a) >= 10) { if (opts.includes(a)) setAmount(a); else { setAmount("other"); setCustom(a); } return; }
    setAmount((x) => x || opts[Math.min(1, opts.length - 1)]);
    /* eslint-disable-next-line */
  }, [opts.join(",")]);
  const value = amount === "other" ? Math.round(Number(custom)) : Number(amount);

  // Every gift gets its own payment page (its own code and QR). The payment itself is switched on later with a gateway.
  async function pay() {
    if (!(value >= 10)) { setErr(t("Enter an amount of ₹10 or more", "₹১০ বা তার বেশি অঙ্ক লিখুন", "₹10 या उससे अधिक राशि लिखें")); return; }
    setErr("");
    if (!getToken()) { setNeedLogin(true); return; }   // not signed in: offer sign in / sign up, then come back to this same page
    setBusy(true);
    const r = await api("/api/donate", { amount: value, frequency: "once", campaign: c.code });
    if (r.ok && r.data.code) { window.location.href = `/${lang}/pay/?c=${r.data.code}`; return; }
    setBusy(false);
    if (r.status === 401) setNeedLogin(true);
    setErr(r.status === 401 ? t("Your sign-in expired. Please sign in again.", "লগ ইন-এর মেয়াদ শেষ। আবার লগ ইন করুন।", "आपका साइन-इन समाप्त हो गया। फिर से साइन इन करें।") : t("Sorry, something went wrong. Please try again.", "দুঃখিত, কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।", "क्षमा करें, कुछ गड़बड़ हुई। फिर कोशिश करें।"));
  }

  const left = daysLeft(c.ends_on);
  const ended = c.status !== "active" || (left !== null && left < 0);
  const fmt = (s: string) => new Date(s).toLocaleDateString(lang === "bn" ? "bn-IN" : lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });
  return (
    <section className="band cvx">
      <div className="wrap cvx-grid">
        <header className="cvx-head">
          <p className="kicker">{catName(lang, c.category)}</p>
          <h1>{c.title}</h1>
          <p className="cv-by">
            {c.verified
              ? <span className="chipx ok"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>{t("Verified by Whistle Blower Association", "হুইসেল ব্লোয়ার অ্যাসোসিয়েশন দ্বারা যাচাইকৃত", "व्हिसल ब्लोअर एसोसिएशन द्वारा सत्यापित")}</span>
              : <span className="chipx wait">{t("Verification in progress", "যাচাই চলছে", "जाँच जारी है")}</span>}
            {c.place && <span className="cvx-place"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>{c.place}</span>}
            <span>{t("Started ", "শুরু: ", "शुरू: ")}{fmt(c.created_at)}</span>
          </p>
        </header>

        <article className="cvx-story cv-card">
          {c.owner && (
            <div className="cvx-org">
              <span className="cvx-av" aria-hidden="true">{c.owner.trim().charAt(0).toUpperCase()}</span>
              <div><small>{t("Organiser", "আয়োজক", "आयोजक")}</small><b>{c.owner}</b></div>
              {mine && <Link className="chipx ok" href={`/${lang}/account/#fundraisers`}>{t("This is your fundraiser · Manage", "এটি আপনার তহবিল · সামলান", "यह आपका फ़ंडरेज़र है · प्रबंधन")}</Link>}
            </div>
          )}
          {!c.verified && <p className="note">{t("Our team has not finished checking this case yet. Please give with care, and only to people you trust.", "আমাদের দল এই ঘটনাটির যাচাই এখনও শেষ করেনি। সাবধানে দিন, আর শুধু ভরসার মানুষকেই দিন।", "हमारी टीम ने इस मामले की जाँच अभी पूरी नहीं की है। सावधानी से दें, और केवल भरोसेमंद लोगों को।")}</p>}
          <h2>{t("For ", "যাঁর জন্য: ", "किसके लिए: ")}{c.beneficiary}</h2>
          <p className="cv-story">{c.story}</p>
        </article>

        <div className="cvx-don cv-card">
          <p className="cv-raised"><b>{rupees(c.raised)}</b> <span>{t("raised of ", "উঠেছে, লক্ষ্য ", "जुटा, लक्ष्य ")}{rupees(c.goal)}</span></p>
          <Progress raised={c.raised} goal={c.goal} />
          <ul className="cvx-stats">
            <li><b>{c.donors}</b><span>{t(c.donors === 1 ? "donor" : "donors", "জন দাতা", "दानदाता")}</span></li>
            <li><b>{Math.min(100, Math.round((c.raised / Math.max(c.goal, 1)) * 100))}%</b><span>{t("funded", "পূরণ", "पूरा")}</span></li>
            {left !== null && <li><b>{left >= 0 ? left : "—"}</b><span>{left > 0 ? t("days left", "দিন বাকি", "दिन बाकी") : leftText(t, left)}</span></li>}
          </ul>
            {ended
              ? <p className="msg" style={{ color: "var(--muted)" }}>{t("This fundraiser is not taking donations right now.", "এই তহবিল এখন দান নিচ্ছে না।", "यह फ़ंडरेज़र अभी दान नहीं ले रहा।")}</p>
              : (
                <div className="cv-pay">
                  <p className="cv-pay-h">{t("Choose an amount", "অঙ্ক বেছে নিন", "राशि चुनें")}</p>
                  <div className="fr-quick">
                    {[...opts, "other"].map((v) => (<button type="button" key={v} className={amount === v ? "on" : ""} onClick={() => setAmount(v)}>{v === "other" ? t("Other", "অন্য", "अन्य") : "₹" + Number(v).toLocaleString("en-IN")}</button>))}
                  </div>
                  {amount === "other" && <div className="field" style={{ marginTop: ".8rem" }}><label htmlFor="cv-amt">{t("Your amount (₹)", "আপনার অঙ্ক (₹)", "आपकी राशि (₹)")}</label><input id="cv-amt" type="number" inputMode="numeric" min={10} value={custom} onChange={(e) => setCustom(e.target.value)} /></div>}
                  <button type="button" className="btn donate wide" style={{ marginTop: "1rem" }} disabled={busy} onClick={pay}>{busy ? t("Creating your payment page…", "পেমেন্টের পাতা তৈরি হচ্ছে…", "पेमेंट पेज बन रहा है…") : t("Donate", "দান করুন", "दान करें") + (value >= 10 ? ` ₹${value.toLocaleString("en-IN")}` : "")}</button>
                  {needLogin && (
                    <div className="cv-login" role="group" aria-label={t("Sign in to continue", "এগোতে লগ ইন করুন", "आगे बढ़ने के लिए साइन इन करें")}>
                      <p><b>{t("Please sign in to donate", "দান করতে লগ ইন করুন", "दान के लिए साइन इन करें")}</b><br /><span className="small">{t("You will come straight back to this page.", "লগ ইন করেই আপনি এই পাতায় ফিরে আসবেন।", "साइन इन के बाद आप सीधे इसी पेज पर लौट आएँगे।")}</span></p>
                      <div className="gate-b" style={{ margin: 0 }}>
                        <Link className="btn" href={back(lang, c.code, value, "login")}>{t("Sign in", "লগ ইন", "साइन इन")}</Link>
                        <Link className="btn line" href={back(lang, c.code, value, "signup")}>{t("Create account", "অ্যাকাউন্ট খুলুন", "खाता बनाएँ")}</Link>
                      </div>
                    </div>
                  )}
                  {err && <p className="msg err" role="alert">{err}</p>}
                </div>
              )}
          <p className="small cvx-fine">{t("A free account keeps your receipt and history. After you donate you get your own payment page with a QR code.", "বিনামূল্যের অ্যাকাউন্টে রসিদ ও ইতিহাস থাকে। দানের পর আপনি QR কোডসহ নিজের পেমেন্টের পাতা পাবেন।", "मुफ़्त खाते में रसीद और इतिहास रहता है। दान के बाद आपको QR कोड वाला अपना पेमेंट पेज मिलेगा।")}</p>
        </div>

        <div className="cvx-share">
          <ShareKit lang={lang} camp={c} editable={mine} />
        </div>
      </div>
    </section>
  );
}
