"use client";
import { useMemo } from "react";
import { useApi, PageHead, Card, Stat, Bars, BarList, Badge, Ic, Skeleton, ErrorBox, days, dayKey } from "../ui";

export default function AiPanel() {
  const { data, loading, error, reload } = useApi<any>("/api/super/ai");
  const d14 = useMemo(() => days(14), []);
  const v = useMemo(() => {
    const rows: any[] = data?.rows || [];
    const ans = rows.filter((r) => r.source && r.source !== "none");
    const models: Record<string, number> = {}, langs: Record<string, number> = {};
    ans.forEach((r) => { const m = String(r.source).split("/").pop()!.replace(":free", ""); models[m] = (models[m] || 0) + 1; });
    rows.forEach((r) => { const l = (r.lang || "en").toUpperCase(); langs[l] = (langs[l] || 0) + 1; });
    return {
      total: rows.length, ans: ans.length, models, langs,
      a: d14.map((d) => ans.filter((r) => dayKey(r.created_at) === d).length),
      f: d14.map((d) => rows.filter((r) => dayKey(r.created_at) === d && (!r.source || r.source === "none")).length),
    };
  }, [data, d14]);
  const keysSet = (data?.keys || []).filter((k: any) => k.set).length;
  return (
    <>
      <PageHead icon="spark" title="AI assistant" sub="How the helper chat is using the AI, and whether it is set up to keep working." />
      {error && <ErrorBox msg={error} retry={reload} />}
      {loading && !data ? <Card><Skeleton rows={6} /></Card> : (
        <>
          <div className="stats">
            <Stat label="Questions asked" value={v.total} icon="chat" tone="teal" sub="Most recent 2000" />
            <Stat label="Answered by AI" value={v.ans} icon="spark" tone="blue" sub={v.total ? `${Math.round((v.ans / v.total) * 100)}% of questions` : "None yet"} />
            <Stat label="Built-in answers" value={v.total - v.ans} icon="info" tone="amber" sub="No key, no quota or off topic" />
            <Stat label="API keys set" value={`${keysSet} of ${data?.keys?.length || 0}`} icon="key" tone="rose" sub={keysSet > 1 ? "Spare keys give resilience" : "Add a spare key for safety"} />
          </div>
          <div className="grid-2">
            <Card title="Questions per day" sub="AI answers against built-in answers"><Bars labels={d14} series={[{ name: "AI answered", color: "#2f7d78", data: v.a }, { name: "Built-in", color: "#d9a13f", data: v.f }]} /></Card>
            <Card title="Which model answered" sub="Share of AI answers">
              {Object.keys(v.models).length ? <BarList items={Object.entries(v.models).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }))} /> : <p className="muted">No AI answer yet. Once a key works, you will see the models here.</p>}
              <h5 className="mini-h">Languages</h5>
              {Object.keys(v.langs).length ? <BarList items={Object.entries(v.langs).map(([label, value]) => ({ label, value, tone: "alt" }))} /> : <p className="muted">-</p>}
            </Card>
          </div>
          <div className="grid-2">
            <Card title="Keys" sub="Stored as secrets in the Worker. Only their names and whether they are set are shown here.">
              <ul className="keys">{(data?.keys || []).map((k: any) => <li key={k.name}><Ic n="key" s={16} /><code>{k.name}</code>{k.set ? <Badge tone="green">Set</Badge> : <Badge tone="grey">Empty</Badge>}</li>)}</ul>
              <p className="muted small">If one key runs out of free quota, the next one is used. Add keys in Cloudflare under the Worker's Variables and secrets.</p>
            </Card>
            <Card title="Models tried, in order" sub="Set with the OPENROUTER_MODELS variable in the Worker.">
              <ol className="models">{(data?.models || []).map((m: string) => <li key={m}><code>{m}</code></li>)}</ol>
              <p className="muted small">To try the AI yourself, open the Testing lab.</p>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
