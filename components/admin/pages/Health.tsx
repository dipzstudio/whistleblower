"use client";
import { useEffect, useMemo, useState } from "react";
import { call, API_BASE } from "../api";
import { PageHead, Card, Ic, Badge, Toggle, Skeleton, ErrorBox, Spark, ago } from "../ui";

const META: Record<string, { label: string; icon: string; text: string }> = {
  api: { label: "API (Cloudflare Worker)", icon: "server", text: "Receives every form, login and chat message." },
  database: { label: "Database (Supabase)", icon: "list", text: "Stores members, donations and requests." },
  storage: { label: "Picture storage", icon: "image", text: "Holds the photos you upload." },
  website: { label: "Public website", icon: "globe", text: "Cloudflare Pages, the site visitors see." },
  ai: { label: "AI keys", icon: "spark", text: "OpenRouter keys for the helper chat." },
};

export default function Health() {
  const [d, setD] = useState<any>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [auto, setAuto] = useState(true), [apiMs, setApiMs] = useState<number | null>(null), [at, setAt] = useState<Date | null>(null);
  async function run() {
    setBusy(true); setErr("");
    const t = Date.now();
    try { await fetch(API_BASE + "/health", { cache: "no-store" }); } catch {}
    setApiMs(Date.now() - t);
    const r = await call("/api/super/health");
    setBusy(false);
    if (r.ok) { setD(r.data); setAt(new Date()); } else setErr(r.status === 0 ? "The API did not answer. That itself is the finding: the Worker may be down." : "Could not run the checks.");
  }
  useEffect(() => { run(); }, []);
  useEffect(() => { if (!auto) return; const t = setInterval(run, 30 * 60000); return () => clearInterval(t); }, [auto]);

  const hist: any[] = useMemo(() => [...(d?.history || [])].reverse().slice(-60), [d]);
  const uptime = hist.length ? Math.round((hist.filter((h) => h.ok).length / hist.length) * 1000) / 10 : null;
  const checks = d ? { ...d.now, api: { ok: true, ms: apiMs ?? 0 } } : null;
  const bad = checks ? Object.entries(checks).filter(([k, v]: any) => !v.ok && k !== "ai") : [];

  return (
    <>
      <PageHead icon="pulse" title="Health and uptime" sub="Live checks of everything the website depends on. Every run is saved to build the history below."
        actions={<><label className="inline-toggle"><Toggle on={auto} onChange={setAuto} label="Check every 30 minutes" /><span>Check every 30 minutes</span></label><button className="btn primary" onClick={run} disabled={busy}><span className={busy ? "spin-i" : ""}><Ic n="refresh" s={16} /></span>Run checks now</button></>} />
      {err && <ErrorBox msg={err} retry={run} />}
      {!checks ? <Card><Skeleton rows={6} /></Card> : (
        <>
          <div className={`banner-status ${bad.length ? "bad" : "good"}`}>
            <Ic n={bad.length ? "warn" : "check"} s={22} />
            <div><b>{bad.length ? `${bad.length} problem${bad.length > 1 ? "s" : ""} found` : "All systems working"}</b><span>{bad.length ? `Failing: ${bad.map(([k]) => META[k]?.label).join(", ")}` : "The website, database and storage all answered."} · checked {at ? ago(at.toISOString()) : ""}</span></div>
            {uptime !== null && <div className="big-num"><b>{uptime}%</b><span>up in the last {hist.length} checks</span></div>}
          </div>
          <div className="health-grid">
            {Object.entries(META).map(([k, m]) => {
              const c = (checks as any)[k];
              return (
                <div key={k} className={`hcard ${c.ok ? "ok" : "bad"}`}>
                  <div className="hcard-top"><span className="stat-ic"><Ic n={m.icon} s={18} /></span><Badge tone={c.ok ? "green" : "red"}>{c.ok ? (k === "ai" ? "Configured" : "Working") : k === "ai" ? "No keys" : "Down"}</Badge></div>
                  <h4>{m.label}</h4><p>{m.text}</p>
                  <div className="hcard-f">{k === "ai" ? <span>{c.detail}</span> : <span>{c.ms} ms</span>}{k === "database" && hist.length > 1 && <Spark data={hist.map((h) => h.ms || 0)} />}</div>
                </div>);
            })}
          </div>
          <Card title="History" sub="Each bar is one check. Green worked, red failed. Newest on the right.">
            {hist.length === 0 ? <p className="muted">History will fill in as checks run.</p> : (
              <div className="hist" role="img" aria-label="Check history">{hist.map((h, i) => <i key={i} className={h.ok ? "ok" : "bad"} title={`${h.ok ? "Working" : "Failed"} · ${new Date(h.created_at).toLocaleString("en-IN")}`} />)}</div>)}
            <p className="muted small">Checks run while this page is open. To be told when the site is down while nobody is looking, add a free uptime monitor (for example UptimeRobot) pointing at the website and the API address.</p>
          </Card>
        </>
      )}
    </>
  );
}
