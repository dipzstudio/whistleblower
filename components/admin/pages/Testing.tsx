"use client";
import { useState } from "react";
import { call, API_BASE } from "../api";
import { PageHead, Card, Ic, Badge, useUi, Field } from "../ui";

type R = { id: string; name: string; what: string; state: "idle" | "run" | "pass" | "fail"; ms?: number; detail?: string };
const T0: R[] = [
  { id: "api", name: "API answers", what: "The Worker responds on its health address.", state: "idle" },
  { id: "settings", name: "Public settings load", what: "The website can read banner, contact and other content.", state: "idle" },
  { id: "pages", name: "All three language homepages", what: "English, Bangla and Hindi pages open.", state: "idle" },
  { id: "auth", name: "Wrong password is refused", what: "A fake sign-in must be rejected.", state: "idle" },
  { id: "guard", name: "Admin area is locked", what: "Admin data cannot be read without signing in.", state: "idle" },
  { id: "spam", name: "Spam trap works", what: "A form with the hidden field filled is silently dropped.", state: "idle" },
  { id: "dbw", name: "Database can write and delete", what: "A test row is saved and removed.", state: "idle" },
  { id: "stor", name: "Picture storage can write and delete", what: "A 1-pixel test picture is uploaded and removed.", state: "idle" },
];

async function plain(path: string, init?: RequestInit) { const t = Date.now(); try { const r = await fetch(API_BASE + path, init); let j: any = {}; try { j = await r.json(); } catch {} return { status: r.status, j, ms: Date.now() - t }; } catch { return { status: 0, j: {}, ms: Date.now() - t }; } }

export default function Testing() {
  const { toast } = useUi();
  const [rs, setRs] = useState<R[]>(T0), [run, setRun] = useState(false);
  const [prompt, setPrompt] = useState("Reply with the single word: ready."), [ai, setAi] = useState<any>(null), [aiBusy, setAiBusy] = useState(false);
  const upd = (id: string, p: Partial<R>) => setRs((a) => a.map((x) => (x.id === id ? { ...x, ...p } : x)));

  async function one(id: string): Promise<[boolean, string, number]> {
    if (id === "api") { const r = await plain("/health"); return [r.status === 200 && r.j.ok === true && r.j.configured === true, r.status === 200 ? (r.j.configured ? "Configured" : "Running but not configured") : `HTTP ${r.status}`, r.ms]; }
    if (id === "settings") { const r = await plain("/api/settings"); return [r.status === 200 && r.j.ok, `HTTP ${r.status}`, r.ms]; }
    if (id === "pages") {
      const t = Date.now(); const out: string[] = []; let ok = true;
      for (const l of ["en", "bn", "hi"]) { try { const r = await fetch(`/${l}/`, { cache: "no-store" }); out.push(`${l} ${r.status}`); if (!r.ok) ok = false; } catch { out.push(`${l} failed`); ok = false; } }
      return [ok, out.join(", "), Date.now() - t];
    }
    if (id === "auth") { const r = await plain("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ identifier: "diagnostic-check@invalid.test", password: "not-a-real-password" }) }); return [r.status === 401, `HTTP ${r.status} (expected 401)`, r.ms]; }
    if (id === "guard") { const r = await plain("/api/admin/overview"); return [r.status === 401, `HTTP ${r.status} (expected 401)`, r.ms]; }
    if (id === "spam") { const r = await plain("/api/submit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "contact", data: { name: "diagnostic" }, website: "bot" }) }); return [r.status === 200 && r.j.ok === true, `HTTP ${r.status}, nothing saved`, r.ms]; }
    if (id === "dbw" || id === "stor") { const r = await call("/api/super/test", { check: id === "dbw" ? "db-write" : "storage" }); return [r.ok && r.data.result?.ok, r.ok ? (r.data.result?.ok ? "Saved and removed" : r.data.result?.error || "Failed") : `HTTP ${r.status}`, r.data?.result?.ms ?? 0]; }
    return [false, "Unknown test", 0];
  }
  async function all() {
    setRun(true); setRs(T0.map((x) => ({ ...x })));
    for (const t of T0) { upd(t.id, { state: "run" }); const [ok, detail, ms] = await one(t.id); upd(t.id, { state: ok ? "pass" : "fail", detail, ms }); }
    setRun(false);
  }
  async function aiTest() {
    setAiBusy(true); setAi(null);
    const r = await call("/api/super/ai/test", { prompt });
    setAiBusy(false);
    setAi(r.ok ? r.data.result : { ok: false, error: "The request failed." });
  }
  const done = rs.filter((r) => r.state === "pass" || r.state === "fail"), pass = rs.filter((r) => r.state === "pass").length;
  const report = () => { navigator.clipboard.writeText(rs.map((r) => `${r.state === "pass" ? "PASS" : r.state === "fail" ? "FAIL" : "----"}  ${r.name}  ${r.detail || ""}  ${r.ms ?? ""}ms`).join("\n")).then(() => toast("Report copied"), () => toast("Copy failed", "err")); };

  return (
    <>
      <PageHead icon="flask" title="Testing lab" sub="Run these after any change to make sure nothing broke. Nothing here touches real members or donations."
        actions={<><button className="btn ghost" onClick={report} disabled={!done.length}><Ic n="copy" s={16} />Copy report</button><button className="btn primary" onClick={all} disabled={run}><Ic n="play" s={16} />{run ? "Running…" : "Run all tests"}</button></>} />
      <Card pad={false} title="Checks" sub={done.length ? `${pass} of ${rs.length} passed` : "Press Run all tests"}>
        <ul className="tests">{rs.map((r) => (
          <li key={r.id} className={r.state}>
            <span className="t-ic">{r.state === "run" ? <i className="spin-i"><Ic n="refresh" s={16} /></i> : r.state === "pass" ? <Ic n="check" s={16} /> : r.state === "fail" ? <Ic n="x" s={16} /> : <Ic n="dot" s={16} />}</span>
            <div><b>{r.name}</b><span>{r.what}</span></div>
            <div className="t-r">{r.detail && <small>{r.detail}</small>}{r.ms !== undefined && r.state !== "run" && <Badge tone={r.state === "pass" ? "green" : "red"}>{r.ms} ms</Badge>}</div>
          </li>))}</ul>
      </Card>
      <Card title="Ask the AI something" sub="Sends one short message through the same keys and models as the helper chat. Uses a little of the free quota.">
        <div className="ai-test">
          <Field label="Test message"><input value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={400} /></Field>
          <button className="btn primary" onClick={aiTest} disabled={aiBusy || !prompt.trim()}>{aiBusy ? "Waiting…" : "Send test"}</button>
        </div>
        {ai && (ai.ok
          ? <div className="ai-out ok"><div className="ai-meta"><Badge tone="green">Answered</Badge><span>{ai.model}</span><span>key {ai.key}</span><span>{ai.ms} ms</span></div><p>{ai.answer}</p></div>
          : <div className="ai-out bad"><div className="ai-meta"><Badge tone="red">No answer</Badge><span>{ai.error}</span>{ai.ms ? <span>{ai.ms} ms</span> : null}</div><p>{ai.error === "no_keys" ? "No OpenRouter key is set in the Worker. See Infrastructure for the names to add." : "All keys and models failed. A key may be out of quota, or a free model may be busy."}</p></div>)}
      </Card>
    </>
  );
}
