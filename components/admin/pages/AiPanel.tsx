"use client";
// AI configuration: API keys, the model chain (a trigger plus four fallbacks), and a connectivity test.
import { useEffect, useMemo, useState } from "react";
import { call } from "../api";
import AiDocs from "./AiDocs";
import { useApi, useUi, PageHead, Card, Badge, Toggle, Modal, Field, Ic, Skeleton, ErrorBox, dt } from "../ui";

type Step = { slot: number; model: string };
type Key = { slot: number; label: string; source: "portal" | "secret" | "none"; last4: string | null; by: string | null; at: string | null };
type Feature = { id: string; label: string; sub: string; enabled: boolean; chain: Step[]; updated_at: string | null; updated_by: string | null };
type Result = { n: number; state: "ok" | "fail" | "nokey" | "unused"; ms?: number; error?: string | null };

const stepName = (i: number) => (i === 0 ? "Trigger" : `Fallback ${i}`);
const RECOMMENDED: Step[] = [
  { slot: 1, model: "nvidia/nemotron-3-ultra-550b-a55b:free" },
  { slot: 1, model: "nvidia/nemotron-3.5-super-vl:free" },
  { slot: 1, model: "nvidia/nemotron-3.5-lightning:free" },
  { slot: 1, model: "google/gemma-4-31b-it:free" },
  { slot: 1, model: "openrouter/free" },
];

export default function AiPanel() {
  const { data, loading, error, reload } = useApi<{ keys: Key[]; features: Feature[]; max_steps: number; embedding: { slot: number; model: string } }>("/api/super/ai");
  const models = useApi<{ models: { id: string; name: string; ctx: number }[] }>("/api/super/ai/models");
  const { toast, ask } = useUi();
  const [feat, setFeat] = useState("chat");
  const [chain, setChain] = useState<Step[]>([]);
  const [on, setOn] = useState(true);
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);
  const [test, setTest] = useState<Result[] | null>(null);
  const [testing, setTesting] = useState(false);
  const [keyFor, setKeyFor] = useState<Key | null>(null);

  const f = data?.features.find((x) => x.id === feat);
  useEffect(() => {
    if (!f) return;
    setChain(f.chain.map((c) => ({ ...c }))); setOn(f.enabled); setSaved(JSON.stringify({ c: f.chain, e: f.enabled }));
  }, [f]);
  const dirty = !!f && JSON.stringify({ c: chain, e: on }) !== saved;

  const groups = useMemo(() => {
    const g: Record<string, { id: string; name: string; ctx: number }[]> = {};
    (models.data?.models || []).forEach((m) => { const p = m.id.includes("/") ? m.id.split("/")[0] : "other"; (g[p] ||= []).push(m); });
    return g;
  }, [models.data]);
  const known = new Set((models.data?.models || []).map((m) => m.id));
  const hasKey = (slot: number) => !!data?.keys.find((k) => k.slot === slot && k.source !== "none");

  const setStep = (i: number, p: Partial<Step>) => { setChain((c) => c.map((x, k) => (k === i ? { ...x, ...p } : x))); setTest(null); };
  const move = (i: number, d: number) => { setChain((c) => { const j = i + d; if (j < 0 || j >= c.length) return c; const n = [...c]; [n[i], n[j]] = [n[j], n[i]]; return n; }); setTest(null); };
  const drop = (i: number) => { setChain((c) => (c.length > 1 ? c.filter((_, k) => k !== i) : c)); setTest(null); };
  const add = () => { setChain((c) => [...c, { slot: c[c.length - 1]?.slot || 1, model: c[c.length - 1]?.model || RECOMMENDED[0].model }]); setTest(null); };

  async function save() {
    setBusy(true);
    const r = await call("/api/super/ai/config", { feature: feat, enabled: on, chain });
    setBusy(false);
    if (r.ok) { toast("AI configuration saved"); reload(); } else toast("Could not save. Check the model names.", "err");
  }
  async function connectivity() {
    if (dirty) { toast("Save first, the test uses the saved chain", "info"); return; }
    setTesting(true); setTest(null);
    const r = await call("/api/super/ai/connectivity", {});
    setTesting(false);
    if (r.ok) { const res = (r.data as any).results as Result[]; setTest(res); toast(`${res.filter((x) => x.state === "ok").length} of ${res.length} steps working`, res.some((x) => x.state === "fail") ? "info" : "ok"); }
    else toast("The test could not run", "err");
  }
  async function removeKey(k: Key) {
    if (!(await ask({ title: `Remove ${k.label}?`, body: <p>The key saved in the portal is deleted. If a Cloudflare secret exists for this slot it will be used again, otherwise the slot is empty.</p>, yes: "Remove key", danger: true }))) return;
    const r = await call("/api/super/ai/key", { slot: k.slot, remove: true });
    if (r.ok) { toast("Key removed"); reload(); } else toast("Could not remove the key", "err");
  }

  return (
    <>
      <PageHead icon="spark" title="AI configuration" sub="Model chains, API keys and testing."
        actions={<button className="btn ghost" onClick={() => { reload(); models.reload(); }}><Ic n="refresh" s={16} />Refresh</button>} />
      {error && <ErrorBox msg={error} retry={reload} />}
      {loading && !data ? <Card><Skeleton rows={7} /></Card> : data && (
        <>
          <Card title="API keys" sub="Paste a key and it is encrypted before it is saved. It is never shown again, only its last 4 characters. A key saved here is used instead of the Cloudflare secret of the same slot; remove it to go back to the secret.">
            <ul className="ai-keys">
              {data.keys.map((k) => (
                <li key={k.slot}>
                  <div>
                    <b>{k.label}</b>
                    <span>
                      {k.source === "portal" ? <>Saved in the portal, ends in <code>{k.last4}</code> · {k.by} · {dt(k.at)}</>
                        : k.source === "secret" ? <>Set as a Cloudflare secret{k.slot === 1 ? " (OPENROUTER_API_KEY)" : ` (OPENROUTER_API_KEY${k.slot - 1})`}</>
                        : "Not set"}
                    </span>
                  </div>
                  <div className="ai-key-a">
                    <button className="btn ghost sm" onClick={() => setKeyFor(k)}>{k.source === "none" ? "Add key" : "Replace"}</button>
                    {k.source === "portal" && <button className="btn ghost sm danger-t" onClick={() => removeKey(k)}>Remove</button>}
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {data.features.length > 1 && (
            <div className="ai-feats">{data.features.map((x) => (
              <button key={x.id} className={x.id === feat ? "on" : ""} onClick={() => setFeat(x.id)}><b>{x.label}</b><span>{x.sub}</span></button>))}</div>
          )}

          {f && (
            <Card title={f.label} sub={f.sub} action={<div className="ai-onoff"><Badge tone={on ? "green" : "grey"}>{on ? "Enabled" : "Off"}</Badge><Toggle on={on} onChange={(v) => { setOn(v); setTest(null); }} label="Enable this AI feature" /></div>}>
              {!on && <p className="ai-note">While this is off, visitors get the built-in answers only and no AI call is made.</p>}
              <h5 className="mini-h ai-h">Response model fallback chain <span>(the trigger answers first; if it fails, the next step is tried. Use the arrows to change the order.)</span></h5>
              <div className="ai-chain">
                {chain.map((s, i) => {
                  const t = test?.find((x) => x.n === i);
                  return (
                    <div key={i} className={`ai-step${t ? " " + t.state : ""}`}>
                      <span className="ai-step-n">{stepName(i)}</span>
                      <select aria-label={`${stepName(i)} key`} value={s.slot} onChange={(e) => setStep(i, { slot: Number(e.target.value) })}>
                        <option value={0}>Not used</option>
                        {data.keys.map((k) => <option key={k.slot} value={k.slot}>{k.label}{k.source === "none" ? " (no key)" : ""}</option>)}
                      </select>
                      {models.data ? (
                        <select aria-label={`${stepName(i)} model`} value={s.model} onChange={(e) => setStep(i, { model: e.target.value })} disabled={s.slot === 0}>
                          {s.model && !known.has(s.model) && <option value={s.model}>{s.model}</option>}
                          {Object.entries(groups).map(([p, list]) => (
                            <optgroup key={p} label={p}>{list.map((m) => <option key={m.id} value={m.id}>{m.id}{m.ctx ? ` · ${Math.round(m.ctx / 1000)}k` : ""}</option>)}</optgroup>))}
                        </select>
                      ) : <input aria-label={`${stepName(i)} model`} value={s.model} onChange={(e) => setStep(i, { model: e.target.value })} disabled={s.slot === 0} placeholder="provider/model:free" />}
                      <span className="ai-step-r">
                        <span className="ai-mv">
                          <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${stepName(i)} up`} title="Move up"><span className="up"><Ic n="chevron" s={16} /></span></button>
                          <button type="button" onClick={() => move(i, 1)} disabled={i === chain.length - 1} aria-label={`Move ${stepName(i)} down`} title="Move down"><Ic n="chevron" s={16} /></button>
                          <button type="button" onClick={() => drop(i)} disabled={chain.length < 2} aria-label={`Remove ${stepName(i)}`} title="Remove step"><Ic n="x" s={15} /></button>
                        </span>
                        {s.slot > 0 && !hasKey(s.slot) && <Badge tone="amber">No key</Badge>}
                        {t?.state === "ok" && <Badge tone="green">{t.ms} ms</Badge>}
                        {t?.state === "fail" && <span title={t.error || ""}><Badge tone="red">Failed</Badge></span>}
                      </span>
                    </div>
                  );
                })}
              </div>
              {chain.length < (data.max_steps || 8) && <button type="button" className="btn ghost sm ai-addstep" onClick={add}><Ic n="plus" s={15} />Add a fallback step</button>}
              {test?.some((x) => x.state === "fail") && (
                <ul className="ai-errs">{test.filter((x) => x.state === "fail").map((x) => <li key={x.n}><b>{stepName(x.n)}:</b> {x.error}</li>)}</ul>
              )}
              <p className="muted small ai-foot">{f.updated_at ? <>Last updated {dt(f.updated_at)} by {f.updated_by}</> : "Using the recommended defaults. Nothing saved yet."}</p>
              <div className="ai-actions">
                <button className="btn primary" onClick={save} disabled={busy || !dirty}>{busy ? "Saving…" : "Save configuration"}</button>
                <button className="btn ghost" onClick={connectivity} disabled={testing}><Ic n="pulse" s={16} />{testing ? "Testing…" : "Test connectivity"}</button>
                <button className="btn ghost" onClick={() => { setChain(RECOMMENDED.map((x) => ({ ...x }))); setTest(null); }}>Use recommended chain</button>
                {dirty && <Badge tone="amber">Unsaved changes</Badge>}
              </div>
            </Card>
          )}
        </>
      )}
      {data && <AiDocs keys={data.keys} embedding={data.embedding} onSaved={reload} />}
      {keyFor && <KeyModal k={keyFor} onClose={() => setKeyFor(null)} onSaved={() => { setKeyFor(null); reload(); }} />}
    </>
  );
}

function KeyModal({ k, onClose, onSaved }: { k: Key; onClose: () => void; onSaved: () => void }) {
  const { toast } = useUi();
  const [v, setV] = useState("");
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    const r = await call("/api/super/ai/key", { slot: k.slot, key: v.trim() });
    setBusy(false);
    if (r.ok) { toast(`${k.label} saved`); onSaved(); } else toast(r.status === 400 ? "That does not look like an API key" : "Could not save the key", "err");
  }
  return (
    <Modal title={`${k.source === "none" ? "Add" : "Replace"} ${k.label} key`} onClose={onClose} small
      foot={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={go} disabled={busy || v.trim().length < 20}>{busy ? "Saving…" : "Save key"}</button></>}>
      <Field label="OpenRouter API key" hint="Starts with sk-or-. It is encrypted before it is stored and cannot be read back.">
        <input type="password" autoComplete="off" spellCheck={false} value={v} onChange={(e) => setV(e.target.value)} placeholder="sk-or-v1-…" autoFocus />
      </Field>
    </Modal>
  );
}
