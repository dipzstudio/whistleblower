"use client";
// Small pieces of the public pages that show content saved in the admin portal, falling back to the built-in text.
import { useEffect, useState, type ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { useSite, tx, live, contact } from "@/lib/site";

const digits = (s: string) => s.replace(/[^\d]/g, "");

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

export function ContactInfo({ lang, none }: { lang: Lang; none: string }) {
  const c = useSite().contact;
  const hours = tx(c?.hours, lang);
  const wa = c?.whatsapp ? digits(c.whatsapp) : "";
  return (
    <p>
      <LivePhone /><br />
      <LiveMail /><br />
      {wa && <><a href={`https://wa.me/${wa}`} rel="noopener">WhatsApp {c?.whatsapp}</a><br /></>}
      <span className="small">{hours || none}</span>
    </p>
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

