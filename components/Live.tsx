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
// Round icons cropped from the supplied artwork (public/img/contact-*.png). All three are the same size.
const ICON_SRC = { call: "/img/contact-call.png", wa: "/img/contact-wa.png", fb: "/img/contact-fb.png" } as const;

// Call, WhatsApp and Facebook buttons. A missing detail shows a short message that disappears after 5 seconds.
export function ContactButtons({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const c = useSite().contact;
  const org = ORG[lang];
  const [msg, setMsg] = useState("");
  // On a phone the links open the app in place (the phone hands them to WhatsApp / Facebook); on a computer they open a new tab.
  const [phone, setPhone] = useState(false);
  useEffect(() => { setPhone(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (window.matchMedia("(pointer: coarse)").matches && window.matchMedia("(max-width: 900px)").matches)); }, []);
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
          const inner = (<><span className="ci-dot"><img src={ICON_SRC[k]} width={compact ? 46 : 62} height={compact ? 46 : 62} alt="" decoding="async" draggable={false} /></span><span className="ci-lbl">{LABEL[k][lang]}</span></>);
          return (
            <li key={k}>
              {href
                ? <a className={`ci ci-${k}`} href={href} {...(k === "call" || phone ? {} : { target: "_blank", rel: "noopener noreferrer" })} onClick={() => setMsg("")}>{inner}</a>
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

