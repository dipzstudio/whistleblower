"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { call, adminToken, setAdminToken, Me } from "./api";
import { Ic, UiProvider, Modal, Field, useUi, Badge, initials, ago } from "./ui";
import Overview from "./pages/Overview";
import Requests from "./pages/Requests";
import Donations from "./pages/Donations";
import Members from "./pages/Members";
import Content from "./pages/Content";
import Media from "./pages/Media";
import Helper from "./pages/Helper";
import Health from "./pages/Health";
import Testing from "./pages/Testing";
import Payments from "./pages/Payments";
import AiHub from "./pages/AiHub";
import Team from "./pages/Team";
import Audit from "./pages/Audit";
import Infra from "./pages/Infra";
import Fundraisers from "./pages/Fundraisers";

export type OverviewData = { users: any[]; donations: any[]; submissions: any[]; chats: any[] };
type Shell = { me: Me; overview: OverviewData | null; reloadOverview: () => void; go: (id: string) => void };
const ShellCtx = createContext<Shell>(null as any);
export const useShell = () => useContext(ShellCtx);

type Item = { id: string; label: string; icon: string; sup?: boolean; keywords?: string };
const MANAGE: Item[] = [
  { id: "overview", label: "Overview", icon: "home", keywords: "dashboard home summary" },
  { id: "requests", label: "Requests", icon: "inbox", keywords: "help adopt volunteer contact fundraise festival forms inbox" },
  { id: "donations", label: "Donations", icon: "rupee", keywords: "payments money history" },
  { id: "fundraisers", label: "Fundraisers", icon: "heart", keywords: "campaigns qr verify raise money cases" },
  { id: "members", label: "Members", icon: "users", keywords: "people users accounts" },
  { id: "content", label: "Site content", icon: "edit", keywords: "banner contact stories faq text office map" },
  { id: "media", label: "Pictures", icon: "image", keywords: "images photos upload media" },
  { id: "helper", label: "Helper questions", icon: "chat", keywords: "chat bot questions askme" },
];
const PLATFORM: Item[] = [
  { id: "health", label: "Health and uptime", icon: "pulse", sup: true, keywords: "status availability monitoring" },
  { id: "testing", label: "Testing lab", icon: "flask", sup: true, keywords: "test diagnose check" },
  { id: "payments", label: "Payments", icon: "card", sup: true, keywords: "gateway razorpay integration" },
  { id: "ai", label: "AI", icon: "spark", sup: true, keywords: "configuration usage openrouter model keys nvidia fallback chain tokens requests failures speed report documents" },
  { id: "team", label: "Team and security", icon: "shield", sup: true, keywords: "admins passwords roles" },
  { id: "audit", label: "Audit log", icon: "list", sup: true, keywords: "history changes who" },
  { id: "infra", label: "Infrastructure", icon: "server", sup: true, keywords: "database env variables tables" },
];
const ALL = [...MANAGE, ...PLATFORM];

function useHash() {
  const [h, setH] = useState("overview");
  useEffect(() => {
    const read = () => setH((location.hash.replace(/^#\/?/, "") || "overview").split("?")[0]);
    read(); window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return h;
}

/* ================= sign in ================= */
function Login({ onIn }: { onIn: (m: Me) => void }) {
  const [id, setId] = useState(""), [pw, setPw] = useState(""), [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const r = await call("/api/auth/login", { identifier: id, password: pw });
    if (!r.ok) { setBusy(false); setErr(r.status === 429 ? "Too many attempts. Please wait a few minutes." : r.status === 0 ? "Cannot reach the server." : "That email, username or password is not right."); return; }
    setAdminToken(r.data.token);
    const s = await call("/api/admin/session");
    setBusy(false);
    if (!s.ok) { setAdminToken(null); setErr("This account does not have admin access."); return; }
    onIn(s.data.user);
  }
  return (
    <main className="login">
      <section className="login-art">
        <div className="brand-mark"><svg width="34" height="34" viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="#fff" /><path d="M20 29.5s-8.5-5.2-8.5-11.3A4.7 4.7 0 0 1 20 15.4a4.7 4.7 0 0 1 8.5 2.8c0 6.1-8.5 11.3-8.5 11.3z" fill="#2f7d78" /><path d="M10 12.5c3-3.6 8-5 12.5-3.8" stroke="#f6c667" strokeWidth="2.4" strokeLinecap="round" fill="none" /></svg><span>Whistle Blower Association</span></div>
        <div className="login-copy">
          <h1>Everything the association needs, in one calm place.</h1>
          <p>Answer requests, look after members and donations, and keep the website up to date.</p>
          <ul><li><Ic n="check" s={16} />Requests from the website arrive here</li><li><Ic n="check" s={16} />Change text and pictures without a developer</li><li><Ic n="check" s={16} />Every change is recorded</li></ul>
        </div>
        <svg className="login-wave" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120 C120 60 220 180 340 120 S520 70 600 110 V200 H0Z" fill="rgba(255,255,255,.06)" /><path d="M0 150 C140 100 240 200 360 150 S540 110 600 140 V200 H0Z" fill="rgba(255,255,255,.08)" /></svg>
      </section>
      <section className="login-form">
        <form onSubmit={go} noValidate>
          <h2>Sign in</h2>
          <p className="muted">Staff only. Use the account the super admin gave you.</p>
          <Field label="Email or username"><input value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" autoFocus required /></Field>
          <Field label="Password">
            <div className="pw"><input type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" required />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}><Ic n="eye" s={18} /></button></div>
          </Field>
          {err && <p className="form-err" role="alert"><Ic n="warn" s={16} />{err}</p>}
          <button className="btn primary wide" disabled={busy || !id || !pw}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      </section>
    </main>
  );
}

/* ================= change password ================= */
function PasswordModal({ onClose }: { onClose: () => void }) {
  const { toast } = useUi();
  const [cur, setCur] = useState(""), [next, setNext] = useState(""), [again, setAgain] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  async function save() {
    if (next.length < 8) return setErr("Use at least 8 characters.");
    if (next !== again) return setErr("The two new passwords do not match.");
    setBusy(true); setErr("");
    const r = await call("/api/admin/password", { current: cur, next });
    setBusy(false);
    if (!r.ok) return setErr(r.status === 401 ? "Your current password is not right." : r.status === 429 ? "Too many tries. Wait a few minutes." : "Could not save. Try again.");
    toast("Password changed"); onClose();
  }
  return (
    <Modal title="Change your password" onClose={onClose} small foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" disabled={busy || !cur || !next} onClick={save}>{busy ? "Saving…" : "Save password"}</button></>}>
      <div className="form-grid one">
        <Field label="Current password"><input type="password" value={cur} onChange={(e) => setCur(e.target.value)} autoComplete="current-password" /></Field>
        <Field label="New password" hint="At least 8 characters."><input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" /></Field>
        <Field label="New password again"><input type="password" value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" /></Field>
      </div>
      {err && <p className="form-err" role="alert"><Ic n="warn" s={16} />{err}</p>}
    </Modal>
  );
}

/* ================= jump palette ================= */
function Palette({ items, onGo, onClose }: { items: Item[]; onGo: (id: string) => void; onClose: () => void }) {
  const [q, setQ] = useState(""), [i, setI] = useState(0);
  const list = items.filter((x) => (x.label + " " + (x.keywords || "")).toLowerCase().includes(q.toLowerCase()));
  useEffect(() => setI(0), [q]);
  function key(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setI((v) => Math.min(list.length - 1, v + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setI((v) => Math.max(0, v - 1)); }
    else if (e.key === "Enter" && list[i]) { onGo(list[i].id); onClose(); }
    else if (e.key === "Escape") onClose();
  }
  return (
    <div className="scrim top" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="palette" role="dialog" aria-label="Jump to a page">
        <div className="palette-in"><Ic n="search" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={key} placeholder="Jump to a page…" aria-label="Jump to a page" /><kbd>Esc</kbd></div>
        <ul>{list.map((x, k) => <li key={x.id}><button className={k === i ? "on" : ""} onMouseEnter={() => setI(k)} onClick={() => { onGo(x.id); onClose(); }}><Ic n={x.icon} />{x.label}{x.sup && <Badge tone="amber">Super admin</Badge>}</button></li>)}
          {!list.length && <li className="none">No page matches “{q}”.</li>}</ul>
      </div>
    </div>
  );
}

/* ================= the shell ================= */
function Portal({ me, onOut }: { me: Me; onOut: () => void }) {
  const hash = useHash();
  const isSuper = me.role === "superadmin";
  const nav = isSuper ? ALL : MANAGE;
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [navOpen, setNavOpen] = useState(false), [menu, setMenu] = useState(false), [pal, setPal] = useState(false), [pw, setPw] = useState(false), [bell, setBell] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null), bellRef = useRef<HTMLDivElement>(null);

  const reloadOverview = useCallback(async () => { const r = await call("/api/admin/overview"); if (r.ok) setOverview(r.data); }, []);
  useEffect(() => { reloadOverview(); const t = setInterval(reloadOverview, 90000); return () => clearInterval(t); }, [reloadOverview]);

  const go = useCallback((id: string) => { location.hash = "/" + id; setNavOpen(false); window.scrollTo(0, 0); }, []);
  const page = nav.find((n) => n.id === hash) || (ALL.some((n) => n.id === hash) ? null : nav[0]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPal((v) => !v); } };
    const d = (e: PointerEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBell(false); };
    window.addEventListener("keydown", k); window.addEventListener("pointerdown", d);
    return () => { window.removeEventListener("keydown", k); window.removeEventListener("pointerdown", d); };
  }, []);
  useEffect(() => { document.title = `${page?.label || "Admin"} · Whistle Blower Association admin`; }, [page]);

  const fresh = useMemo(() => (overview?.submissions || []).filter((s) => s.status === "new"), [overview]);
  const badge: Record<string, number> = { requests: fresh.length };
  const ctx: Shell = { me, overview, reloadOverview, go };

  const view = (() => {
    switch (page?.id) {
      case "overview": return <Overview />;
      case "requests": return <Requests />;
      case "donations": return <Donations />;
      case "fundraisers": return <Fundraisers />;
      case "members": return <Members />;
      case "content": return <Content />;
      case "media": return <Media />;
      case "helper": return <Helper />;
      case "health": return <Health />;
      case "testing": return <Testing />;
      case "payments": return <Payments />;
      case "ai": return <AiHub />;
      case "ai-usage": return <AiHub start="usage" />;
      case "team": return <Team />;
      case "audit": return <Audit />;
      case "infra": return <Infra />;
      default: return <div className="card"><div className="card-b"><h3>Page not found</h3><p className="muted">That page does not exist, or needs the super admin role.</p><button className="btn primary" onClick={() => go("overview")}>Back to overview</button></div></div>;
    }
  })();

  const NavBtn = (n: Item) => (
    <a key={n.id} href={`#/${n.id}`} className={`nav-i${page?.id === n.id ? " on" : ""}`} onClick={() => setNavOpen(false)} aria-current={page?.id === n.id ? "page" : undefined}>
      <Ic n={n.icon} /><span>{n.label}</span>{!!badge[n.id] && <em>{badge[n.id]}</em>}
    </a>
  );

  return (
    <ShellCtx.Provider value={ctx}>
      <div className={`shell${navOpen ? " nav-open" : ""}`}>
        <header className="top">
          <button className="icon-btn only-sm" onClick={() => setNavOpen(!navOpen)} aria-label="Menu"><Ic n="menu" /></button>
          <a className="logo" href="#/overview"><svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#2f7d78" /><path d="M20 29.5s-8.5-5.2-8.5-11.3A4.7 4.7 0 0 1 20 15.4a4.7 4.7 0 0 1 8.5 2.8c0 6.1-8.5 11.3-8.5 11.3z" fill="#fff" /><path d="M10 12.5c3-3.6 8-5 12.5-3.8" stroke="#f6c667" strokeWidth="2.4" strokeLinecap="round" fill="none" /></svg><span>Whistle Blower<small>Admin</small></span></a>
          <button className="jump" onClick={() => setPal(true)}><Ic n="search" s={16} /><span>Search or jump to…</span><kbd>Ctrl K</kbd></button>
          <div className="top-r">
            <a className="icon-btn hide-sm" href="/" target="_blank" rel="noopener" aria-label="Open the public website" title="Open the public website"><Ic n="external" /></a>
            <div className="pop-wrap" ref={bellRef}>
              <button className="icon-btn" onClick={() => setBell(!bell)} aria-label={`Notifications${fresh.length ? `, ${fresh.length} new` : ""}`} aria-expanded={bell}><Ic n="bell" />{fresh.length > 0 && <i className="dotb">{fresh.length > 9 ? "9+" : fresh.length}</i>}</button>
              {bell && (
                <div className="pop bellpop">
                  <h4>New requests</h4>
                  {fresh.length === 0 ? <p className="muted pad">You are all caught up.</p> : fresh.slice(0, 5).map((s) => <button key={s.id} onClick={() => { setBell(false); go("requests"); }}><b>{s.type}</b><span>{ago(s.created_at)}</span></button>)}
                  {fresh.length > 0 && <button className="more" onClick={() => { setBell(false); go("requests"); }}>Open requests</button>}
                </div>
              )}
            </div>
            <div className="pop-wrap" ref={menuRef}>
              <button className="me" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-haspopup="menu"><span className="av">{initials(me.name)}</span><span className="me-t hide-sm"><b>{me.name}</b><small>{isSuper ? "Super admin" : "Admin"}</small></span><Ic n="chevron" s={14} /></button>
              {menu && (
                <div className="pop mepop" role="menu">
                  <div className="who"><span className="av big">{initials(me.name)}</span><div><b>{me.name}</b><small>{me.email}</small><Badge tone={isSuper ? "amber" : "teal"}>{isSuper ? "Super admin" : "Admin"}</Badge></div></div>
                  <button role="menuitem" onClick={() => { setMenu(false); setPw(true); }}><Ic n="key" />Change password</button>
                  <button role="menuitem" onClick={() => { setMenu(false); onOut(); }}><Ic n="logout" />Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <aside className="side" aria-label="Main">
          <nav>
            <p className="grp">Manage</p>
            {MANAGE.map(NavBtn)}
            {isSuper && <><p className="grp">Platform <Ic n="lock" s={12} /></p>{PLATFORM.map(NavBtn)}</>}
          </nav>
          <div className="side-f"><span className="live" /> Signed in as <b>{isSuper ? "super admin" : "admin"}</b></div>
        </aside>
        <div className="veil" onClick={() => setNavOpen(false)} />

        <main className="main" id="main">{view}</main>
      </div>
      {pal && <Palette items={nav} onGo={go} onClose={() => setPal(false)} />}
      {pw && <PasswordModal onClose={() => setPw(false)} />}
    </ShellCtx.Provider>
  );
}

export default function AdminApp() {
  const [me, setMe] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    (async () => {
      if (adminToken()) { const r = await call("/api/admin/session"); if (r.ok) setMe(r.data.user); else if (r.status === 401 || r.status === 403) setAdminToken(null); }
      setReady(true);
    })();
    const out = () => { setAdminToken(null); setMe(null); };
    window.addEventListener("wba-admin-out", out);
    return () => window.removeEventListener("wba-admin-out", out);
  }, []);
  if (!ready) return <div className="boot"><span className="spin" /></div>;
  return (
    <UiProvider>
      {me ? <Portal me={me} onOut={() => { setAdminToken(null); setMe(null); }} /> : <Login onIn={setMe} />}
    </UiProvider>
  );
}
