"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { api } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import { t3, rupees } from "@/lib/t3";
import CampaignView, { type Campaign } from "./CampaignView";

type Payment = { code: string; amount: number; frequency: string; purpose: string; status: string; created_at: string; payer: string; campaign: { code: string; title: string; beneficiary: string } | null };

// One payment page for everything: /pay/?c=CODE is either a fundraiser (pick an amount) or one specific payment (amount already set).
export default function PayView({ lang }: { lang: Lang }) {
  const t = t3(lang);
  const [d, setD] = useState<{ kind: "fundraiser"; campaign: Campaign } | { kind: "payment"; payment: Payment } | null>(null);
  const [state, setState] = useState<"load" | "ok" | "none" | "err">("load");
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("c") || "";
    if (!code) { setState("none"); return; }
    api("/api/pay?c=" + encodeURIComponent(code)).then((r) => {
      if (r.ok) { setD(r.data); setState("ok"); } else setState(r.status === 404 ? "none" : "err");
    });
  }, []);

  if (state === "load") return <section className="band"><div className="wrap"><p className="small">{t("Loading…", "লোড হচ্ছে…", "लोड हो रहा है…")}</p></div></section>;
  if (state !== "ok" || !d) return (
    <section className="band"><div className="wrap">
      <h1 style={{ fontSize: "clamp(2rem,4vw,3rem)" }}>{state === "err" ? t("We could not load this page.", "এই পাতা লোড করা গেল না।", "यह पेज लोड नहीं हो सका।") : t("We could not find this payment page.", "এই পেমেন্টের পাতা খুঁজে পাওয়া গেল না।", "यह पेमेंट पेज नहीं मिला।")}</h1>
      <p>{t("The link may be wrong or the page may have been removed.", "লিংকটি ভুল হতে পারে, অথবা পাতাটি সরানো হয়েছে।", "हो सकता है लिंक गलत हो या पेज हटा दिया गया हो।")}</p>
      <Link className="btn" href={`/${lang}/donate/`}>{t("Donate", "দান করুন", "दान करें")}</Link>
    </div></section>
  );
  return d.kind === "fundraiser" ? <CampaignView lang={lang} c={d.campaign} /> : <PaymentView lang={lang} p={d.payment} />;
}

function PaymentView({ lang, p }: { lang: Lang; p: Payment }) {
  const t = t3(lang);
  const [qr, setQr] = useState("");
  const [msg, setMsg] = useState("");
  const [qmsg, setQmsg] = useState("");   // feedback for the buttons under the QR, shown right beside them
  const timer = useRef<number | undefined>(undefined);
  const url = typeof window === "undefined" ? "" : `${window.location.origin}/${lang}/pay/?c=${p.code}`;
  useEffect(() => {
    document.title = t("Payment", "পেমেন্ট", "पेमेंट") + " · Whistle Blower Association";
    QRCode.toDataURL(`${window.location.origin}/${lang}/pay/?c=${p.code}`, { width: 520, margin: 1, errorCorrectionLevel: "M", color: { dark: "#1b3a38", light: "#ffffff" } }).then(setQr).catch(() => {});
  }, [p.code, lang, t]);
  const say = (m: string) => { setMsg(m); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setMsg(""), 5000); };
  const fmt = (s: string) => new Date(s).toLocaleDateString(lang === "bn" ? "bn-IN" : lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });
  const paid = p.status === "received";
  const purpose = p.campaign ? p.campaign.title : ({ general: t("Wherever it is needed most", "যেখানে সবচেয়ে বেশি দরকার", "जहाँ सबसे ज़्यादा ज़रूरत हो"), shelter: t("Shelter", "আশ্রয়", "आश्रय"), health: t("Healthcare", "স্বাস্থ্যসেবা", "स्वास्थ्य सेवा"), food: t("Food", "খাবার", "भोजन"), education: t("Education", "শিক্ষা", "शिक्षा"), festival: t("Festival giving", "উৎসবে দান", "त्योहार पर दान") } as Record<string, string>)[p.purpose] || p.purpose;

  function payNow() {
    // Gateway hook: when a payment gateway is connected, start the checkout for p.code here.
    say(t("Online payment is not switched on yet. This page and its QR code stay valid, so you can pay here as soon as it is ready.", "অনলাইন পেমেন্ট এখনও চালু হয়নি। এই পাতা ও QR কোড বৈধ থাকবে, চালু হলেই এখানে থেকে দিতে পারবেন।", "ऑनलाइन पेमेंट अभी चालू नहीं हुआ है। यह पेज और QR कोड वैध रहेंगे, चालू होते ही यहीं से दे सकेंगे।"));
  }
  const sayQ = (m: string) => { setQmsg(m); window.setTimeout(() => setQmsg(""), 4000); };
  async function copy() { try { await navigator.clipboard.writeText(url); sayQ(t("Link copied.", "লিংক কপি হয়েছে।", "लिंक कॉपी हो गया।")); } catch { sayQ(t("Could not copy. Please copy it by hand.", "কপি করা গেল না। নিজে কপি করুন।", "कॉपी नहीं हो सका। कृपया खुद कॉपी करें।")); } }
  function download() { const a = document.createElement("a"); a.href = qr; a.download = `payment-${p.code}.png`; document.body.appendChild(a); a.click(); a.remove(); sayQ(t("QR image saved.", "QR ছবি সেভ হয়েছে।", "QR इमेज सेव हो गई।")); }

  return (
    <section className="band">
      <div className="wrap pm">
        <p className="kicker">{t("Payment", "পেমেন্ট", "पेमेंट")}</p>
        <div className="pm-card">
          <div className="pm-top">
            <div>
              <p className="small" style={{ margin: 0 }}>{t("Amount", "অঙ্ক", "राशि")}</p>
              <p className="pm-amt">{rupees(p.amount)}</p>
            </div>
            {paid ? <span className="chipx ok">{t("Paid", "পেমেন্ট হয়েছে", "भुगतान हो गया")}</span> : <span className="chipx wait">{t("Waiting for payment", "পেমেন্টের অপেক্ষায়", "भुगतान की प्रतीक्षा")}</span>}
          </div>
          <dl className="pm-dl">
            <div><dt>{t("For", "কীসের জন্য", "किसलिए")}</dt><dd>{purpose}</dd></div>
            {p.campaign && <div><dt>{t("Fundraiser for", "তহবিল যাঁর জন্য", "फ़ंडरेज़र किसके लिए")}</dt><dd><Link href={`/${lang}/pay/?c=${p.campaign.code}`}>{p.campaign.beneficiary}</Link></dd></div>}
            <div><dt>{t("Type", "ধরন", "प्रकार")}</dt><dd>{p.frequency === "monthly" ? t("Every month", "প্রতি মাসে", "हर महीने") : t("One time", "একবার", "एक बार")}</dd></div>
            {p.payer && <div><dt>{t("From", "প্রদানকারী", "देने वाले")}</dt><dd>{p.payer}</dd></div>}
            <div><dt>{t("Created", "তৈরি", "बनाया गया")}</dt><dd>{fmt(p.created_at)}</dd></div>
            <div><dt>{t("Reference", "রেফারেন্স", "संदर्भ")}</dt><dd><code>{p.code.toUpperCase()}</code></dd></div>
          </dl>
          {!paid && <button type="button" className="btn donate wide" onClick={payNow}>{t("Pay ", "পেমেন্ট করুন ", "भुगतान करें ")}{rupees(p.amount)}</button>}
          <p className="sk-msg" role="status" aria-live="polite">{msg}</p>
          <p className="small">{t("We never ask for your card number, UPI PIN or OTP by phone or message.", "আমরা কখনও ফোন বা মেসেজে আপনার কার্ড নম্বর, UPI পিন বা OTP চাই না।", "हम कभी फ़ोन या संदेश पर आपका कार्ड नंबर, UPI पिन या OTP नहीं माँगते।")}</p>
        </div>
        <div className="pm-card pm-qr">
          {qr ? <img src={qr} alt={t("QR code of this payment page", "এই পেমেন্ট পাতার QR কোড", "इस पेमेंट पेज का QR कोड")} width="240" height="240" /> : <div className="sk-ph" />}
          <p><b>{t("Scan to pay from your phone", "ফোন থেকে পেমেন্ট করতে স্ক্যান করুন", "फ़ोन से भुगतान के लिए स्कैन करें")}</b><br /><span className="small">{t("Open this exact payment page on any phone.", "যেকোনো ফোনে এই পেমেন্টের পাতাটিই খুলুন।", "किसी भी फ़ोन पर यही पेमेंट पेज खोलें।")}</span></p>
          <div className="sk-act" style={{ justifyContent: "center" }}>
            <button type="button" className="btn line sm" onClick={copy}>{t("Copy link", "লিংক কপি", "लिंक कॉपी")}</button>
            <button type="button" className="btn line sm" onClick={download} disabled={!qr}>{t("Download QR", "QR ডাউনলোড", "QR डाउनलोड")}</button>
          </div>
          <p className="sk-msg" role="status" aria-live="polite">{qmsg}</p>
          <p className="small sk-url">{url.replace(/^https?:\/\//, "")}</p>
        </div>
        <p className="small"><Link href={`/${lang}/account/#donations`}>{t("See all my payments →", "আমার সব পেমেন্ট দেখুন →", "मेरे सभी पेमेंट देखें →")}</Link></p>
      </div>
    </section>
  );
}
