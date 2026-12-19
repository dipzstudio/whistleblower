"use client";
// Small pieces of the public pages that show content saved in the admin portal, falling back to the built-in text.
import { useEffect, useRef, useState, type ReactNode } from "react";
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
const SVG = {
  call: <path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 5.1 5.1l1.3-2 4 1.5v3a2 2 0 0 1-2.200 2A16 16 0 0 1 4.600 5.700 2 2 0 0 1 6.600 3.500z" />,
  wa: <path d="M12 3.200a8.800 8.800 0 0 0-7.500 13.300L3.200 20.800l4.400-1.200A8.800 8.800 0 1 0 12 3.200zm4.600 12.300c-.2.600-1.200 1.100-1.700 1.200-.5.100-1 .1-3.200-.8-2.600-1.100-4.200-3.700-4.400-3.900-.1-.2-1-1.300-1-2.500s.6-1.800.9-2c.2-.2.5-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 1.900c.1.200.1.400 0 .5l-.3.500-.4.400c-.1.200-.3.300-.1.600.2.300.7 1.200 1.600 1.900 1.100 1 2 1.300 2.300 1.400.3.100.4.100.6-.1l.8-1c.2-.2.400-.2.600-.1l1.900.9c.2.100.4.200.4.300.1.100.1.600-.1 1.200z" fill="currentColor" stroke="none" />,
  fb: <path d="M14 8.500V7c0-.7.2-1.100 1.200-1.100H17V3h-2.600C11.700 3 10.500 4.600 10.500 6.800v1.700H8.200V11.500h2.300V21H14v-9.500h2.600l.4-3z" fill="currentColor" stroke="none" />,
};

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
          const inner = (<><span className="ci-dot"><svg viewBox="0 0 24 24" width={compact ? 22 : 26} height={compact ? 22 : 26} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{SVG[k]}</svg></span><span className="ci-lbl">{LABEL[k][lang]}</span></>);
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

