"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, getToken } from "@/lib/api";
import { useSite } from "@/lib/site";
import { loginHref } from "./AuthGuard";
import type { Lang } from "@/lib/i18n";
import { t3, rupees, catName } from "@/lib/t3";
import ShareKit from "./ShareKit";

export type Campaign = { code: string; category: string; title: string; beneficiary: string; relation: string | null; goal: number; story: string; place: string | null; status: string; verified: boolean; ends_on: string | null; created_at: string; owner: string; raised: number; donors: number };

export const daysLeft = (iso: string | null) => (iso ? Math.max(0, Math.ceil((new Date(iso + "T23:59:59").getTime() - Date.now()) / 864e5)) : null);

export function Progress({ raised, goal }: { raised: number; goal: number }) {
  const pct = Math.min(100, Math.round((raised / Math.max(goal, 1)) * 100));
  return <div className="pg" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><b style={{ width: `${Math.max(pct, raised > 0 ? 3 : 0)}%` }} /></div>;
}

export default function CampaignView({ lang, c }: { lang: Lang; c: Campaign }) {
  const t = t3(lang);
  const site = useSite().donate;
  const opts = (site?.amounts?.length ? site.amounts : [500, 1500, 5000]).map(String);
  const [amount, setAmount] = useState("");
  const [custom, setCustom] = useState("");
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { document.title = c.title + " · Whistle Blower Association"; }, [c.title]);
  useEffect(() => { const sync = () => setSignedIn(!!getToken()); sync(); window.addEventListener("wba-auth", sync); return () => window.removeEventListener("wba-auth", sync); }, []);
  useEffect(() => { setAmount((a) => a || opts[Math.min(1, opts.length - 1)]); /* eslint-disable-next-line */ }, [opts.join(",")]);
  const value = amount === "other" ? Math.round(Number(custom)) : Number(amount);

  // Every gift gets its own payment page (its own code and QR). The payment itself is switched on later with a gateway.
  async function pay() {
    if (!(value >= 10)) { setErr(t("Enter an amount of ₹10 or more", "₹১০ বা তার বেশি অঙ্ক লিখুন", "₹10 या उससे अधिक राशि लिखें")); return; }
    setErr(""); setBusy(true);
    const r = await api("/api/donate", { amount: value, frequency: "once", campaign: c.code });
    if (r.ok && r.data.code) { window.location.href = `/${lang}/pay/?c=${r.data.code}`; return; }
    setBusy(false);
    setErr(r.status === 401 ? t("Your sign-in expired. Please sign in again.", "লগ ইন-এর মেয়াদ শেষ। আবার লগ ইন করুন।", "आपका साइन-इन समाप्त हो गया। फिर से साइन इन करें।") : t("Sorry, something went wrong. Please try again.", "দুঃখিত, কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।", "क्षमा करें, कुछ गड़बड़ हुई। फिर कोशिश करें।"));
  }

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
              : (
                <div className="cv-pay">
                  <p className="cv-pay-h">{t("Choose an amount", "অঙ্ক বেছে নিন", "राशि चुनें")}</p>
                  <div className="fr-quick">
                    {[...opts, "other"].map((v) => (<button type="button" key={v} className={amount === v ? "on" : ""} onClick={() => setAmount(v)}>{v === "other" ? t("Other", "অন্য", "अन्य") : "₹" + Number(v).toLocaleString("en-IN")}</button>))}
                  </div>
                  {amount === "other" && <div className="field" style={{ marginTop: ".8rem" }}><label htmlFor="cv-amt">{t("Your amount (₹)", "আপনার অঙ্ক (₹)", "आपकी राशि (₹)")}</label><input id="cv-amt" type="number" inputMode="numeric" min={10} value={custom} onChange={(e) => setCustom(e.target.value)} /></div>}
                  {signedIn === false
                    ? <Link className="btn donate wide" href={loginHref(lang)} style={{ marginTop: "1rem", textAlign: "center" }}>{t("Sign in to donate", "দান করতে লগ ইন করুন", "दान के लिए साइन इन करें")}</Link>
                    : <button type="button" className="btn donate wide" style={{ marginTop: "1rem" }} disabled={busy || signedIn === null} onClick={pay}>{busy ? t("Creating your payment page…", "পেমেন্টের পাতা তৈরি হচ্ছে…", "पेमेंट पेज बन रहा है…") : t("Continue to payment", "পেমেন্টে এগিয়ে যান", "पेमेंट पर आगे बढ़ें") + (value >= 10 ? ` · ₹${value.toLocaleString("en-IN")}` : "")}</button>}
                  {err && <p className="msg err" role="alert">{err}</p>}
                </div>
              )}
            <p className="small" style={{ marginTop: ".8rem" }}>{t("You need a free account to give, so your receipt and history are saved. You get your own payment page with a QR code.", "দিতে বিনামূল্যের অ্যাকাউন্ট লাগে, যাতে রসিদ ও ইতিহাস সংরক্ষিত থাকে। আপনি QR কোডসহ নিজের পেমেন্টের পাতা পাবেন।", "देने के लिए मुफ़्त खाता चाहिए, ताकि रसीद और इतिहास सुरक्षित रहे। आपको QR कोड के साथ अपना पेमेंट पेज मिलेगा।")}</p>
          </div>
          <div className="cv-card">
            <ShareKit lang={lang} camp={c} compact />
          </div>
        </aside>
      </div>
    </section>
  );
}
