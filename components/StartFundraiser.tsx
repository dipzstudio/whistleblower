"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import { t3, rupees, CAT_ICON, catName } from "@/lib/t3";
import AuthGuard from "./AuthGuard";
import ShareKit, { makeCard, campUrl } from "./ShareKit";

type D = { category: string; beneficiary: string; relation: string; goal: string; place: string; phone: string; title: string; story: string; days: string; agree: boolean };
const EMPTY: D = { category: "", beneficiary: "", relation: "", goal: "", place: "", phone: "", title: "", story: "", days: "60", agree: false };
const DRAFT = "wba_fr_draft";
const CATS = ["medical", "education", "emergency", "basic", "other"];

const Icon = ({ d }: { d: string }) => (<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>);

export default function StartFundraiser({ lang }: { lang: Lang }) {
  const t = t3(lang);
  return (
    <AuthGuard lang={lang} why={t("To keep every fundraiser honest and traceable, we ask you to sign in before you start one.", "প্রতিটি তহবিল সৎ ও যাচাইযোগ্য রাখতে শুরুর আগে লগ ইন করতে বলা হয়।", "हर फ़ंडरेज़र को ईमानदार और जाँच-योग्य रखने के लिए शुरू करने से पहले साइन इन ज़रूरी है।")}>
      <Wizard lang={lang} />
    </AuthGuard>
  );
}

function Wizard({ lang }: { lang: Lang }) {
  const t = t3(lang);
  const [d, setD] = useState<D>(EMPTY);
  const [step, setStep] = useState(0);
  const [bad, setBad] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [made, setMade] = useState<{ code: string; title: string; beneficiary: string; goal: number; phone: string } | null>(null);
  const [owner, setOwner] = useState("");

  useEffect(() => {
    try { const s = localStorage.getItem(DRAFT); if (s) { const j = JSON.parse(s); setD({ ...EMPTY, ...j.d, agree: false }); setStep(Math.min(j.step || 0, 2)); } } catch {}
    api("/api/me").then((r) => { if (r.ok) { setOwner(r.data.user.name); setD((x) => ({ ...x, phone: x.phone || r.data.user.phone || "" })); } });
  }, []);
  useEffect(() => { if (!made) try { localStorage.setItem(DRAFT, JSON.stringify({ d: { ...d, agree: false }, step })); } catch {} }, [d, step, made]);

  const set = (k: keyof D, v: string | boolean) => { setD((x) => ({ ...x, [k]: v })); if (bad[k]) setBad((b) => { const n = { ...b }; delete n[k]; return n; }); };
  const goal = Math.round(Number(d.goal));
  const req = t("Please fill this in", "এটি পূরণ করুন", "कृपया इसे भरें");
  const steps = [t("Purpose", "উদ্দেশ্য", "उद्देश्य"), t("Details", "বিবরণ", "ब्योरा"), t("Story", "কাহিনি", "कहानी"), t("Review", "দেখে নিন", "समीक्षा")];

  function check(n: number) {
    const p: Record<string, string> = {};
    if (n === 0 && !d.category) p.category = t("Choose what the money is for", "টাকা কীসের জন্য তা বেছে নিন", "चुनें कि पैसा किसलिए है");
    if (n === 1) {
      if (!d.beneficiary.trim()) p.beneficiary = req;
      if (!d.relation) p.relation = t("Please choose one", "একটি বেছে নিন", "कृपया एक चुनें");
      if (!(goal >= 500)) p.goal = t("Enter an amount of ₹500 or more", "₹৫০০ বা তার বেশি অঙ্ক লিখুন", "₹500 या उससे अधिक राशि लिखें");
      else if (goal > 10000000) p.goal = t("That is above the ₹1 crore limit", "এটি ₹১ কোটির সীমার বেশি", "यह ₹1 करोड़ की सीमा से अधिक है");
      if (d.phone.replace(/\D/g, "").length < 8) p.phone = t("Enter a phone number we can call", "যে ফোনে আমরা কল করতে পারি তা লিখুন", "वह फ़ोन नंबर लिखें जिस पर हम कॉल कर सकें");
    }
    if (n === 2) {
      if (d.title.trim().length < 5) p.title = t("Give it a short title (5 letters or more)", "ছোট একটি শিরোনাম দিন (কমপক্ষে ৫ অক্ষর)", "एक छोटा शीर्षक दें (कम से कम 5 अक्षर)");
      if (d.story.trim().length < 30) p.story = t("Please write a little more (30 letters or more)", "আরেকটু লিখুন (কমপক্ষে ৩০ অক্ষর)", "थोड़ा और लिखें (कम से कम 30 अक्षर)");
    }
    if (n === 3 && !d.agree) p.agree = t("Please confirm to continue", "এগোতে নিশ্চিত করুন", "आगे बढ़ने के लिए पुष्टि करें");
    setBad(p);
    if (Object.keys(p).length) { setTimeout(() => document.querySelector<HTMLElement>(".fr .bad, .fr [aria-invalid=true]")?.scrollIntoView({ block: "center", behavior: "smooth" }), 30); return false; }
    return true;
  }
  const next = () => { if (check(step)) { setStep(step + 1); window.scrollTo({ top: 0, behavior: "smooth" }); } };
  const back = () => { setBad({}); setStep(Math.max(0, step - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); };

  async function publish() {
    if (!check(3)) return;
    setBusy(true); setErr("");
    const ends = d.days === "0" ? "" : (() => { const e = new Date(); e.setDate(e.getDate() + Number(d.days)); return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`; })();
    const r = await api("/api/campaigns", { category: d.category, title: d.title.trim(), beneficiary: d.beneficiary.trim(), relation: d.relation, goal, story: d.story.trim(), place: d.place.trim(), phone: d.phone.trim(), ends_on: ends, lang });
    setBusy(false);
    if (r.ok) {
      // Save the preview card (title + QR) so Facebook, X and WhatsApp show it for this link. Sharing still works if this fails.
      try {
        const blob = await makeCard(campUrl(r.data.code, lang), { code: r.data.code, title: d.title.trim(), beneficiary: d.beneficiary.trim(), goal }, lang);
        const b64 = await new Promise<string>((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(",")[1] || ""); fr.readAsDataURL(blob); });
        await api("/api/campaigns/card", { code: r.data.code, data: b64 });
      } catch {}
      try { localStorage.removeItem(DRAFT); } catch {} setMade({ code: r.data.code, title: d.title.trim(), beneficiary: d.beneficiary.trim(), goal, phone: d.phone.trim() }); window.scrollTo({ top: 0 }); }
    else if (r.status === 401) setErr(t("Your sign-in expired. Please sign in again.", "লগ ইন-এর মেয়াদ শেষ। আবার লগ ইন করুন।", "आपका साइन-इन समाप्त हो गया। फिर से साइन इन करें।"));
    else if (r.status === 429) setErr(t("Too many fundraisers in a short time. Please try again later.", "অল্প সময়ে অনেক তহবিল। পরে আবার চেষ্টা করুন।", "थोड़े समय में बहुत फ़ंडरेज़र। बाद में फिर कोशिश करें।"));
    else setErr(t("Sorry, we could not save it. Please check the details and try again.", "দুঃখিত, সংরক্ষণ করা গেল না। বিবরণ দেখে আবার চেষ্টা করুন।", "क्षमा करें, सेव नहीं हो सका। ब्योरा जाँचकर फिर कोशिश करें।"));
  }

  const suggestTitle = () => {
    const n = d.beneficiary.trim() || t("a family in need", "একটি অভাবী পরিবার", "ज़रूरतमंद परिवार");
    return ({
      medical: t(`Help ${n} with medical treatment`, `${n}-এর চিকিৎসায় পাশে দাঁড়ান`, `${n} के इलाज में मदद करें`),
      education: t(`Help ${n} keep studying`, `${n}-এর পড়াশোনা চালিয়ে যেতে সাহায্য করুন`, `${n} की पढ़ाई जारी रखने में मदद करें`),
      emergency: t(`Emergency help for ${n}`, `${n}-এর জন্য জরুরি সাহায্য`, `${n} के लिए आपातकालीन मदद`),
      basic: t(`Food and basic needs for ${n}`, `${n}-এর জন্য খাবার ও প্রয়োজনীয় জিনিস`, `${n} के लिए भोजन और ज़रूरी सामान`),
      other: t(`Please help ${n}`, `${n}-কে সাহায্য করুন`, `${n} की मदद कीजिए`),
    } as Record<string, string>)[d.category || "other"];
  };
  const starter = () => t(
    `My name is ${owner || "…"}. ${d.beneficiary.trim() || "…"} needs help because […what happened…].\n\nThe money will be used for […treatment / fees / food / repairs…]. About ₹${goal >= 500 ? goal.toLocaleString("en-IN") : "…"} is needed in total.\n\nEvery rupee helps, and so does every share. Thank you for reading.`,
    `আমার নাম ${owner || "…"}। ${d.beneficiary.trim() || "…"}-এর সাহায্য দরকার, কারণ […কী হয়েছে…]।\n\nটাকাটা খরচ হবে […চিকিৎসা / ফি / খাবার / মেরামত…]-এ। মোট প্রায় ₹${goal >= 500 ? goal.toLocaleString("en-IN") : "…"} লাগবে।\n\nপ্রতিটি টাকা কাজে লাগে, প্রতিটি শেয়ারও। পড়ার জন্য ধন্যবাদ।`,
    `मेरा नाम ${owner || "…"} है। ${d.beneficiary.trim() || "…"} को मदद की ज़रूरत है क्योंकि […क्या हुआ…]।\n\nपैसा […इलाज / फ़ीस / भोजन / मरम्मत…] में लगेगा। कुल लगभग ₹${goal >= 500 ? goal.toLocaleString("en-IN") : "…"} चाहिए।\n\nहर रुपया काम आता है, और हर शेयर भी। पढ़ने के लिए धन्यवाद।`,
  );

  // ---------- done: QR + share ----------
  if (made) return (
    <div className="fr fr-done">
      <div className="fr-ok"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg></div>
      <h2>{t("Your fundraiser is ready.", "আপনার তহবিল তৈরি।", "आपका फ़ंडरेज़र तैयार है।")}</h2>
      <p className="lede">{t("Share the QR code or the link. Anyone who scans it lands on your page and can donate.", "QR কোড বা লিংক শেয়ার করুন। যিনিই স্ক্যান করবেন তিনি আপনার পাতায় পৌঁছে দান করতে পারবেন।", "QR कोड या लिंक शेयर करें। जो भी स्कैन करेगा वह आपके पेज पर पहुँचकर दान कर सकेगा।")}</p>
      <ShareKit lang={lang} camp={made} editable />
      <div className="fr-next">
        <h3>{t("What happens next", "এরপর কী হবে", "आगे क्या होगा")}</h3>
        <ol className="fr-ol">
          <li>{t(`Our team will call you on ${made.phone} to check the details. Until then your page says “Verification in progress”.`, `আমাদের দল ${made.phone} নম্বরে ফোন করে বিবরণ যাচাই করবে। ততদিন আপনার পাতায় “যাচাই চলছে” লেখা থাকবে।`, `हमारी टीम ${made.phone} पर कॉल करके ब्योरा जाँचेगी। तब तक आपके पेज पर “जाँच जारी है” लिखा रहेगा।`)}</li>
          <li>{t("Once verified, your page shows a “Verified” badge. People trust that badge, so please keep your phone on.", "যাচাই হলে পাতায় “যাচাইকৃত” চিহ্ন দেখাবে। মানুষ এই চিহ্নে ভরসা করে, তাই ফোন চালু রাখুন।", "जाँच होने पर पेज पर “सत्यापित” का निशान दिखेगा। लोग इस निशान पर भरोसा करते हैं, इसलिए फ़ोन चालू रखें।")}</li>
          <li>{t("Share often. Fundraisers that are shared again and again raise the most. Post updates in your account.", "বারবার শেয়ার করুন। যে তহবিল বারবার শেয়ার হয় সেটাই সবচেয়ে বেশি টাকা তোলে।", "बार-बार शेयर करें। जो फ़ंडरेज़र बार-बार शेयर होते हैं, उनमें सबसे ज़्यादा पैसा आता है।")}</li>
        </ol>
      </div>
      <div className="fr-nav">
        <Link className="btn" href={`/${lang}/pay/?c=${made.code}`}>{t("View my fundraiser page", "আমার তহবিলের পাতা দেখুন", "मेरा फ़ंडरेज़र पेज देखें")}</Link>
        <Link className="btn line" href={`/${lang}/account/`}>{t("Go to my account", "আমার অ্যাকাউন্টে যান", "मेरे खाते में जाएँ")}</Link>
      </div>
    </div>
  );

  const E = (k: string) => bad[k] ? <p className="ferr" role="alert">{bad[k]}</p> : null;
  return (
    <div className="fr">
      <ol className="fr-prog" aria-label={t("Progress", "অগ্রগতি", "प्रगति")}>
        {steps.map((s, i) => (<li key={s} className={i === step ? "on" : i < step ? "done" : ""} aria-current={i === step ? "step" : undefined}><i>{i < step ? "✓" : i + 1}</i><span>{s}</span></li>))}
      </ol>
      <div className="fr-bar" aria-hidden="true"><b style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>

      {step === 0 && (
        <div>
          <h2>{t("What do you need help with?", "কীসের জন্য সাহায্য দরকার?", "आपको किस चीज़ के लिए मदद चाहिए?")}</h2>
          <p className="small">{t("Pick the closest one. You can explain in your own words later.", "সবচেয়ে কাছেরটি বাছুন। নিজের ভাষায় পরে বুঝিয়ে লিখতে পারবেন।", "सबसे नज़दीकी चुनें। अपने शब्दों में आप बाद में समझा सकते हैं।")}</p>
          <div className="fr-cats" role="radiogroup" aria-label={t("Type of need", "প্রয়োজনের ধরন", "ज़रूरत का प्रकार")}>
            {CATS.map((c) => (
              <button type="button" key={c} role="radio" aria-checked={d.category === c} className={d.category === c ? "on" : ""} onClick={() => { set("category", c); }}>
                <Icon d={CAT_ICON[c]} /><span>{catName(lang, c)}</span>
              </button>
            ))}
          </div>
          {E("category")}
        </div>
      )}

      {step === 1 && (
        <div>
          <h2>{t("Who is it for, and how much is needed?", "কার জন্য, আর কত টাকা লাগবে?", "किसके लिए, और कितना पैसा चाहिए?")}</h2>
          <div className={`field${bad.beneficiary ? " bad" : ""}`}>
            <label htmlFor="b-name">{t("Name of the person who needs help", "যাঁর সাহায্য দরকার তাঁর নাম", "जिन्हें मदद चाहिए उनका नाम")}<span className="req"> *</span></label>
            <input id="b-name" value={d.beneficiary} onChange={(e) => set("beneficiary", e.target.value)} maxLength={100} autoComplete="off" aria-invalid={!!bad.beneficiary} />
            {E("beneficiary")}
          </div>
          <fieldset className="fr-chips" role="radiogroup">
            <legend>{t("Who are you to them?", "আপনি তাঁর কে হন?", "आप उनके कौन हैं?")}<span className="req"> *</span></legend>
            {([["self", t("It is for me", "আমার নিজের জন্য", "मेरे लिए")], ["family", t("Family", "পরিবারের সদস্য", "परिवार")], ["friend", t("Friend or neighbour", "বন্ধু বা প্রতিবেশী", "मित्र या पड़ोसी")], ["community", t("A group or community", "একটি দল বা সমাজ", "समूह या समुदाय")]] as [string, string][]).map(([v, l]) => (
              <button type="button" key={v} role="radio" aria-checked={d.relation === v} className={d.relation === v ? "on" : ""} onClick={() => set("relation", v)}>{l}</button>
            ))}
            {E("relation")}
          </fieldset>
          <div className={`field${bad.goal ? " bad" : ""}`}>
            <label htmlFor="b-goal">{t("How much do you need to raise (₹)?", "কত টাকা তুলতে চান (₹)?", "कितना पैसा जुटाना है (₹)?")}<span className="req"> *</span></label>
            <input id="b-goal" type="number" inputMode="numeric" min={500} value={d.goal} onChange={(e) => set("goal", e.target.value)} aria-invalid={!!bad.goal} />
            <div className="fr-quick">{[10000, 25000, 50000, 100000, 500000].map((v) => (<button type="button" key={v} className={goal === v ? "on" : ""} onClick={() => set("goal", String(v))}>{rupees(v)}</button>))}</div>
            <p className="small">{t("An honest, round estimate works. People give more when the goal is realistic.", "সৎ ও মোটামুটি একটা হিসাব দিন। লক্ষ্য বাস্তব হলে মানুষ বেশি দেন।", "ईमानदार और मोटा अनुमान दें। लक्ष्य वास्तविक हो तो लोग ज़्यादा देते हैं।")}</p>
            {E("goal")}
          </div>
          <div className="fr-two">
            <div className="field">
              <label htmlFor="b-place">{t("Town or village", "শহর বা গ্রাম", "शहर या गाँव")}</label>
              <input id="b-place" value={d.place} onChange={(e) => set("place", e.target.value)} maxLength={100} autoComplete="address-level2" />
            </div>
            <div className={`field${bad.phone ? " bad" : ""}`}>
              <label htmlFor="b-phone">{t("Your phone number", "আপনার ফোন নম্বর", "आपका फ़ोन नंबर")}<span className="req"> *</span></label>
              <input id="b-phone" type="tel" inputMode="tel" value={d.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" aria-invalid={!!bad.phone} />
              {E("phone")}
            </div>
          </div>
          <p className="small">{t("Your phone number is only for our verification call. It is never shown on the page.", "আপনার ফোন নম্বর শুধু আমাদের যাচাইয়ের কলের জন্য। পাতায় কখনও দেখানো হয় না।", "आपका फ़ोन नंबर केवल हमारी सत्यापन कॉल के लिए है। पेज पर कभी नहीं दिखता।")}</p>
        </div>
      )}

      {step === 2 && (
        <div>
          <h2>{t("Tell the story", "কাহিনিটা বলুন", "कहानी बताइए")}</h2>
          <p className="small">{t("A clear, honest, personal story is what makes people give. Say what happened, what the money is for and how you will use it.", "পরিষ্কার, সৎ আর ব্যক্তিগত কাহিনিই মানুষকে দিতে উৎসাহ দেয়। কী হয়েছে, টাকা কীসের জন্য আর কীভাবে খরচ হবে তা লিখুন।", "साफ़, ईमानदार और निजी कहानी ही लोगों को देने के लिए प्रेरित करती है। लिखें कि क्या हुआ, पैसा किसलिए है और कैसे खर्च होगा।")}</p>
          <div className={`field${bad.title ? " bad" : ""}`}>
            <label htmlFor="b-title">{t("Title", "শিরোনাম", "शीर्षक")}<span className="req"> *</span></label>
            <input id="b-title" value={d.title} onChange={(e) => set("title", e.target.value)} maxLength={100} aria-invalid={!!bad.title} />
            {!d.title.trim() && <div className="fr-quick"><button type="button" onClick={() => set("title", suggestTitle())}>{t("Use: ", "ব্যবহার করুন: ", "उपयोग करें: ")}{suggestTitle()}</button></div>}
            {E("title")}
          </div>
          <div className={`field${bad.story ? " bad" : ""}`}>
            <label htmlFor="b-story">{t("Your story", "আপনার কাহিনি", "आपकी कहानी")}<span className="req"> *</span></label>
            <textarea id="b-story" rows={8} value={d.story} onChange={(e) => set("story", e.target.value)} maxLength={3000} aria-invalid={!!bad.story} />
            <div className="fr-count"><span>{!d.story.trim() && <button type="button" className="lnk" onClick={() => set("story", starter())}>{t("Need a starting point? Use a template", "কোথা থেকে শুরু করবেন? টেমপ্লেট নিন", "कहाँ से शुरू करें? टेम्पलेट लें")}</button>}</span><span className="small">{d.story.length}/3000</span></div>
            {E("story")}
          </div>
          <fieldset className="fr-chips" role="radiogroup">
            <legend>{t("How long should it run?", "কতদিন চলবে?", "कितने दिन चलेगा?")}</legend>
            {([["30", t("30 days", "৩০ দিন", "30 दिन")], ["60", t("60 days", "৬০ দিন", "60 दिन")], ["90", t("90 days", "৯০ দিন", "90 दिन")], ["0", t("No end date", "শেষের তারিখ নেই", "कोई अंतिम तारीख नहीं")]] as [string, string][]).map(([v, l]) => (
              <button type="button" key={v} role="radio" aria-checked={d.days === v} className={d.days === v ? "on" : ""} onClick={() => set("days", v)}>{l}</button>
            ))}
          </fieldset>
        </div>
      )}

      {step === 3 && (
        <div>
          <h2>{t("Check and publish", "দেখে নিন ও প্রকাশ করুন", "जाँचें और प्रकाशित करें")}</h2>
          <div className="fr-sum">
            <dl>
              <div><dt>{t("For", "কীসের জন্য", "किसलिए")}</dt><dd>{catName(lang, d.category)}</dd></div>
              <div><dt>{t("Person", "ব্যক্তি", "व्यक्ति")}</dt><dd>{d.beneficiary}{d.place ? ` · ${d.place}` : ""}</dd></div>
              <div><dt>{t("Goal", "লক্ষ্য", "लक्ष्य")}</dt><dd><b>{rupees(goal)}</b></dd></div>
              <div><dt>{t("Phone for verification", "যাচাইয়ের ফোন", "सत्यापन के लिए फ़ोन")}</dt><dd>{d.phone}</dd></div>
              <div><dt>{t("Runs for", "চলবে", "चलेगा")}</dt><dd>{d.days === "0" ? t("No end date", "শেষের তারিখ নেই", "कोई अंतिम तारीख नहीं") : t(`${d.days} days`, `${d.days} দিন`, `${d.days} दिन`)}</dd></div>
            </dl>
            <h3>{d.title}</h3>
            <p className="fr-story">{d.story}</p>
            <div className="fr-edit"><button type="button" className="lnk" onClick={() => setStep(1)}>{t("Edit details", "বিবরণ বদলান", "ब्योरा बदलें")}</button><button type="button" className="lnk" onClick={() => setStep(2)}>{t("Edit story", "কাহিনি বদলান", "कहानी बदलें")}</button></div>
          </div>
          <label className={`fr-agree${bad.agree ? " bad" : ""}`}>
            <input type="checkbox" checked={d.agree} onChange={(e) => set("agree", e.target.checked)} />
            <span>{t("I confirm that these details are true. I agree that Whistle Blower Association may call me, check documents and pause this page if something looks wrong.", "আমি নিশ্চিত করছি এই তথ্য সত্য। হুইসেল ব্লোয়ার অ্যাসোসিয়েশন আমাকে ফোন করতে, কাগজপত্র যাচাই করতে এবং কিছু ঠিক না লাগলে পাতাটি থামিয়ে দিতে পারে — আমি এতে সম্মত।", "मैं पुष्टि करता/करती हूँ कि ये ब्योरे सच हैं। मैं सहमत हूँ कि व्हिसल ब्लोअर एसोसिएशन मुझे कॉल कर सकता है, कागज़ात जाँच सकता है और कुछ गलत लगे तो पेज रोक सकता है।")}</span>
          </label>
          {E("agree")}
          {err && <p className="msg err" role="alert">{err}</p>}
        </div>
      )}

      <div className="fr-nav">
        {step > 0 && <button type="button" className="btn line" onClick={back}>{t("Back", "পিছনে", "पीछे")}</button>}
        {step < 3 ? <button type="button" className="btn" onClick={next}>{t("Continue", "এগিয়ে যান", "आगे बढ़ें")}</button>
          : <button type="button" className="btn donate" disabled={busy} onClick={publish}>{busy ? t("Creating…", "তৈরি হচ্ছে…", "बन रहा है…") : t("Publish and get my QR code", "প্রকাশ করুন ও QR কোড নিন", "प्रकाशित करें और QR कोड पाएँ")}</button>}
      </div>
      <p className="small fr-save">{t("Your answers are saved on this device while you fill this in.", "ফর্ম পূরণের সময় আপনার উত্তর এই ডিভাইসে সংরক্ষিত থাকে।", "फ़ॉर्म भरते समय आपके उत्तर इस डिवाइस पर सेव रहते हैं।")}</p>
    </div>
  );
}
