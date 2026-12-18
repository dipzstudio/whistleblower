"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ui, ORG, type Lang } from "@/lib/i18n";
import { getToken } from "@/lib/api";

const KEY = "wba_lang";

export default function Header({ lang }: { lang: Lang }) {
  const path = usePathname() || `/${lang}`;
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const sync = () => setSignedIn(!!getToken());
    sync();
    window.addEventListener("wba-auth", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("wba-auth", sync); window.removeEventListener("storage", sync); };
  }, []);
  const rest = path.replace(/^\/(en|bn)/, "") || "";
  const L = (p: string) => `/${lang}${p}`;
  const cur = (p: string) => (rest === p || rest.startsWith(p + "/") ? "page" : undefined);
  const n = ui.nav;
  const label = lang === "bn" ? "ভাষা" : "Language";

  // Remember the visitor's choice on this device (and for the server, through a cookie).
  // If they chose a language before and land on a page in the other one, take them to their own.
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    if ((saved === "en" || saved === "bn") && saved !== lang) {
      document.cookie = `wba_lang=${saved}; path=/; max-age=31536000; samesite=lax`;
      window.location.replace(`/${saved}${rest}${window.location.search}${window.location.hash}`);
    }
  }, []); // eslint-disable-line

  function choose(l: Lang) {
    try { localStorage.setItem(KEY, l); } catch {}
    document.cookie = `wba_lang=${l}; path=/; max-age=31536000; samesite=lax`;
    if (l !== lang) window.location.href = `/${l}${rest}${window.location.search}${window.location.hash}`;
  }

  // Slide-in menu: lock page scroll behind it, close with Escape.
  useEffect(() => {
    document.body.classList.toggle("locked", open);
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); document.body.classList.remove("locked"); };
  }, [open]);

  return (
    <>
      <a className="skip" href="#main">{ui.skip[lang]}</a>
      <header className="top">
        <div className="wrap">
          <Link href={L("")} className="brand">
            {ORG[lang]}
            <small>{lang === "bn" ? "পশ্চিমবঙ্গ" : "West Bengal"}</small>
          </Link>

          <nav id="nav" className={`nav${open ? " open" : ""}`} aria-label="Main" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
            <button className="nav-close" onClick={() => setOpen(false)}>{lang === "bn" ? "বন্ধ" : "Close"}</button>
            <Link href={L("/what-we-do")} aria-current={cur("/what-we-do")}>{n.work[lang]}</Link>
            <Link href={L("/get-help")} aria-current={cur("/get-help")}>{n.help[lang]}</Link>
            <Link href={L("/adopt")} aria-current={cur("/adopt")}>{n.adopt[lang]}</Link>
            <Link href={L("/fundraise")} aria-current={cur("/fundraise")}>{n.fundraise[lang]}</Link>
            <Link href={L("/about")} aria-current={cur("/about")}>{n.about[lang]}</Link>
            <span className="sep" aria-hidden="true" />
            <Link href={L(signedIn ? "/account" : "/login")} aria-current={cur(signedIn ? "/account" : "/login")}>{signedIn ? n.account[lang] : n.signin[lang]}</Link>
            <Link href={L("/donate")} className="btn">{n.donate[lang]}</Link>
          </nav>

          <div className="right">
            <div className="langbox" role="group" aria-label={label}>
              <span className="lb-label">{label}</span>
              <button type="button" lang="en" aria-pressed={lang === "en"} title="English" aria-label="English" onClick={() => choose("en")}>A</button>
              <button type="button" lang="bn" aria-pressed={lang === "bn"} title="বাংলা" aria-label="বাংলা" onClick={() => choose("bn")}>অ</button>
            </div>
            <button className="menu-toggle" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(true)}>{n.menu[lang]}</button>
          </div>
        </div>
      </header>
      <div className={`scrim${open ? " open" : ""}`} onClick={() => setOpen(false)} aria-hidden="true" />
    </>
  );
}
