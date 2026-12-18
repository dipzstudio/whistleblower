"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ui, ORG, type Lang } from "@/lib/i18n";
import { getToken } from "@/lib/api";

const KEY = "wba_lang";

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#2f7d78" />
      <path d="M20 29.5s-8.5-5.2-8.5-11.3A4.7 4.7 0 0 1 20 15.4a4.7 4.7 0 0 1 8.5 2.8c0 6.100-8.500 11.300-8.500 11.300z" fill="#fff" />
      <path d="M10 12.5c3-3.600 8-5 12.500-3.800" stroke="#f6c667" strokeWidth="2.400" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export default function Header({ lang }: { lang: Lang }) {
  const path = usePathname() || `/${lang}`;
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const router = useRouter();
  const [sel, setSel] = useState<Lang>(lang);
  useEffect(() => setSel(lang), [lang]);
  useEffect(() => {
    const sync = () => setSignedIn(!!getToken());
    sync();
    window.addEventListener("wba-auth", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("wba-auth", sync); window.removeEventListener("storage", sync); };
  }, []);
  const rest = (path.replace(/^\/(en|bn)/, "") || "").replace(/\/$/, "");
  const L = (p: string) => `/${lang}${p}`;
  const cur = (p: string) => (p === "" ? (rest === "" ? "page" : undefined) : rest === p || rest.startsWith(p + "/") ? "page" : undefined);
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

  const other: Lang = lang === "en" ? "bn" : "en";
  const to = (l: Lang) => `/${l}${rest}/`;
  // Warm up the other language's page so the switch feels instant.
  useEffect(() => { try { router.prefetch(to(other)); } catch {} }, [path]); // eslint-disable-line

  function choose(l: Lang) {
    setSel(l); // the thumb slides at once, before the page changes
    try { localStorage.setItem(KEY, l); } catch {}
    document.cookie = `wba_lang=${l}; path=/; max-age=31536000; samesite=lax`;
    if (l !== lang) router.push(`${to(l)}${window.location.search}${window.location.hash}`, { scroll: false });
  }

  // Slide-in menu: lock page scroll behind it, close with Escape.
  useEffect(() => {
    document.body.classList.toggle("locked", open);
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); document.body.classList.remove("locked"); };
  }, [open]);

  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);

  return (
    <>
      <a className="skip" href="#main">{ui.skip[lang]}</a>
      <header className="top">
        <div className="wrap">
          <Link href={L("")} className="brand" aria-label={ORG[lang]}>
            <Logo />
            <span className="bn-t">{ORG[lang]}<small>{t("West Bengal", "পশ্চিমবঙ্গ")}</small></span>
          </Link>

          <nav id="nav" className={`nav${open ? " open" : ""}`} aria-label="Main" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}>
            <div className="nav-head">
              <span className="nav-title">{t("Menu", "মেনু")}</span>
              <button className="nav-close" onClick={() => setOpen(false)} aria-label={t("Close menu", "মেনু বন্ধ করুন")}>
                <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
              </button>
            </div>
            <Link href={L("")} aria-current={cur("")}>{n.home[lang]}</Link>
            <Link href={L("/get-help")} aria-current={cur("/get-help")}>{n.help[lang]}</Link>
            <Link href={L("/adopt")} aria-current={cur("/adopt")}>{n.adopt[lang]}</Link>
            <Link href={L("/fundraise")} aria-current={cur("/fundraise")}>{n.fundraise[lang]}</Link>
            <Link href={L("/about")} aria-current={cur("/about")}>{n.about[lang]}</Link>
            <Link className="only-m" href={L("/what-we-do")} aria-current={cur("/what-we-do")}>{n.work[lang]}</Link>
            <Link className="only-m" href={L("/volunteer")} aria-current={cur("/volunteer")}>{ui.foot.volunteer[lang]}</Link>
            <Link className="only-m" href={L("/contact")} aria-current={cur("/contact")}>{ui.foot.contact[lang]}</Link>
            <Link className="signin" href={L(signedIn ? "/account" : "/login")} aria-current={cur(signedIn ? "/account" : "/login")}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7" /></svg>
              {signedIn ? n.account[lang] : n.signin[lang]}
            </Link>
            <Link href={L("/donate")} className="btn donate">{n.donate[lang]}</Link>
          </nav>

          <div className="right">
            <div className="langbox" role="group" aria-label={label}>
              <svg className="globe" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.500 3 14.500 0 18M12 3c-3 3.500-3 14.500 0 18" /></svg>
              <div className="seg" data-sel={sel}>
                <span className="thumb" aria-hidden="true" />
                <button type="button" lang="en" aria-pressed={sel === "en"} title="English" aria-label="English" onClick={() => choose("en")}>E</button>
                <button type="button" lang="bn" aria-pressed={sel === "bn"} title="বাংলা" aria-label="বাংলা" onClick={() => choose("bn")}>অ</button>
              </div>
            </div>
            <Link href={L("/donate")} className="btn donate top-donate">{n.donate[lang]}</Link>
            <button className="menu-toggle" aria-expanded={open} aria-controls="nav" aria-label={n.menu[lang]} onClick={() => setOpen(true)}>
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>
      </header>
      <div className={`scrim${open ? " open" : ""}`} onClick={() => setOpen(false)} aria-hidden="true" />
    </>
  );
}
