"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api, getToken, setToken } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import { t3, rupees, catName } from "@/lib/t3";
import { makeReceipt, makeStatement, saveBlob, fyOf, fyLabel, receiptNo } from "@/lib/receipt";
import LogoutButton from "./LogoutButton";
import ShareKit, { makeCard, campUrl } from "./ShareKit";
import { Progress, daysLeft, leftText } from "./CampaignView";

type Gift = { id: number; amount: number; frequency: string; status: string; created_at: string; paid_at: string | null; campaign_id: number | null; purpose: string; code: string | null; campaigns?: { title?: string } | null };
type Me = { user: { name: string; email: string; phone: string | null; role: string; pan?: string | null; address?: string | null; created_at?: string }; donations: Gift[]; requests: { id: number; type: string; status: string; created_at: string }[] };
type Fr = { code: string; category: string; title: string; beneficiary: string; goal: number; status: string; verified: boolean; ends_on: string | null; created_at: string; raised: number; donors: number; card_url?: string | null };
type Tab = "overview" | "fundraisers" | "donations" | "requests" | "profile";
const TABS: Tab[] = ["overview", "fundraisers", "donations", "requests", "profile"];

const I = ({ d }: { d: string }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const ICON: Record<Tab, string> = {
  overview: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  fundraisers: "M12 21s-7-4.4-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.6-9.5 9-9.5 9z",
  donations: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  requests: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
  profile: "M20 21a8 8 0 0 0-16 0M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
};

export default function AccountView({ lang }: { lang: Lang }) {
  const t = t3(lang);
  const [me, setMe] = useState<Me | null>(null);
  const [frs, setFrs] = useState<Fr[]>([]);
  const [state, setState] = useState<"load" | "ok" | "err">("load");
  const [tab, setTab] = useState<Tab>("overview");
  const [share, setShare] = useState("");
  const [cardBusy, setCardBusy] = useState("");
  const [cardMsg, setCardMsg] = useState("");
  const [fy, setFy] = useState<number | null>(null);
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const flash = (m: string) => { setNote(m); setTimeout(() => setNote(""), 5000); };

  // Draws the preview card (title + QR) in the browser and saves it, so shared links show it on Facebook, X and WhatsApp.
  async function makePreview(f: Fr) {
    setCardBusy(f.code); setCardMsg("");
    try {
      const blob = await makeCard(campUrl(f.code, lang), f, lang);
      const b64 = await new Promise<string>((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1] || ""); fr.readAsDataURL(blob); });
      const r = await api("/api/campaigns/card", { code: f.code, data: b64 });
      if (!r.ok) throw new Error("save");
      setFrs((x) => x.map((y) => (y.code === f.code ? { ...y, card_url: r.data.card_url } : y)));
      setCardMsg(t("Preview card created. Shared links now show your QR card.", "প্রিভিউ কার্ড তৈরি হয়েছে। এখন শেয়ার করা লিংকে আপনার QR কার্ড দেখাবে।", "प्रीव्यू कार्ड बन गया। अब शेयर किए गए लिंक पर आपका QR कार्ड दिखेगा।"));
    } catch { setCardMsg(t("Could not create the preview card. Please try again.", "প্রিভিউ কার্ড তৈরি করা গেল না। আবার চেষ্টা করুন।", "प्रीव्यू कार्ड नहीं बन सका। फिर कोशिश करें।")); }
    setCardBusy("");
    setTimeout(() => setCardMsg(""), 5000);
  }

  const load = () => Promise.all([api("/api/me"), api("/api/campaigns/mine")]).then(([a, b]) => {
    if (a.status === 401) { setToken(null); window.location.replace(`/${lang}/login/?next=${encodeURIComponent(`/${lang}/account/`)}`); return; }
    if (a.ok) { setMe(a.data); setFrs(b.ok ? b.data.rows : []); setState("ok"); } else setState("err");
  });
  useEffect(() => {
    if (!getToken()) { window.location.replace(`/${lang}/login/?next=${encodeURIComponent(`/${lang}/account/`)}`); return; }
    const h = window.location.hash.replace("#", "") as Tab;
    if (TABS.includes(h)) setTab(h);
    load(); /* eslint-disable-next-line */
  }, [lang]);
  const pick = (x: Tab) => { setTab(x); history.replaceState(null, "", "#" + x); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const loc = lang === "bn" ? "bn-IN" : lang === "hi" ? "hi-IN" : "en-IN";
  const fmt = (s: string) => new Date(s).toLocaleDateString(loc, { day: "numeric", month: "short", year: "numeric" });

  const paid = useMemo(() => (me?.donations || []).filter((d) => d.status === "received"), [me]);
  const years = useMemo(() => Array.from(new Set(paid.map((d) => fyOf(d.paid_at || d.created_at)))).sort((a, b) => b - a), [paid]);
  const curFy = fy ?? years[0] ?? fyOf(new Date().toISOString());

  if (state === "load") return <section className="band"><div className="wrap"><p className="small">{t("Loading…", "লোড হচ্ছে…", "लोड हो रहा है…")}</p></div></section>;
  if (state === "err" || !me) return <section className="band"><div className="wrap"><p>{t("We could not load your account. Please try again in a moment.", "আপনার অ্যাকাউন্ট লোড করা গেল না। একটু পরে আবার চেষ্টা করুন।", "आपका खाता लोड नहीं हो सका। थोड़ी देर बाद फिर कोशिश करें।")}</p></div></section>;

  const u = me.user;
  const given = paid.reduce((a, d) => a + d.amount, 0);
  const raised = frs.reduce((a, f) => a + f.raised, 0);
  const yearRows = paid.filter((d) => fyOf(d.paid_at || d.created_at) === curFy);
  const yearTotal = yearRows.reduce((a, d) => a + d.amount, 0);
  const initials = u.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  async function setStatus(f: Fr, status: "closed" | "active") {
    const r = await api("/api/campaigns/status", { code: f.code, status });
    if (r.ok) setFrs((x) => x.map((y) => (y.code === f.code ? { ...y, status } : y)));
  }

  // Receipts are drawn in the browser from the donor's saved details and the association's receipt details (set in the admin portal).
  async function receipt(g: Gift) {
    if (!g.code) return;
    setBusy(g.code);
    const r = await api(`/api/receipt?c=${g.code}`);
    if (r.ok) {
      const blob = await makeReceipt(r.data.gift, r.data.donor, r.data.org, lang);
      saveBlob(blob, `receipt-${receiptNo(g.code, g.paid_at || g.created_at).replace(/\//g, "-")}.pdf`);
    } else flash(r.data?.error === "not_paid" ? t("A receipt is ready once the payment is confirmed.", "পেমেন্ট নিশ্চিত হলে রসিদ পাওয়া যাবে।", "भुगतान की पुष्टि होने पर रसीद मिलेगी।") : t("Could not make the receipt. Please try again.", "রসিদ তৈরি করা গেল না। আবার চেষ্টা করুন।", "रसीद नहीं बन सकी। फिर कोशिश करें।"));
    setBusy("");
  }
  async function statement() {
    setBusy("fy");
    const r = await api(`/api/statement?fy=${curFy}`);
    if (r.ok) saveBlob(await makeStatement(curFy, r.data.rows, r.data.donor, r.data.org, lang), `donations-FY${fyLabel(curFy)}.pdf`);
    else flash(t("Could not make the statement. Please try again.", "বিবরণী তৈরি করা গেল না। আবার চেষ্টা করুন।", "विवरण नहीं बन सका। फिर कोशिश करें।"));
    setBusy("");
  }

  const statusChip = (f: Fr) => f.status === "closed" ? <span className="chipx">{t("Closed", "বন্ধ", "बंद")}</span>
    : f.status === "paused" ? <span className="chipx wait">{t("Paused by our team", "আমাদের দল থামিয়েছে", "हमारी टीम ने रोका")}</span>
    : f.status === "rejected" ? <span className="chipx">{t("Not approved", "অনুমোদিত নয়", "स्वीकृत नहीं")}</span>
    : f.verified ? <span className="chipx ok">{t("Verified", "যাচাইকৃত", "सत्यापित")}</span>
    : <span className="chipx wait">{t("Verification in progress", "যাচাই চলছে", "जाँच जारी है")}</span>;
  const giftChip = (g: Gift) => g.status === "received" ? <span className="chipx ok">{t("Paid", "পেমেন্ট হয়েছে", "भुगतान हुआ")}</span>
    : g.status === "pending" ? <span className="chipx wait">{t("Waiting for payment", "পেমেন্টের অপেক্ষায়", "भुगतान की प्रतीक्षा")}</span>
    : <span className="chipx">{g.status === "test" ? t("Draft", "খসড়া", "ड्राफ़्ट") : g.status}</span>;
  const reqName = (k: string) => ({ help: t("Help request", "সাহায্যের অনুরোধ", "मदद का अनुरोध"), contact: t("Message to us", "আমাদের বার্তা", "हमें संदेश"), volunteer: t("Volunteer sign-up", "স্বেচ্ছাসেবক আবেদন", "स्वयंसेवक आवेदन"), fundraise: t("Fundraise request", "তহবিলের অনুরোধ", "फ़ंडरेज़ अनुरोध"), festival: t("Festival drive", "উৎসব কর্মসূচি", "त्योहार अभियान"), adopt: t("Adoption enquiry", "দত্তকের জিজ্ঞাসা", "गोद लेने की पूछताछ") } as Record<string, string>)[k] || k;
  const reqChip = (s: string) => s === "new" ? <span className="chipx wait">{t("Received", "পেয়েছি", "प्राप्त")}</span> : s === "done" ? <span className="chipx ok">{t("Done", "সম্পন্ন", "पूरा")}</span> : <span className="chipx">{t("Being looked at", "দেখা হচ্ছে", "देखा जा रहा है")}</span>;
  const towards = (g: Gift) => g.campaigns?.title || (g.campaign_id ? t("A fundraiser", "একটি তহবিল", "एक फ़ंडरेज़र") : t("General giving", "সাধারণ দান", "सामान्य दान"));

  const label: Record<Tab, string> = {
    overview: t("Overview", "সারসংক্ষেপ", "सारांश"),
    fundraisers: t("Fundraisers", "তহবিল", "फ़ंडरेज़र"),
    donations: t("Donations", "দান", "दान"),
    requests: t("Requests", "অনুরোধ", "अनुरोध"),
    profile: t("Profile", "প্রোফাইল", "प्रोफ़ाइल"),
  };
  const count: Record<Tab, number | null> = { overview: null, fundraisers: frs.length, donations: me.donations.length, requests: me.requests.length, profile: null };

  const GiftRow = ({ g }: { g: Gift }) => (
    <li className="ax-gift">
      <div className="ax-gift-main">
        <b>{rupees(g.amount)}</b>
        <span className="small">{towards(g)} · {fmt(g.paid_at || g.created_at)}{g.frequency === "monthly" ? " · " + t("monthly", "মাসিক", "मासिक") : ""}</span>
      </div>
      <div className="ax-gift-act">
        {giftChip(g)}
        {g.status === "received" && g.code && <button className="btn sm" disabled={busy === g.code} onClick={() => receipt(g)}>{busy === g.code ? t("Preparing…", "তৈরি হচ্ছে…", "बन रही है…") : t("Receipt (PDF)", "রসিদ (PDF)", "रसीद (PDF)")}</button>}
        {g.status === "pending" && g.code && <Link className="btn donate sm" href={`/${lang}/pay/?c=${g.code}`}>{t("Pay now", "এখন দিন", "अभी दें")}</Link>}
      </div>
    </li>
  );

  const checklist = [
    { ok: !!u.phone, text: t("Add your phone number", "ফোন নম্বর যোগ করুন", "फ़ोन नंबर जोड़ें"), to: "profile" as Tab },
    { ok: !!u.pan && !!u.address, text: t("Add PAN and address for your tax receipts", "কর-রসিদের জন্য PAN ও ঠিকানা যোগ করুন", "कर रसीद के लिए PAN और पता जोड़ें"), to: "profile" as Tab },
    { ok: me.donations.length > 0, text: t("Make your first gift", "প্রথম দান করুন", "पहला दान करें"), href: `/${lang}/donate/` },
    { ok: frs.length > 0, text: t("Start a fundraiser for someone in need", "প্রয়োজনে থাকা কারও জন্য তহবিল শুরু করুন", "ज़रूरतमंद के लिए फ़ंडरेज़र शुरू करें"), href: `/${lang}/fundraise/start/` },
  ];
  const todo = checklist.filter((c) => !c.ok);

  return (
    <section className="band">
      <div className="wrap ax">
        <aside className="ax-side">
          <div className="ax-me">
            <span className="ax-av" aria-hidden="true">{initials || "•"}</span>
            <div><b>{u.name}</b><small>{u.email}</small></div>
          </div>
          <nav className="ax-nav" aria-label={t("My account", "আমার অ্যাকাউন্ট", "मेरा खाता")} role="tablist">
            {TABS.map((k) => (
              <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => pick(k)}>
                <I d={ICON[k]} /><span>{label[k]}</span>{count[k] ? <em>{count[k]}</em> : null}
              </button>
            ))}
          </nav>
          <div className="ax-side-foot"><LogoutButton label={t("Sign out", "লগ আউট", "साइन आउट")} to={`/${lang}/`} /></div>
        </aside>

        <div className="ax-main">
          {note && <p className="ax-note" role="status">{note}</p>}

          {tab === "overview" && (
            <>
              <div className="ax-hero">
                <div>
                  <p className="kicker" style={{ color: "#bfe3dc" }}>{t("My account", "আমার অ্যাকাউন্ট", "मेरा खाता")}</p>
                  <h1>{t("Hello, ", "নমস্কার, ", "नमस्ते, ")}{u.name.split(" ")[0]}.</h1>
                  <p>{t("Everything you give, raise and ask for is here, with receipts you can download.", "আপনার দেওয়া, তোলা আর চাওয়া সবকিছু এখানে, সঙ্গে ডাউনলোডযোগ্য রসিদ।", "आपका दिया, जुटाया और माँगा सब यहाँ है, डाउनलोड होने वाली रसीदों के साथ।")}</p>
                </div>
                <div className="ax-hero-cta">
                  <Link className="btn donate" href={`/${lang}/fundraise/start/`}>{t("Start a fundraiser", "তহবিল শুরু করুন", "फ़ंडरेज़र शुरू करें")}</Link>
                  <Link className="btn light" href={`/${lang}/donate/`}>{t("Donate", "দান করুন", "दान करें")}</Link>
                </div>
              </div>

              <ul className="ax-stats">
                <li><b>{rupees(given)}</b><span>{t("Given so far", "এ পর্যন্ত দান", "अब तक दिया")}</span></li>
                <li><b>{paid.length}</b><span>{t("Confirmed gifts", "নিশ্চিত দান", "पुष्ट दान")}</span></li>
                <li><b>{rupees(raised)}</b><span>{t("Raised for others", "অন্যদের জন্য তোলা", "दूसरों के लिए जुटाया")}</span></li>
                <li><b>{frs.filter((f) => f.status === "active").length}</b><span>{t("Active fundraisers", "চালু তহবিল", "चालू फ़ंडरेज़र")}</span></li>
              </ul>

              <div className="ax-grid">
                <div className="ax-card">
                  <h2>{t("Recent gifts", "সাম্প্রতিক দান", "हाल के दान")}</h2>
                  {me.donations.length === 0
                    ? <p className="small">{t("No gifts yet.", "এখনও কোনো দান নেই।", "अभी कोई दान नहीं।")} <Link href={`/${lang}/donate/`}>{t("Make a first gift →", "প্রথম দান করুন →", "पहला दान करें →")}</Link></p>
                    : <ul className="ax-list">{me.donations.slice(0, 3).map((g) => <GiftRow key={g.id} g={g} />)}</ul>}
                  {me.donations.length > 3 && <button className="ax-more" onClick={() => pick("donations")}>{t("See all donations →", "সব দান দেখুন →", "सभी दान देखें →")}</button>}
                </div>
                <div className="ax-card">
                  <h2>{todo.length ? t("Next steps", "পরের ধাপ", "अगले क़दम") : t("You are all set", "সবকিছু তৈরি", "सब तैयार है")}</h2>
                  <ul className="ax-check">
                    {checklist.map((c, i) => (
                      <li key={i} className={c.ok ? "done" : ""}>
                        <span className="ax-tick" aria-hidden="true">{c.ok ? "✓" : ""}</span>
                        {c.ok ? <span>{c.text}</span> : c.href ? <Link href={c.href}>{c.text}</Link> : <button onClick={() => pick(c.to!)}>{c.text}</button>}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {frs.length > 0 && (
                <div className="ax-card" style={{ marginTop: "1rem" }}>
                  <h2>{t("Your fundraisers", "আপনার তহবিল", "आपके फ़ंडरेज़र")}</h2>
                  <ul className="ax-list">
                    {frs.slice(0, 3).map((f) => (
                      <li key={f.code} className="ax-fr-mini">
                        <div><Link href={`/${lang}/pay/?c=${f.code}`}><b>{f.title}</b></Link><span className="small">{rupees(f.raised)} {t("of", "/", "/")} {rupees(f.goal)}</span></div>
                        <Progress raised={f.raised} goal={f.goal} />
                      </li>
                    ))}
                  </ul>
                  <button className="ax-more" onClick={() => pick("fundraisers")}>{t("Manage fundraisers →", "তহবিল সামলান →", "फ़ंडरेज़र सँभालें →")}</button>
                </div>
              )}
            </>
          )}

          {tab === "fundraisers" && (
            <>
              <div className="ax-head"><h1>{t("My fundraisers", "আমার তহবিল", "मेरे फ़ंडरेज़र")}</h1><Link className="btn donate sm" href={`/${lang}/fundraise/start/`}>{t("+ New fundraiser", "+ নতুন তহবিল", "+ नया फ़ंडरेज़र")}</Link></div>
              {frs.length === 0 ? (
                <div className="ac-empty">
                  <h3>{t("You have not started a fundraiser yet.", "আপনি এখনও কোনো তহবিল শুরু করেননি।", "आपने अभी कोई फ़ंडरेज़र शुरू नहीं किया।")}</h3>
                  <p>{t("Tell a story, get a QR code and share it. It takes about five minutes.", "একটি কাহিনি বলুন, QR কোড নিন আর শেয়ার করুন। পাঁচ মিনিটের মতো লাগে।", "एक कहानी बताएँ, QR कोड पाएँ और शेयर करें। लगभग पाँच मिनट लगते हैं।")}</p>
                  <Link className="btn donate" href={`/${lang}/fundraise/start/`}>{t("Start a fundraiser", "তহবিল শুরু করুন", "फ़ंडरेज़र शुरू करें")}</Link>
                </div>
              ) : (
                <ul className="ac-list">
                  {frs.map((f) => {
                    const left = daysLeft(f.ends_on);
                    return (
                      <li key={f.code} className="ac-card">
                        <div className="ac-card-h"><div><p className="small" style={{ margin: 0 }}>{catName(lang, f.category)} · {fmt(f.created_at)}</p><h3><Link href={`/${lang}/pay/?c=${f.code}`}>{f.title}</Link></h3></div>{statusChip(f)}</div>
                        <Progress raised={f.raised} goal={f.goal} />
                        <p className="small ac-meta"><b>{rupees(f.raised)}</b> {t("of", "/", "/")} {rupees(f.goal)} · {f.donors} {t(f.donors === 1 ? "donor" : "donors", "জন দাতা", "दानदाता")}{left !== null && f.status === "active" ? ` · ${leftText(t, left)}` : ""}</p>
                        <div className="ac-act">
                          {f.status === "active" && <button className="btn sm" onClick={() => setShare(share === f.code ? "" : f.code)}>{share === f.code ? t("Hide QR and share", "QR ও শেয়ার লুকান", "QR और शेयर छिपाएँ") : t("QR and share", "QR ও শেয়ার", "QR और शेयर")}</button>}
                          <Link className="btn line sm" href={`/${lang}/pay/?c=${f.code}`}>{t("Open page", "পাতা খুলুন", "पेज खोलें")}</Link>
                          {f.status === "active" && <button className="btn line sm" onClick={() => { if (confirm(t("End this fundraiser? People will no longer be able to donate.", "এই তহবিল বন্ধ করবেন? আর কেউ দান করতে পারবেন না।", "यह फ़ंडरेज़र बंद करें? लोग दान नहीं कर पाएँगे।"))) setStatus(f, "closed"); }}>{t("End fundraiser", "তহবিল বন্ধ করুন", "फ़ंडरेज़र बंद करें")}</button>}
                          {f.status === "closed" && <button className="btn line sm" onClick={() => setStatus(f, "active")}>{t("Reopen", "আবার খুলুন", "फिर से खोलें")}</button>}
                        </div>
                        {share === f.code && (
                          <div className="ac-share">
                            <div className={`ac-card-prev${f.card_url ? " ok" : ""}`}>
                              {f.card_url
                                ? <><img src={f.card_url} alt="" width="160" height="84" /><span>{t("Preview card is ready. This is what Facebook, X and WhatsApp show for your link.", "প্রিভিউ কার্ড তৈরি। ফেসবুক, X ও হোয়াটসঅ্যাপে আপনার লিংকে এটাই দেখাবে।", "प्रीव्यू कार्ड तैयार है। फ़ेसबुक, X और व्हाट्सऐप पर आपके लिंक के साथ यही दिखेगा।")}</span><button className="btn line sm" disabled={cardBusy === f.code} onClick={() => makePreview(f)}>{t("Refresh card", "কার্ড নতুন করুন", "कार्ड रीफ़्रेश करें")}</button></>
                                : <><span>{t("Your shared link still shows the website’s default picture. Create a preview card with your QR code.", "আপনার শেয়ার করা লিংকে এখনও ওয়েবসাইটের সাধারণ ছবি দেখাচ্ছে। QR কোডসহ প্রিভিউ কার্ড তৈরি করুন।", "आपका शेयर किया लिंक अभी वेबसाइट की सामान्य तस्वीर दिखाता है। QR कोड वाला प्रीव्यू कार्ड बनाएँ।")}</span><button className="btn sm" disabled={cardBusy === f.code} onClick={() => makePreview(f)}>{cardBusy === f.code ? t("Creating…", "তৈরি হচ্ছে…", "बन रहा है…") : t("Create preview card", "প্রিভিউ কার্ড তৈরি করুন", "प्रीव्यू कार्ड बनाएँ")}</button></>}
                            </div>
                            {cardMsg && <p className="sk-msg" role="status">{cardMsg}</p>}
                            <ShareKit lang={lang} camp={f} editable />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}

          {tab === "donations" && (
            <>
              <div className="ax-head"><h1>{t("My donations", "আমার দান", "मेरे दान")}</h1><Link className="btn donate sm" href={`/${lang}/donate/`}>{t("+ Give", "+ দান করুন", "+ दान करें")}</Link></div>

              <div className="ax-tax">
                <div>
                  <p className="kicker">{t("Tax receipts", "কর-রসিদ", "कर रसीदें")}</p>
                  <div className="ax-fy" role="group" aria-label={t("Financial year", "অর্থবর্ষ", "वित्तीय वर्ष")}>
                    {(years.length ? years : [curFy]).map((y) => <button key={y} className={y === curFy ? "on" : ""} onClick={() => setFy(y)}>FY {fyLabel(y)}</button>)}
                  </div>
                  <p className="ax-tax-sum"><b>{rupees(yearTotal)}</b> <span className="small">{t(`in ${yearRows.length} confirmed ${yearRows.length === 1 ? "gift" : "gifts"}`, `${yearRows.length}টি নিশ্চিত দানে`, `${yearRows.length} पुष्ट दान में`)}</span></p>
                  {(!u.pan || !u.address) && <p className="small ax-tax-tip">{t("Add your PAN and address so they print on the receipt.", "রসিদে ছাপার জন্য PAN ও ঠিকানা যোগ করুন।", "रसीद पर छापने के लिए PAN और पता जोड़ें।")} <button className="ax-link" onClick={() => pick("profile")}>{t("Add now →", "এখনই যোগ করুন →", "अभी जोड़ें →")}</button></p>}
                </div>
                <button className="btn" disabled={busy === "fy" || yearRows.length === 0} onClick={statement}>{busy === "fy" ? t("Preparing…", "তৈরি হচ্ছে…", "बन रहा है…") : t("Download year statement", "বছরের বিবরণী নামান", "वर्ष का विवरण डाउनलोड करें")}</button>
              </div>

              {me.donations.length === 0 ? (
                <div className="ac-empty"><h3>{t("No gifts yet.", "এখনও কোনো দান নেই।", "अभी कोई दान नहीं।")}</h3><p><Link href={`/${lang}/donate/`}>{t("Make a first gift →", "প্রথম দান করুন →", "पहला दान करें →")}</Link></p></div>
              ) : (
                <ul className="ax-list ax-card">{me.donations.map((g) => <GiftRow key={g.id} g={g} />)}</ul>
              )}
              <p className="small ax-fine">{t("A receipt appears once a payment is confirmed. Tax deduction (80G) applies only when the association’s approval is printed on it, and only under the old tax regime.", "পেমেন্ট নিশ্চিত হলে রসিদ পাওয়া যায়। রসিদে সংস্থার অনুমোদন ছাপা থাকলে তবেই ৮০জি ছাড় প্রযোজ্য, আর তা শুধু পুরোনো কর ব্যবস্থায়।", "भुगतान की पुष्टि के बाद रसीद मिलती है। 80G कटौती तभी लागू है जब रसीद पर संस्था का अनुमोदन छपा हो, और केवल पुरानी कर व्यवस्था में।")}</p>
            </>
          )}

          {tab === "requests" && (
            <>
              <div className="ax-head"><h1>{t("My requests", "আমার অনুরোধ", "मेरे अनुरोध")}</h1><Link className="btn line sm" href={`/${lang}/get-help/`}>{t("Ask for support", "সাহায্য চান", "सहायता माँगें")}</Link></div>
              {me.requests.length === 0 ? (
                <div className="ac-empty"><h3>{t("No requests yet.", "এখনও কোনো অনুরোধ নেই।", "अभी कोई अनुरोध नहीं।")}</h3><p>{t("When you ask us for help or send a message while signed in, it is listed here.", "লগ ইন থাকা অবস্থায় সাহায্য চাইলে বা বার্তা পাঠালে তা এখানে দেখা যাবে।", "साइन इन रहते हुए मदद माँगने या संदेश भेजने पर वह यहाँ दिखेगा।")}</p></div>
              ) : (
                <ul className="ax-list ax-card">
                  {me.requests.map((r) => (<li key={r.id} className="ax-gift"><div className="ax-gift-main"><b className="ax-req">{reqName(r.type)}</b><span className="small">{fmt(r.created_at)}</span></div><div className="ax-gift-act">{reqChip(r.status)}</div></li>))}
                </ul>
              )}
            </>
          )}

          {tab === "profile" && <Profile lang={lang} me={me} onSaved={(p) => setMe({ ...me, user: { ...me.user, ...p } })} />}
        </div>
      </div>
    </section>
  );
}

function Profile({ lang, me, onSaved }: { lang: Lang; me: Me; onSaved: (p: { name: string; phone: string; pan: string; address: string }) => void }) {
  const t = t3(lang);
  const [name, setName] = useState(me.user.name);
  const [phone, setPhone] = useState(me.user.phone || "");
  const [pan, setPan] = useState(me.user.pan || "");
  const [address, setAddress] = useState(me.user.address || "");
  const [cur, setCur] = useState(""); const [nw, setNw] = useState("");
  const [m1, setM1] = useState(""); const [m2, setM2] = useState("");
  const note = (set: (s: string) => void, s: string) => { set(s); setTimeout(() => set(""), 5000); };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return note(setM1, t("Please enter your name.", "আপনার নাম লিখুন।", "कृपया अपना नाम लिखें।"));
    const p = pan.trim().toUpperCase();
    if (p && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(p)) return note(setM1, t("PAN looks wrong. It has 10 characters, like ABCDE1234F.", "PAN ঠিক নয়। এতে ১০টি অক্ষর থাকে, যেমন ABCDE1234F।", "PAN सही नहीं लग रहा। इसमें 10 अक्षर होते हैं, जैसे ABCDE1234F।"));
    const r = await api("/api/me/update", { name, phone, pan: p, address });
    if (r.ok) { onSaved({ name: name.trim(), phone: phone.trim(), pan: p, address: address.trim() }); setPan(p); note(setM1, t("Saved.", "সংরক্ষিত হয়েছে।", "सेव हो गया।")); } else note(setM1, t("Could not save. Please try again.", "সংরক্ষণ করা গেল না। আবার চেষ্টা করুন।", "सेव नहीं हो सका। फिर कोशिश करें।"));
  }
  async function pw(e: React.FormEvent) {
    e.preventDefault();
    if (nw.length < 8) return note(setM2, t("Use 8 or more characters.", "৮ বা তার বেশি অক্ষর দিন।", "8 या अधिक अक्षर रखें।"));
    const r = await api("/api/me/password", { current: cur, password: nw });
    if (r.ok) { setCur(""); setNw(""); note(setM2, t("Password changed.", "পাসওয়ার্ড বদলেছে।", "पासवर्ड बदल गया।")); }
    else if (r.data.error === "credentials") note(setM2, t("The current password is wrong.", "বর্তমান পাসওয়ার্ড ভুল।", "मौजूदा पासवर्ड गलत है।"));
    else note(setM2, t("Could not change it. Please try again.", "বদলানো গেল না। আবার চেষ্টা করুন।", "बदला नहीं जा सका। फिर कोशिश करें।"));
  }
  return (
    <>
      <div className="ax-head"><h1>{t("Profile", "প্রোফাইল", "प्रोफ़ाइल")}</h1></div>
      <div className="ax-prof">
        <form onSubmit={save} className="form ax-card" noValidate>
          <h2>{t("Your details", "আপনার তথ্য", "आपका ब्योरा")}</h2>
          <div className="field"><label htmlFor="p-n">{t("Name", "নাম", "नाम")}</label><input id="p-n" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" /></div>
          <div className="field"><label htmlFor="p-e">{t("Email", "ইমেল", "ईमेल")}</label><input id="p-e" value={me.user.email} readOnly disabled /></div>
          <div className="field"><label htmlFor="p-p">{t("Phone", "ফোন", "फ़ोन")}</label><input id="p-p" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} autoComplete="tel" /></div>
          <h2 style={{ marginTop: "1.4rem" }}>{t("Tax details", "কর-তথ্য", "कर विवरण")}</h2>
          <p className="small" style={{ marginTop: "-.3rem" }}>{t("Optional. Printed on your donation receipts so you can claim tax deduction. Only you and the association’s receipt desk can see it.", "ঐচ্ছিক। কর-ছাড় দাবির জন্য আপনার দানের রসিদে ছাপা হয়। শুধু আপনি ও সংস্থার রসিদ বিভাগ দেখতে পান।", "वैकल्पिक। कर कटौती के दावे के लिए आपकी दान रसीद पर छपता है। इसे केवल आप और संस्था का रसीद विभाग देख सकता है।")}</p>
          <div className="field"><label htmlFor="p-pan">PAN</label><input id="p-pan" value={pan} onChange={(e) => setPan(e.target.value.toUpperCase())} maxLength={10} autoCapitalize="characters" placeholder="ABCDE1234F" /></div>
          <div className="field"><label htmlFor="p-a">{t("Address", "ঠিকানা", "पता")}</label><textarea id="p-a" rows={3} value={address} onChange={(e) => setAddress(e.target.value)} maxLength={300} autoComplete="street-address" /></div>
          <button className="btn">{t("Save", "সংরক্ষণ", "सेव करें")}</button>
          <p className="msg" role="status">{m1}</p>
        </form>
        <form onSubmit={pw} className="form ax-card" noValidate>
          <h2>{t("Change password", "পাসওয়ার্ড বদলান", "पासवर्ड बदलें")}</h2>
          <div className="field"><label htmlFor="p-c">{t("Current password", "বর্তমান পাসওয়ার্ড", "मौजूदा पासवर्ड")}</label><input id="p-c" type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" /></div>
          <div className="field"><label htmlFor="p-w">{t("New password (8 or more characters)", "নতুন পাসওয়ার্ড (৮ বা তার বেশি অক্ষর)", "नया पासवर्ड (8 या अधिक अक्षर)")}</label><input id="p-w" type="password" value={nw} onChange={(e) => setNw(e.target.value)} autoComplete="new-password" /></div>
          <button className="btn line">{t("Change password", "পাসওয়ার্ড বদলান", "पासवर्ड बदलें")}</button>
          <p className="msg" role="status">{m2}</p>
        </form>
      </div>
    </>
  );
}
