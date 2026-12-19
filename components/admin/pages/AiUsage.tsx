"use client";
// AI usage: requests, tokens, speed and failures, from the ai_usage log.
import { useMemo, useState } from "react";
import { useApi, PageHead, SubHead, Card, Stat, Bars, BarList, Badge, Segment, DataTable, Ic, Skeleton, ErrorBox, days, dayKey, dt, csv, type Col } from "../ui";

type Row = { created_at: string; feature: string; source: string; key_slot: number | null; model: string; attempt: number | null; ok: boolean; status: number | null; tokens_in: number; tokens_out: number; ms: number | null; error: string | null; actor: string | null };
const FEATURE: Record<string, string> = { chat: "Website chat", test: "Tests", embed: "Embeddings" };
const att = (i: number | null) => (i == null ? "Unknown" : i === 0 ? "Trigger" : `Fallback ${i}`);
const COLORS = ["#2f7d78", "#d9763f", "#3b72b8", "#c98a1b", "#8a5cb8", "#c0462f", "#5a8f3c", "#667479"];
const nf = (n: number) => n.toLocaleString("en-IN");
const who = (r: Row) => r.actor || (r.source === "external" ? "Website visitors" : "Staff");
const pm = (r: Row) => `OpenRouter${r.key_slot ?? "?"} · ${r.model}`;

function tally<T>(rows: T[], key: (r: T) => string, val: (r: T) => number = () => 1) {
  const m: Record<string, number> = {};
  rows.forEach((r) => { const k = key(r); m[k] = (m[k] || 0) + val(r); });
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
}

function Donut({ items }: { items: [string, number][] }) {
  const total = items.reduce((s, x) => s + x[1], 0) || 1;
  let acc = 0; const R = 46, C = 2 * Math.PI * R;
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 120 120" width="150" height="150" role="img" aria-label="Share of requests by model">
        <g transform="rotate(-90 60 60)">
          {items.map(([k, v], i) => { const len = (v / total) * C; const el = <circle key={k} cx="60" cy="60" r={R} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="16" strokeDasharray={`${Math.max(len - 1, 0)} ${C}`} strokeDashoffset={-acc} />; acc += len; return el; })}
        </g>
        <text x="60" y="58" textAnchor="middle" className="donut-n">{nf(total)}</text><text x="60" y="73" textAnchor="middle" className="donut-s">requests</text>
      </svg>
      <ul className="donut-l">{items.map(([k, v], i) => <li key={k}><i style={{ background: COLORS[i % COLORS.length] }} /><span>{k}</span><b>{v}</b><em>{Math.round((v / total) * 100)}%</em></li>)}</ul>
    </div>
  );
}

export default function AiUsage({ embedded = false }: { embedded?: boolean }) {
  const [range, setRange] = useState("30");
  const { data, loading, error, reload } = useApi<{ rows: Row[]; capped: boolean }>(`/api/super/ai/usage?days=${range}`);
  const [mode, setMode] = useState("overall");
  const [view, setView] = useState("chart");
  const [fFeature, setFFeature] = useState(""), [fSource, setFSource] = useState(""), [fKey, setFKey] = useState(""), [fModel, setFModel] = useState(""), [fAtt, setFAtt] = useState(""), [fRes, setFRes] = useState("");

  const all = data?.rows || [];
  const modelsList = useMemo(() => [...new Set(all.filter((r) => !fKey || String(r.key_slot) === fKey).map((r) => r.model))].sort(), [all, fKey]);
  const rows = useMemo(() => all.filter((r) =>
    (!fFeature || r.feature === fFeature) && (!fSource || r.source === fSource) && (!fKey || String(r.key_slot) === fKey) && (!fModel || r.model === fModel)
    && (!fAtt || String(r.attempt) === fAtt) && (!fRes || (fRes === "ok" ? r.ok : !r.ok))), [all, fFeature, fSource, fKey, fModel, fAtt, fRes]);

  const d = useMemo(() => days(Number(range) > 31 ? 31 : Number(range)), [range]);
  const perDay = (f: (r: Row) => boolean) => d.map((x) => rows.filter((r) => dayKey(r.created_at) === x && f(r)).length);
  const internal = rows.filter((r) => r.source === "internal").length, external = rows.length - internal;
  const failed = rows.filter((r) => !r.ok).length;
  const tokens = rows.reduce((s, r) => s + r.tokens_in + r.tokens_out, 0);
  const timed = rows.filter((r) => r.ms != null && r.ok);
  const avg = timed.length ? timed.reduce((s, r) => s + (r.ms || 0), 0) / timed.length / 1000 : 0;
  const byModel = tally(rows, pm);
  const tokByModel = tally(rows.filter((r) => r.tokens_in + r.tokens_out > 0), pm, (r) => r.tokens_in + r.tokens_out);
  const sel = (v: string, set: (s: string) => void, opts: [string, string][], label: string, dis = false) => (
    <select className="flt" value={v} onChange={(e) => set(e.target.value)} aria-label={label} disabled={dis}>{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>);

  const cols: Col<Row>[] = [
    { key: "t", label: "When", render: (r) => dt(r.created_at), sort: (r) => r.created_at },
    { key: "f", label: "Feature", render: (r) => FEATURE[r.feature] || r.feature },
    { key: "s", label: "Source", render: (r) => <Badge tone={r.source === "external" ? "blue" : "grey"}>{r.source === "external" ? "External" : "Internal"}</Badge> },
    { key: "m", label: "Provider and model", render: (r) => <code>{pm(r)}</code>, sort: (r) => r.model },
    { key: "a", label: "Attempt", render: (r) => (r.attempt != null ? att(r.attempt) : ""), sort: (r) => r.attempt ?? 9 },
    { key: "r", label: "Result", render: (r) => (r.ok ? <Badge tone="green">OK</Badge> : <span title={r.error || ""}><Badge tone="red">{r.status || "Failed"}</Badge></span>), sort: (r) => (r.ok ? 1 : 0) },
    { key: "k", label: "Tokens", cls: "num", render: (r) => nf(r.tokens_in + r.tokens_out), sort: (r) => r.tokens_in + r.tokens_out },
    { key: "ms", label: "Time", cls: "num", render: (r) => (r.ms != null ? (r.ms / 1000).toFixed(1) + "s" : ""), sort: (r) => r.ms ?? 0 },
    { key: "u", label: "User", render: who },
  ];

  return (
    <>
      <SubHead embedded={embedded} icon="pulse" title="AI usage" sub="AI requests, tokens, speed and failures."
        actions={<><button className="btn ghost" onClick={() => csv("ai-usage", rows.map((r) => ({ time: r.created_at, feature: r.feature, source: r.source, key: r.key_slot, model: r.model, attempt: r.attempt, ok: r.ok, status: r.status, tokens_in: r.tokens_in, tokens_out: r.tokens_out, ms: r.ms, user: who(r), error: r.error })))} disabled={!rows.length}><Ic n="download" s={16} />Export CSV</button><button className="btn ghost" onClick={reload}><Ic n="refresh" s={16} />Refresh</button></>} />
      <div className="usage-bar">
        <Segment options={[{ v: "overall", l: "Overall" }, { v: "detailed", l: "Detailed" }]} value={mode} onChange={(v) => { setMode(v); setView(v === "detailed" ? "both" : "chart"); }} />
        <Segment options={[{ v: "chart", l: "Charts" }, { v: "table", l: "Table" }, { v: "both", l: "Both" }]} value={view} onChange={setView} />
      </div>
      <div className="usage-filters">
        {sel(range, setRange, [["7", "Last 7 days"], ["30", "Last 30 days"], ["90", "Last 90 days"], ["365", "Last year"]], "Date range")}
        {sel(fFeature, setFFeature, [["", "All features"], ["chat", "Website chat"], ["embed", "Embeddings"], ["test", "Tests"]], "Feature")}
        {sel(fSource, setFSource, [["", "All sources"], ["external", "External (visitors)"], ["internal", "Internal (staff)"]], "Source")}
        {sel(fKey, (v) => { setFKey(v); setFModel(""); }, [["", "All providers"], ["1", "OpenRouter 1"], ["2", "OpenRouter 2"], ["3", "OpenRouter 3"], ["4", "OpenRouter 4"]], "Provider")}
        {sel(fModel, setFModel, [["", "All models"], ...modelsList.map((m) => [m, m] as [string, string])], "Model")}
        {mode === "detailed" && <>
          {sel(fAtt, setFAtt, [["", "All attempts"], ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [String(i), att(i)] as [string, string])], "Attempt")}
          {sel(fRes, setFRes, [["", "Any result"], ["ok", "Succeeded"], ["fail", "Failed"]], "Result")}
        </>}
      </div>
      {error && <ErrorBox msg={error} retry={reload} />}
      {loading && !data ? <Card><Skeleton rows={6} /></Card> : (
        <>
          {mode === "overall" ? (
            <div className="stats">
              <Stat label="Total requests" value={nf(rows.length)} icon="pulse" tone="teal" sub={`Last ${range} days`} />
              <Stat label="Internal" value={nf(internal)} icon="shield" tone="blue" sub="Portal tests, staff only" />
              <Stat label="External" value={nf(external)} icon="globe" tone="rose" sub="Website visitors" />
              <Stat label="Total tokens" value={nf(tokens)} icon="key" tone="amber" sub="Input + output" />
            </div>
          ) : (
            <div className="stats five">
              <Stat label="Total requests" value={nf(rows.length)} icon="pulse" tone="teal" sub={`Last ${range} days`} />
              <Stat label="Success rate" value={<span className={rows.length && failed / rows.length > 0.2 ? "t-amber" : "t-green"}>{rows.length ? Math.round(((rows.length - failed) / rows.length) * 100) + "%" : "-"}</span>} icon="check" tone="green" />
              <Stat label="Failed requests" value={<span className={failed ? "t-amber" : ""}>{nf(failed)}</span>} icon="warn" tone="rose" sub="Includes fallbacks that were tried" />
              <Stat label="Total tokens" value={nf(tokens)} icon="key" tone="amber" sub="Input + output" />
              <Stat label="Avg response time" value={timed.length ? avg.toFixed(1) + "s" : "-"} icon="refresh" tone="blue" sub="Successful requests" />
            </div>
          )}

          {!rows.length ? <Card><div className="empty"><span><Ic n="pulse" s={26} /></span><h4>No AI requests in this view</h4><p>Requests appear here as visitors use the helper chat or you run a test. Try a wider date range or clear the filters.</p></div></Card> : (
            <>
              {view !== "table" && (mode === "overall" ? (
                <div className="grid-main">
                  <Card title="Requests per day"><Bars labels={d} series={[{ name: "Internal", color: "#3b72b8", data: perDay((r) => r.source === "internal") }, { name: "External", color: "#d9763f", data: perDay((r) => r.source === "external") }]} /></Card>
                  <Card title="By provider and model"><Donut items={byModel.slice(0, 8) as [string, number][]} /></Card>
                </div>
              ) : (
                <>
                  <div className="grid-2">
                    <Card title="Top models"><ol className="rank">{byModel.slice(0, 5).map(([k, v], i) => { const t = rows.filter((r) => pm(r) === k).reduce((s, r) => s + r.tokens_in + r.tokens_out, 0); return <li key={k}><em>{i + 1}</em><span>{k}</span><small>{v} req</small><small>{nf(t)} tok</small></li>; })}</ol></Card>
                    <Card title="Top users"><ol className="rank">{tally(rows, who).slice(0, 5).map(([k, v], i) => { const t = rows.filter((r) => who(r) === k).reduce((s, r) => s + r.tokens_in + r.tokens_out, 0); return <li key={k}><em>{i + 1}</em><span>{k}</span><small>{v} req</small><small>{nf(t)} tok</small></li>; })}</ol></Card>
                  </div>
                  <Card title="Requests per day" sub="All features, all providers"><Bars labels={d} series={[{ name: "Requests", color: "#2f7d78", data: perDay(() => true) }, { name: "Failed", color: "#c0462f", data: perDay((r) => !r.ok) }]} /></Card>
                  <Card title="Tokens per day" sub="Input + output"><Bars labels={d} series={[{ name: "Tokens", color: "#c98a1b", data: d.map((x) => rows.filter((r) => dayKey(r.created_at) === x).reduce((s, r) => s + r.tokens_in + r.tokens_out, 0)) }]} /></Card>
                  <div className="grid-2">
                    <Card title="Requests by model"><Donut items={byModel.slice(0, 8) as [string, number][]} /></Card>
                    <Card title="Tokens by model">{tokByModel.length ? <Donut items={tokByModel.slice(0, 8) as [string, number][]} /> : <p className="muted">No tokens recorded yet.</p>}</Card>
                  </div>
                  <div className="grid-2">
                    <Card title="By feature and source"><BarList items={tally(rows, (r) => `${r.source === "external" ? "External" : "Internal"} · ${FEATURE[r.feature] || r.feature}`).map(([label, value]) => ({ label, value }))} /></Card>
                    <Card title="By attempt (trigger or fallback)"><BarList items={tally(rows, (r) => att(r.attempt)).map(([label, value]) => ({ label, value, tone: "alt" }))} /></Card>
                  </div>
                  <div className="grid-2">
                    <Card title="Average response time by model" sub="Successful requests, in seconds"><BarList fmt={(n) => n.toFixed(1) + "s"} items={Object.entries(rows.filter((r) => r.ok && r.ms != null).reduce((m: Record<string, number[]>, r) => { (m[pm(r)] ||= []).push((r.ms || 0) / 1000); return m; }, {})).map(([label, v]) => ({ label, value: v.reduce((a, b) => a + b, 0) / v.length, tone: "alt" })).sort((a, b) => b.value - a.value)} /></Card>
                    <Card title="Success rate by model" sub="Share of requests that returned an answer"><BarList fmt={(n) => Math.round(n) + "%"} items={Object.entries(rows.reduce((m: Record<string, number[]>, r) => { (m[pm(r)] ||= []).push(r.ok ? 1 : 0); return m; }, {})).map(([label, v]) => ({ label, value: (v.reduce((a, b) => a + b, 0) / v.length) * 100 })).sort((a, b) => b.value - a.value)} /></Card>
                  </div>
                </>
              ))}
              {view !== "chart" && <Card title="All requests" sub={`${rows.length} in this view. Click a column to sort.`} pad={false}><DataTable rows={rows.map((r, i) => ({ ...r, id: i }))} cols={cols as any} search={(r: any) => `${r.model} ${who(r)} ${r.error || ""}`} pageSize={15} /></Card>}
            </>
          )}
          {data?.capped && <p className="muted small">Showing the most recent 6,000 requests of this period.</p>}
        </>
      )}
    </>
  );
}
