"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, getToken, setToken } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import { t3, rupees, catName } from "@/lib/t3";
import LogoutButton from "./LogoutButton";
import ShareKit, { makeCard, campUrl } from "./ShareKit";
import { Progress, daysLeft } from "./CampaignView";

type Me = { user: { name: string; email: string; phone: string | null; role: string }; donations: { id: number; amount: number; frequency: string; status: string; created_at: string; campaign_id: number | null; purpose: string; code: string | null }[]; requests: { id: number; type: string; status: string; created_at: string }[] };
type Fr = { code: string; category: string; title: string; beneficiary: string; goal: number; status: string; verified: boolean; ends_on: string | null; created_at: string; raised: number; donors: number; card_url?: string | null };
type Tab = "fundraisers" | "donations" | "requests" | "profile";

export default function AccountView({ lang }: { lang: Lang }) {
  const t = t3(lang);
  const [me, setMe] = useState<Me | null>(null);
  const [frs, setFrs] = useState<Fr[]>([]);
  const [state, setState] = useState<"load" | "ok" | "err">("load");
  const [tab, setTab] = useState<Tab>("fundraisers");
  const [share, setShare] = useState("");
  const [cardBusy, setCardBusy] = useState("");
  const [cardMsg, setCardMsg] = useState("");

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
    if (["fundraisers", "donations", "requests", "profile"].includes(h)) setTab(h);
    load(); /* eslint-disable-next-line */
  }, [lang]);
  const pick = (x: Tab) => { setTab(x); history.replaceState(null, "", "#" + x); };

  const fmt = (s: string) => new Date(s).toLocaleDateString(lang === "bn" ? "bn-IN" : lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });

  if (state === "load") return <section className="band"><div className="wrap"><p className="small">{t("Loading…", "লোড হচ্ছে…", "लोड हो रहा है…")}</p></div></section>;
  if (state === "err" || !me) return <section className="band"><div className="wrap"><p>{t("We could not load your account. Please try again in a moment.", "আপনার অ্যাকাউন্ট লোড করা গেল না। একটু পরে আবার চেষ্টা করুন।", "आपका खाता लोड नहीं हो सका। थोड़ी देर बाद फिर कोशिश करें।")}</p></div></section>;

  const u = me.user;
  const given = me.donations.filter((d) => d.status === "received").reduce((a, d) => a + d.amount, 0);
  const raised = frs.reduce((a, f) => a + f.raised, 0);

  async function setStatus(f: Fr, status: "closed" | "active") {
    const r = await api("/api/campaigns/status", { code: f.code, status });
    if (r.ok) setFrs((x) => x.map((y) => (y.code === f.code ? { ...y, status } : y)));
  }
  const statusChip = (f: Fr) => f.status === "closed" ? <span className="chipx">{t("Closed", "বন্ধ", "बंद")}</span>
    : f.status === "paused" ? <span className="chipx wait">{t("Paused by our team", "আমাদের দল থামিয়েছে", "हमारी टीम ने रोका")}</span>
    : f.status === "rejected" ? <span className="chipx">{t("Not approved", "অনুমোদিত নয়", "स्वीकृत नहीं")}</span>
    : f.verified ? <span className="chipx ok">{t("Verified", "যাচাইকৃত", "सत्यापित")}</span>
    : <span className="chipx wait">{t("Verification in progress", "যাচাই চলছে", "जाँच जारी है")}</span>;
  const reqName = (k: string) => ({ help: t("Help request", "সাহায্যের অনুরোধ", "मदद का अनुरोध"), contact: t("Message to us", "আমাদের বার্তা", "हमें संदेश"), volunteer: t("Volunteer sign-up", "স্বেচ্ছাসেবক আবেদন", "स्वयंसेवक आवेदन"), fundraise: t("Fundraise request", "তহবিলের অনুরোধ", "फ़ंडरेज़ अनुरोध"), festival: t("Festival drive", "উৎসব কর্মসূচি", "त्योहार अभियान"), adopt: t("Adoption enquiry", "দত্তকের জিজ্ঞাসা", "गोद लेने की पूछताछ") } as Record<string, string>)[k] || k;
  const reqStatus = (s: string) => s === "new" ? t("Received", "পেয়েছি", "प्राप्त") : s === "done" ? t("Done", "সম্পন্ন", "पूरा") : t("Being looked at", "দেখা হচ্ছে", "देखा जा रहा है");

  const tabs: [Tab, string, number | null][] = [
    ["fundraisers", t("My fundraisers", "আমার তহবিল", "मेरे फ़ंडरेज़र"), frs.length],
    ["donations", t("My donations", "আমার দান", "मेरे दान"), me.donations.length],
    ["requests", t("My requests", "আমার অনুরোধ", "मेरे अनुरोध"), me.requests.length],
    ["profile", t("Profile", "প্রোফাইল", "प्रोफ़ाइल"), null],
  ];

  return (
    <section className="band">
      <div className="wrap ac">
        <div className="ac-top">
          <div>
            <p className="kicker">{t("My account", "আমার অ্যাকাউন্ট", "मेरा खाता")}</p>
            <h1 style={{ fontSize: "clamp(2rem,4vw,3rem)", marginBottom: ".2em" }}>{t("Hello, ", "নমস্কার, ", "नमस्ते, ")}{u.name.split(" ")[0]}.</h1>
            <p className="small" style={{ margin: 0 }}>{u.email}</p>
          </div>
          <div className="ac-cta">
            <Link className="btn donate" href={`/${lang}/fundraise/start/`}>{t("Start a fundraiser", "তহবিল শুরু করুন", "फ़ंडरेज़र शुरू करें")}</Link>
            <Link className="btn line" href={`/${lang}/donate/`}>{t("Donate", "দান করুন", "दान करें")}</Link>
            <Link className="btn line" href={`/${lang}/get-help/`}>{t("Ask for support", "সাহায্য চান", "सहायता माँगें")}</Link>
          </div>
        </div>

        <ul className="ac-stats">
          <li><b>{frs.length}</b><span>{t("Fundraisers", "তহবিল", "फ़ंडरेज़र")}</span></li>
          <li><b>{rupees(raised)}</b><span>{t("Raised for others", "অন্যদের জন্য তোলা", "दूसरों के लिए जुटाया")}</span></li>
          <li><b>{me.donations.length}</b><span>{t("Gifts you made", "আপনার দেওয়া দান", "आपके दिए दान")}</span></li>
          <li><b>{rupees(given)}</b><span>{t("Confirmed giving", "নিশ্চিত দান", "पुष्ट दान")}</span></li>
        </ul>

        <div className="ac-tabs" role="tablist">
          {tabs.map(([k, l, n]) => (<button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => pick(k)}>{l}{n !== null && <em>{n}</em>}</button>))}
        </div>

        {tab === "fundraisers" && (
          frs.length === 0 ? (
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
                    <p className="small ac-meta"><b>{rupees(f.raised)}</b> {t("of", "/", "/")} {rupees(f.goal)} · {f.donors} {t(f.donors === 1 ? "donor" : "donors", "জন দাতা", "दानदाता")}{left !== null && f.status === "active" ? ` · ${t(`${left} days left`, `আর ${left} দিন`, `${left} दिन बाकी`)}` : ""}</p>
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
                        <ShareKit lang={lang} camp={f} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )
        )}

        {tab === "donations" && (
          me.donations.length === 0 ? (
            <div className="ac-empty"><h3>{t("No gifts yet.", "এখনও কোনো দান নেই।", "अभी कोई दान नहीं।")}</h3><p><Link href={`/${lang}/donate/`}>{t("Make a first gift →", "প্রথম দান করুন →", "पहला दान करें →")}</Link></p></div>
          ) : (
            <ul className="rows ac-rows">
              {me.donations.map((g) => (
                <li key={g.id}>
                  <span>{fmt(g.created_at)}</span>
                  <span>₹{g.amount.toLocaleString("en-IN")} · {g.frequency === "monthly" ? t("monthly", "মাসিক", "मासिक") : t("one time", "একবার", "एक बार")}{g.campaign_id ? " · " + t("fundraiser", "তহবিল", "फ़ंडरेज़र") : ""}</span>
                  <span className="small">{g.code ? <Link href={`/${lang}/pay/?c=${g.code}`}>{g.status === "received" ? t("Paid", "পেমেন্ট হয়েছে", "भुगतान हुआ") : g.status === "pending" ? t("Open payment page", "পেমেন্টের পাতা", "पेमेंट पेज") : t("View", "দেখুন", "देखें")}</Link> : g.status === "test" ? t("draft pledge", "খসড়া প্রতিশ্রুতি", "ड्राफ़्ट वादा") : g.status}</span>
                </li>
              ))}
            </ul>
          )
        )}

        {tab === "requests" && (
          me.requests.length === 0 ? (
            <div className="ac-empty"><h3>{t("No requests yet.", "এখনও কোনো অনুরোধ নেই।", "अभी कोई अनुरोध नहीं।")}</h3><p>{t("When you ask us for help or send a message while signed in, it is listed here.", "লগ ইন থাকা অবস্থায় সাহায্য চাইলে বা বার্তা পাঠালে তা এখানে দেখা যাবে।", "साइन इन रहते हुए मदद माँगने या संदेश भेजने पर वह यहाँ दिखेगा।")} <Link href={`/${lang}/get-help/`}>{t("Ask for support →", "সাহায্য চান →", "सहायता माँगें →")}</Link></p></div>
          ) : (
            <ul className="rows ac-rows">
              {me.requests.map((r) => (<li key={r.id}><span>{fmt(r.created_at)}</span><span>{reqName(r.type)}</span><span className="small">{reqStatus(r.status)}</span></li>))}
            </ul>
          )
        )}

        {tab === "profile" && <Profile lang={lang} me={me} onSaved={(name, phone) => setMe({ ...me, user: { ...me.user, name, phone } })} />}

        <div className="ac-foot"><LogoutButton label={t("Sign out", "লগ আউট", "साइन आउट")} to={`/${lang}/`} /></div>
      </div>
    </section>
  );
}

function Profile({ lang, me, onSaved }: { lang: Lang; me: Me; onSaved: (n: string, p: string) => void }) {
  const t = t3(lang);
  const [name, setName] = useState(me.user.name);
  const [phone, setPhone] = useState(me.user.phone || "");
  const [cur, setCur] = useState(""); const [nw, setNw] = useState("");
  const [m1, setM1] = useState(""); const [m2, setM2] = useState("");
  const note = (set: (s: string) => void, s: string) => { set(s); setTimeout(() => set(""), 5000); };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return note(setM1, t("Please enter your name.", "আপনার নাম লিখুন।", "कृपया अपना नाम लिखें।"));
    const r = await api("/api/me/update", { name, phone });
    if (r.ok) { onSaved(name.trim(), phone.trim()); note(setM1, t("Saved.", "সংরক্ষিত হয়েছে।", "सेव हो गया।")); } else note(setM1, t("Could not save. Please try again.", "সংরক্ষণ করা গেল না। আবার চেষ্টা করুন।", "सेव नहीं हो सका। फिर कोशिश करें।"));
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
    <div className="ac-prof">
      <form onSubmit={save} className="form" noValidate>
        <h3>{t("Your details", "আপনার তথ্য", "आपका ब्योरा")}</h3>
        <div className="field"><label htmlFor="p-n">{t("Name", "নাম", "नाम")}</label><input id="p-n" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" /></div>
        <div className="field"><label htmlFor="p-e">{t("Email", "ইমেল", "ईमेल")}</label><input id="p-e" value={me.user.email} readOnly disabled /></div>
        <div className="field"><label htmlFor="p-p">{t("Phone", "ফোন", "फ़ोन")}</label><input id="p-p" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} autoComplete="tel" /></div>
        <button className="btn">{t("Save", "সংরক্ষণ", "सेव करें")}</button>
        <p className="msg" role="status">{m1}</p>
      </form>
      <form onSubmit={pw} className="form" noValidate>
        <h3>{t("Change password", "পাসওয়ার্ড বদলান", "पासवर्ड बदलें")}</h3>
        <div className="field"><label htmlFor="p-c">{t("Current password", "বর্তমান পাসওয়ার্ড", "मौजूदा पासवर्ड")}</label><input id="p-c" type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" /></div>
        <div className="field"><label htmlFor="p-w">{t("New password (8 or more characters)", "নতুন পাসওয়ার্ড (৮ বা তার বেশি অক্ষর)", "नया पासवर्ड (8 या अधिक अक्षर)")}</label><input id="p-w" type="password" value={nw} onChange={(e) => setNw(e.target.value)} autoComplete="new-password" /></div>
        <button className="btn line">{t("Change password", "পাসওয়ার্ড বদলান", "पासवर्ड बदलें")}</button>
        <p className="msg" role="status">{m2}</p>
      </form>
    </div>
  );
}
