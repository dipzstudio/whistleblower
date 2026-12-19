"use client";
// Small pieces of the public pages that show content saved in the admin portal, falling back to the built-in text.
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ORG, type Lang } from "@/lib/i18n";
import { useSite, tx, live, contact, callLink, waLink, fbLink } from "@/lib/site";

export function SiteBanner({ lang }: { lang: Lang }) {
  const s = useSite().banner;
  const text = s?.enabled ? tx(s.text, lang) : "";
  const [gone, setGone] = useState(false);
  useEffect(() => { try { setGone(sessionStorage.getItem("wba_bn") === text); } catch {} }, [text]);
  if (!text || gone) return null;
  const link = s?.link && /^(\/|https:\/\/)/.test(s.link) ? s.link : "";
  return (
    <div className="site-banner" role="region" aria-label={{ en: "Announcement", bn: "ঘোষণা", hi: "घोषणा" }[lang]}>
      <p>{link ? <a href={link}>{text} <span aria-hidden="true">→</span></a> : text}</p>
      <button type="button" aria-label={{ en: "Dismiss", bn: "বন্ধ করুন", hi: "बंद करें" }[lang]} onClick={() => { try { sessionStorage.setItem("wba_bn", text); } catch {} setGone(true); }}>×</button>
    </div>
  );
}

export function LivePhone() { useSite(); return <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}>{contact.phone}</a>; }
export function LiveMail() { useSite(); return <a href={`mailto:${contact.email}`}>{contact.email}</a>; }
export function LiveText({ text }: { text: string }) { useSite(); return <>{live(text)}</>; }

const NOT_SET: Record<"call" | "wa" | "fb", Record<Lang, (org: string) => string>> = {
  call: { en: (o) => `Calling is not set up for ${o} yet. Please try again soon.`, bn: (o) => `${o}-এর ফোন নম্বর এখনও যোগ করা হয়নি। একটু পরে আবার দেখুন।`, hi: (o) => `${o} का फ़ोन नंबर अभी जोड़ा नहीं गया है। कृपया थोड़ी देर बाद देखें।` },
  wa: { en: (o) => `WhatsApp is not set up for ${o} yet. Please try again soon.`, bn: (o) => `${o}-এর হোয়াটসঅ্যাপ নম্বর এখনও যোগ করা হয়নি। একটু পরে আবার দেখুন।`, hi: (o) => `${o} का व्हाट्सऐप नंबर अभी जोड़ा नहीं गया है। कृपया थोड़ी देर बाद देखें।` },
  fb: { en: (o) => `Facebook is not set up for ${o} yet. Please try again soon.`, bn: (o) => `${o}-এর ফেসবুক পাতা এখনও যোগ করা হয়নি। একটু পরে আবার দেখুন।`, hi: (o) => `${o} का फ़ेसबुक पेज अभी जोड़ा नहीं गया है। कृपया थोड़ी देर बाद देखें।` },
};
const LABEL: Record<"call" | "wa" | "fb", Record<Lang, string>> = {
  call: { en: "Call", bn: "ফোন", hi: "कॉल" }, wa: { en: "WhatsApp", bn: "হোয়াটসঅ্যাপ", hi: "व्हाट्सऐप" }, fb: { en: "Facebook", bn: "ফেসবুক", hi: "फ़ेसबुक" },
};
// Round app-style icons drawn here (no image files). All three share one size and a gradient fill, with the white symbol filling the circle.
const HANDSET = "M24.600 19.800c.9-.9 2.200-.9 3 .1l2.700 3.400c.6.8.6 1.900 0 2.600l-1.300 1.500c1.600 3.100 4.100 5.600 7.200 7.200l1.500-1.300c.7-.6 1.800-.6 2.600 0l3.400 2.700c1 .8 1 2.100.1 3l-1.800 1.800c-1.600 1.600-4 2.200-6.200 1.500-9.500-3-16.100-9.600-18.800-18.500-.7-2.300-.1-4.700 1.600-6.400z";
function BrandIcon({ k, size }: { k: "call" | "wa" | "fb"; size: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const grad = { call: ["#5fb9fb", "#2a86e6"], wa: ["#6bff86", "#1eae3a"], fb: ["#4b7cf3", "#2a2fb4"] }[k];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`g${id}`} x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stopColor={grad[0]} /><stop offset="1" stopColor={grad[1]} /></linearGradient>
        <clipPath id={`c${id}`}><circle cx="32" cy="32" r="32" /></clipPath>
      </defs>
      <g clipPath={`url(#c${id})`}>
        <rect width="64" height="64" fill={`url(#g${id})`} />
        {k === "call" && <><path d={HANDSET} fill="#fff" transform="translate(-1.5 3.500) scale(1.080)" /><path d="M35 14.500a16 16 0 0 1 14.500 14.500" fill="none" stroke="#fff" strokeWidth="4.200" strokeLinecap="round" /><path d="M35 22.500a8 8 0 0 1 6.500 6.500" fill="none" stroke="#fff" strokeWidth="4.200" strokeLinecap="round" /></>}
        {k === "wa" && <><path d="M32 8.500a23 23 0 0 1 0 46 23 23 0 0 1-11-2.800L9 55.500l3.700-11A23 23 0 0 1 32 8.500z" fill="none" stroke="#fff" strokeWidth="4.200" strokeLinejoin="round" /><path d={HANDSET} fill="#fff" transform="translate(7.500 6.500) scale(.76)" /></>}
        {k === "fb" && <path d="M35.500 70V39.500h8.200l1.300-10h-9.500v-6.400c0-2.900.8-4.800 4.900-4.800h5.200v-9c-.9-.1-4-.4-7.600-.4-7.500 0-12.700 4.600-12.700 13v7.600h-8.500v10h8.500V70h10.200z" fill="#fff" />}
      </g>
    </svg>
  );
}

// Call, WhatsApp and Facebook buttons. A missing detail shows a short message that disappears after 5 seconds.
export function ContactButtons({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const c = useSite().contact;
  const org = ORG[lang];
  const [msg, setMsg] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const say = (m: string) => { setMsg(m); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(""), 5000); };
  const items = [
    { k: "call" as const, href: callLink(c?.phone) },
    { k: "wa" as const, href: waLink(c?.whatsapp) },
    { k: "fb" as const, href: fbLink(c?.facebook) },
  ];
  return (
    <div className={`contact-btns${compact ? " compact" : ""}`}>
      <ul className="contact-ic">
        {items.map(({ k, href }) => {
          const inner = (<><span className="ci-dot"><BrandIcon k={k} size={compact ? 46 : 62} /></span><span className="ci-lbl">{LABEL[k][lang]}</span></>);
          return (
            <li key={k}>
              {href
                ? <a className={`ci ci-${k}`} href={href} {...(k === "call" ? {} : { target: "_blank", rel: "noopener noreferrer" })} onClick={() => setMsg("")}>{inner}</a>
                : <button type="button" className={`ci ci-${k} off`} aria-disabled="true" onClick={() => say(NOT_SET[k][lang](org))}>{inner}</button>}
            </li>
          );
        })}
      </ul>
      <p className="ci-msg" role="status" aria-live="polite">{msg}</p>
    </div>
  );
}

export function ContactInfo({ lang, none }: { lang: Lang; none: string }) {
  const c = useSite().contact;
  const hours = tx(c?.hours, lang);
  return (
    <div className="contact-box">
      <ContactButtons lang={lang} />
      <p className="contact-lines">{callLink(c?.phone) && <><LivePhone /><br /></>}<LiveMail /><br /><span className="small">{hours || none}</span></p>
    </div>
  );
}

export function LiveFaq({ lang, children }: { lang: Lang; children: ReactNode }) {
  const items = (useSite().faq || []).map((f) => ({ q: tx(f.q, lang), a: tx(f.a, lang) })).filter((f) => f.q && f.a);
  if (!items.length) return <>{children}</>;
  return <div style={{ marginBottom: "2.5rem" }}><ul className="rows">{items.map((f, i) => <li key={i} style={{ gridTemplateColumns: "1fr 1.4fr" }}><h3>{f.q}</h3><p>{f.a}</p></li>)}</ul></div>;
}

export function LiveStories({ lang, children }: { lang: Lang; children: ReactNode }) {
  const list = (useSite().stories || []).map((s) => ({ title: tx(s.title, lang), body: tx(s.body, lang), image: s.image && /^https:\/\//.test(s.image) ? s.image : "" })).filter((s) => s.title && s.body).slice(0, 3);
  if (!list.length) return <>{children}</>;
  const kick = { en: "Story", bn: "গল্প", hi: "कहानी" }[lang];
  return (
    <>
      {list.map((s, i) => (
        <div key={i} style={{ marginTop: i ? "1.8rem" : 0 }}>
          <figure className="pic wide"><img src={s.image || "/img/stories.svg"} alt="" loading="lazy" decoding="async" /></figure>
          <p className="kicker" style={{ marginTop: "1.2rem" }}>{kick}</p>
          <h3>{s.title}</h3>
          <p style={{ whiteSpace: "pre-line" }}>{s.body}</p>
        </div>
      ))}
    </>
  );
}

