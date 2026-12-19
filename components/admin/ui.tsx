"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { call } from "./api";

/* ---------- icons ---------- */
const P: Record<string, string> = {
  home: "M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6",
  inbox: "M3 13l3-8h12l3 8M3 13v6h18v-6M3 13h5l1 3h6l1-3h5",
  rupee: "M6 4h12M6 9h12M9 4c6 0 6 9 0 9H6l8 8",
  users: "M16 20v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7M21 20v-1a4 4 0 00-3-3.9M16 4.1a3.5 3.5 0 010 6.8",
  edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.5h.01",
  chat: "M4 5h16v11H9l-5 4z",
  cog: "M12 15a3 3 0 100-6 3 3 0 000 6M19 12a7 7 0 00-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 00-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 00-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 005 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 002 1.2l.4 2.6h4l.4-2.6a7 7 0 002-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z",
  pulse: "M3 12h4l3-8 4 16 3-8h4",
  flask: "M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M8 15h8",
  card: "M3 6h18v12H3zM3 10h18M7 15h3",
  spark: "M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  server: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01",
  search: "M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5",
  bell: "M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4",
  menu: "M4 7h16M4 12h16M4 17h16",
  x: "M5 5l14 14M19 5L5 19",
  check: "M5 12l5 5 9-10",
  plus: "M12 5v14M5 12h14",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  download: "M12 4v11M7 11l5 5 5-5M5 20h14",
  upload: "M12 16V5M7 9l5-5 5 5M5 20h14",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  chevron: "M6 9l6 6 6-6",
  chevR: "M9 6l6 6-6 6",
  copy: "M9 9h11v11H9zM5 15V4h11",
  logout: "M9 4H4v16h5M16 8l4 4-4 4M20 12H9",
  lock: "M6 11h12v10H6zM8 11V8a4 4 0 118 0v3",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 100-6 3 3 0 000 6",
  refresh: "M20 6v5h-5M4 18v-5h5M5.6 9A7 7 0 0118 7.5L20 11M18.4 15A7 7 0 016 16.5L4 13",
  play: "M7 4l13 8-13 8z",
  heart: "M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z",
  key: "M14 10a4 4 0 11-3.5 2L4 18.5V21h3v-2h2v-2h2l1.2-1.2",
  map: "M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11M12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5",
  mega: "M3 11v3h3l8 4V7L6 11zM18 9a4 4 0 010 6",
  book: "M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 21V5",
  help: "M9 9a3 3 0 115 2c-1 1-2 1.5-2 3M12 18h.01M12 3a9 9 0 100 18 9 9 0 000-18",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2",
  warn: "M12 4l9 16H3zM12 10v4M12 17.5h.01",
  info: "M12 3a9 9 0 100 18 9 9 0 000-18M12 11v5M12 8h.01",
  dot: "M12 12h.01",
  globe: "M12 3a9 9 0 100 18 9 9 0 000-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  filter: "M4 5h16l-6 8v6l-4-2v-4z",
};
export function Ic({ n, s = 18 }: { n: string; s?: number }) {
  return <svg className="ic" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n] || P.dot} /></svg>;
}

/* ---------- formatting ---------- */
export const rupee = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const dt = (s?: string | null) => (s ? new Date(s).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "");
export const dd = (s?: string | null) => (s ? new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");
export function ago(s?: string | null) {
  if (!s) return "";
  const m = Math.max(0, (Date.now() - new Date(s).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${Math.floor(m)} min ago`;
  if (m < 1440) return `${Math.floor(m / 60)} hr ago`;
  if (m < 43200) return `${Math.floor(m / 1440)} day${m >= 2880 ? "s" : ""} ago`;
  return dd(s);
}
export const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "?";
export function days(n: number): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); out.push(dayKey(d.toISOString())); }
  return out;
}
export const dayKey = (s: string) => { const d = new Date(s); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
export function csv(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]);
  const esc = (v: unknown) => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const text = [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}

/* ---------- loading data ---------- */
export function useApi<T = any>(path: string | null, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!!path);
  const [error, setError] = useState("");
  const n = useRef(0);
  const load = useCallback(async () => {
    if (!path) return;
    const id = ++n.current;
    setLoading(true); setError("");
    const r = await call(path);
    if (id !== n.current) return;
    if (r.ok) setData(r.data as T); else setError(r.status === 0 ? "Cannot reach the server. Check your connection." : r.status === 403 ? "Your role cannot open this." : "Something went wrong loading this.");
    setLoading(false);
  }, [path]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load, ...deps]);
  return { data, loading, error, reload: load, setData };
}

/* ---------- toasts and confirm ---------- */
type Toast = { id: number; msg: string; tone: "ok" | "err" | "info" };
type Ask = { title: string; body?: React.ReactNode; yes?: string; danger?: boolean };
const Ctx = createContext<{ toast: (m: string, t?: Toast["tone"]) => void; ask: (a: Ask) => Promise<boolean> }>({ toast: () => {}, ask: async () => false });
export const useUi = () => useContext(Ctx);

export function UiProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dlg, setDlg] = useState<(Ask & { done: (v: boolean) => void }) | null>(null);
  const seq = useRef(0);
  const toast = useCallback((msg: string, tone: Toast["tone"] = "ok") => {
    const id = ++seq.current;
    setToasts((t) => [...t.slice(-3), { id, msg, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);
  const ask = useCallback((a: Ask) => new Promise<boolean>((done) => setDlg({ ...a, done })), []);
  const v = useMemo(() => ({ toast, ask }), [toast, ask]);
  const close = (r: boolean) => { dlg?.done(r); setDlg(null); };
  return (
    <Ctx.Provider value={v}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.tone}`}><Ic n={t.tone === "err" ? "warn" : t.tone === "info" ? "info" : "check"} s={16} />{t.msg}</div>
        ))}
      </div>
      {dlg && (
        <Modal title={dlg.title} onClose={() => close(false)} small
          foot={<><button className="btn ghost" onClick={() => close(false)}>Cancel</button><button className={`btn ${dlg.danger ? "danger" : "primary"}`} onClick={() => close(true)} autoFocus>{dlg.yes || "Confirm"}</button></>}>
          {dlg.body}
        </Modal>
      )}
    </Ctx.Provider>
  );
}

/* ---------- overlays ---------- */
function useEsc(fn: () => void) {
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") fn(); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [fn]);
}
export function Modal({ title, children, onClose, foot, small, wide }: { title: string; children: React.ReactNode; onClose: () => void; foot?: React.ReactNode; small?: boolean; wide?: boolean }) {
  useEsc(onClose);
  return (
    <div className="scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal${small ? " small" : ""}${wide ? " wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-h"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="Close"><Ic n="x" /></button></div>
        <div className="modal-b">{children}</div>
        {foot && <div className="modal-f">{foot}</div>}
      </div>
    </div>
  );
}
export function Drawer({ open, title, sub, children, onClose, foot }: { open: boolean; title: string; sub?: React.ReactNode; children: React.ReactNode; onClose: () => void; foot?: React.ReactNode }) {
  useEsc(() => open && onClose());
  return (
    <>
      <div className={`scrim drawer-scrim${open ? " on" : ""}`} onMouseDown={onClose} />
      <aside className={`drawer${open ? " on" : ""}`} aria-hidden={!open} aria-label={title}>
        <div className="drawer-h"><div><h3>{title}</h3>{sub && <div className="sub">{sub}</div>}</div><button className="icon-btn" onClick={onClose} aria-label="Close"><Ic n="x" /></button></div>
        <div className="drawer-b">{open && children}</div>
        {foot && open && <div className="drawer-f">{foot}</div>}
      </aside>
    </>
  );
}

/* ---------- small pieces ---------- */
export function Badge({ tone = "grey", children }: { tone?: "grey" | "green" | "amber" | "red" | "blue" | "teal"; children: React.ReactNode }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
export const statusTone = (s: string) => ({ new: "amber", "in progress": "blue", done: "green", spam: "grey", test: "grey", pending: "amber", received: "green", failed: "red", refunded: "blue", member: "grey", admin: "teal", superadmin: "amber" } as Record<string, any>)[s] || "grey";

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={`toggle${on ? " on" : ""}`} onClick={() => onChange(!on)}><span /></button>;
}
export function Tabs({ items, value, onChange }: { items: { id: string; label: string; count?: number }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="tabs" role="tablist">
      {items.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} className={value === t.id ? "on" : ""} onClick={() => onChange(t.id)}>
          {t.label}{t.count !== undefined && <em>{t.count}</em>}
        </button>
      ))}
    </div>
  );
}
export function Segment({ options, value, onChange }: { options: { v: string; l: string }[]; value: string; onChange: (v: string) => void }) {
  return <div className="segment">{options.map((o) => <button type="button" key={o.v} className={value === o.v ? "on" : ""} onClick={() => onChange(o.v)}>{o.l}</button>)}</div>;
}
export function Field({ label, hint, children, wide }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return <label className={`fld${wide ? " wide" : ""}`}><span className="fld-l">{label}</span>{children}{hint && <span className="fld-h">{hint}</span>}</label>;
}
export function Card({ title, sub, action, children, pad = true, className = "" }: { title?: string; sub?: string; action?: React.ReactNode; children: React.ReactNode; pad?: boolean; className?: string }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && <header className="card-h"><div><h3>{title}</h3>{sub && <p>{sub}</p>}</div>{action}</header>}
      <div className={pad ? "card-b" : ""}>{children}</div>
    </section>
  );
}
export function PageHead({ title, sub, actions, icon }: { title: string; sub?: string; actions?: React.ReactNode; icon?: string }) {
  return (
    <div className="page-h">
      <div>{icon && <span className="page-ic"><Ic n={icon} s={20} /></span>}<div><h1>{title}</h1>{sub && <p>{sub}</p>}</div></div>
      {actions && <div className="page-a">{actions}</div>}
    </div>
  );
}
// Inside a tabbed page the title is already shown, so only the action buttons are kept.
export function SubHead({ embedded, ...p }: { embedded?: boolean; title: string; sub?: string; actions?: React.ReactNode; icon?: string }) {
  if (!embedded) return <PageHead {...p} />;
  return p.actions ? <div className="sub-head"><p>{p.sub}</p><div className="page-a">{p.actions}</div></div> : null;
}
export function Empty({ icon = "inbox", title, text, action }: { icon?: string; title: string; text?: string; action?: React.ReactNode }) {
  return <div className="empty"><span><Ic n={icon} s={26} /></span><h4>{title}</h4>{text && <p>{text}</p>}{action}</div>;
}
export function Skeleton({ rows = 5 }: { rows?: number }) {
  return <div className="skel">{Array.from({ length: rows }).map((_, i) => <i key={i} style={{ width: `${60 + ((i * 17) % 40)}%` }} />)}</div>;
}
export function ErrorBox({ msg, retry }: { msg: string; retry?: () => void }) {
  return <div className="errbox"><Ic n="warn" />{msg}{retry && <button className="btn ghost sm" onClick={retry}>Try again</button>}</div>;
}
export function Stat({ label, value, sub, icon, tone = "teal", spark }: { label: string; value: React.ReactNode; sub?: React.ReactNode; icon: string; tone?: string; spark?: number[] }) {
  return (
    <div className={`stat ${tone}`}>
      <div className="stat-top"><span className="stat-ic"><Ic n={icon} s={18} /></span><span className="stat-l">{label}</span></div>
      <div className="stat-v">{value}</div>
      <div className="stat-f">{sub && <span>{sub}</span>}{spark && <Spark data={spark} />}</div>
    </div>
  );
}

/* ---------- charts (plain SVG) ---------- */
export function Spark({ data, w = 84, h = 28 }: { data: number[]; w?: number; h?: number }) {
  const max = Math.max(...data, 1);
  const pts = data.map((v, i) => `${(i / Math.max(data.length - 1, 1)) * w},${h - 3 - (v / max) * (h - 6)}`).join(" ");
  return <svg className="spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}
export function Bars({ labels, series, h = 190 }: { labels: string[]; series: { name: string; color: string; data: number[] }[]; h?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, padL = 30, padB = 24, padT = 10;
  const max = Math.max(1, ...series.flatMap((s) => s.data));
  const nice = Math.max(1, Math.ceil(max / 4) * 4);
  const gw = (W - padL) / labels.length, bw = Math.min(14, (gw - 6) / series.length);
  const y = (v: number) => padT + (h - padT - padB) * (1 - v / nice);
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${h}`} role="img" aria-label="Bar chart" onMouseLeave={() => setHover(null)}>
        {[0, 1, 2, 3, 4].map((i) => { const v = (nice / 4) * i; return <g key={i}><line x1={padL} x2={W} y1={y(v)} y2={y(v)} className="grid" /><text x={padL - 6} y={y(v) + 4} textAnchor="end" className="axis">{Math.round(v)}</text></g>; })}
        {labels.map((l, i) => {
          const x0 = padL + i * gw + (gw - bw * series.length) / 2;
          return (
            <g key={l} onMouseEnter={() => setHover(i)}>
              <rect x={padL + i * gw} y={padT} width={gw} height={h - padT - padB} fill="transparent" />
              {hover === i && <rect x={padL + i * gw} y={padT} width={gw} height={h - padT - padB} className="hov" />}
              {series.map((s, k) => <rect key={s.name} x={x0 + k * bw} y={y(s.data[i])} width={bw - 1} height={Math.max(0, h - padB - y(s.data[i]))} rx="3" fill={s.color} />)}
              {(i % Math.ceil(labels.length / 7) === 0 || i === labels.length - 1) && <text x={padL + i * gw + gw / 2} y={h - 6} textAnchor="middle" className="axis">{new Date(l).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</text>}
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div className="tip" style={{ left: `${((padL + hover * gw + gw / 2) / W) * 100}%` }}>
          <b>{new Date(labels[hover]).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</b>
          {series.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}: {s.data[hover]}</span>)}
        </div>
      )}
      <div className="legend">{series.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}</div>
    </div>
  );
}
export function BarList({ items, fmt }: { items: { label: string; value: number; tone?: string }[]; fmt?: (n: number) => string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="barlist">
      {items.map((i) => (
        <li key={i.label}><div><span>{i.label}</span><b>{fmt ? fmt(i.value) : i.value}</b></div><i><u className={i.tone || ""} style={{ width: `${(i.value / max) * 100}%` }} /></i></li>
      ))}
    </ul>
  );
}

/* ---------- data table ---------- */
export type Col<T> = { key: string; label: string; render?: (r: T) => React.ReactNode; sort?: (r: T) => string | number; w?: string; cls?: string };
export function DataTable<T extends { id?: number | string }>({ rows, cols, onRow, search, pageSize = 12, empty, toolbar, loading, rowKey }: {
  rows: T[]; cols: Col<T>[]; onRow?: (r: T) => void; search?: (r: T) => string; pageSize?: number; empty?: React.ReactNode; toolbar?: React.ReactNode; loading?: boolean; rowKey?: (r: T, i: number) => string | number;
}) {
  const [qs, setQs] = useState("");
  const [sort, setSort] = useState<{ k: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);
  const list = useMemo(() => {
    let r = rows;
    if (qs.trim() && search) { const q = qs.toLowerCase(); r = r.filter((x) => search(x).toLowerCase().includes(q)); }
    if (sort) { const c = cols.find((x) => x.key === sort.k); if (c?.sort) { const f = c.sort; r = [...r].sort((a, b) => (f(a) > f(b) ? 1 : f(a) < f(b) ? -1 : 0) * sort.dir); } }
    return r;
  }, [rows, qs, sort, cols, search]);
  useEffect(() => setPage(0), [qs, rows.length]);
  const pages = Math.max(1, Math.ceil(list.length / pageSize));
  const cur = list.slice(page * pageSize, page * pageSize + pageSize);
  return (
    <div className="dt">
      {(search || toolbar) && (
        <div className="dt-bar">
          {search && <div className="searchbox"><Ic n="search" s={16} /><input value={qs} onChange={(e) => setQs(e.target.value)} placeholder="Search…" aria-label="Search" /></div>}
          <div className="dt-tools">{toolbar}</div>
        </div>
      )}
      <div className="dt-scroll">
        <table>
          <thead><tr>{cols.map((c) => (
            <th key={c.key} style={{ width: c.w }} className={c.cls}>
              {c.sort ? <button onClick={() => setSort((s) => (s?.k === c.key ? { k: c.key, dir: (s.dir * -1) as 1 | -1 } : { k: c.key, dir: 1 }))}>{c.label}<span className={`sortic${sort?.k === c.key ? " on" : ""}`}>{sort?.k === c.key ? (sort.dir === 1 ? "↑" : "↓") : "↕"}</span></button> : c.label}
            </th>))}</tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={cols.length}><Skeleton rows={6} /></td></tr>
              : cur.length === 0 ? <tr><td colSpan={cols.length}>{empty || <Empty title="Nothing here yet" />}</td></tr>
              : cur.map((r, i) => (
                <tr key={rowKey ? rowKey(r, i) : (r.id ?? i)} className={onRow ? "click" : ""} onClick={() => onRow?.(r)} tabIndex={onRow ? 0 : undefined} onKeyDown={(e) => { if (onRow && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onRow(r); } }}>
                  {cols.map((c) => <td key={c.key} className={c.cls}>{c.render ? c.render(r) : String((r as any)[c.key] ?? "")}</td>)}
                </tr>))}
          </tbody>
        </table>
      </div>
      {list.length > pageSize && (
        <div className="dt-foot">
          <span>{page * pageSize + 1}–{Math.min(list.length, page * pageSize + pageSize)} of {list.length}</span>
          <div><button className="btn ghost sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button><button className="btn ghost sm" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next</button></div>
        </div>
      )}
    </div>
  );
}
