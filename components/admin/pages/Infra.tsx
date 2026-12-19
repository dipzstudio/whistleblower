"use client";
// Infrastructure: what the platform is built from, which settings are in place, and how much is stored.
import { useState } from "react";
import { useApi, useUi, PageHead, Card, Badge, Ic, Skeleton, ErrorBox } from "../ui";
import { API_BASE } from "../api";

type Env = { name: string; set: boolean; value?: string };
type Tbl = { name: string; rows: number | null };

// Plain-language description of each Worker setting, grouped by what it is for. "need" settings must be set for the site to work.
const SETTINGS: { group: string; icon: string; items: { name: string; text: string; need?: boolean }[] }[] = [
  { group: "Database", icon: "list", items: [
    { name: "SUPABASE_URL", text: "Address of the database project.", need: true },
    { name: "SUPABASE_SERVICE_KEY", text: "Private key the API uses to read and write data.", need: true },
  ] },
  { group: "AI helper", icon: "spark", items: [
    { name: "OPENROUTER_API_KEY", text: "AI key 1. At least one key is needed for the chat to use AI.", need: true },
    { name: "OPENROUTER_API_KEY1", text: "AI key 2, used as a spare or for another step." },
    { name: "OPENROUTER_API_KEY2", text: "AI key 3 (optional)." },
  ] },
  { group: "Security and payments", icon: "shield", items: [
    { name: "ALLOWED_ORIGINS", text: "Websites allowed to talk to the API." },
    { name: "PAYMENT_KEY_SECRET", text: "Encrypts payment keys saved in the portal. Needed when payments go live." },
    { name: "PAYMENT_WEBHOOK_SECRET", text: "Verifies messages from the payment provider. Needed when payments go live." },
  ] },
];

const TABLES: Record<string, [string, string]> = {
  users: ["Accounts", "Members and staff"],
  donations: ["Donations", "Pledges and payments"],
  submissions: ["Requests", "Form messages"],
  site_settings: ["Site content", "Settings and texts"],
  chat_log: ["Helper questions", "What visitors asked"],
  chat_convos: ["Visitor chats", "Saved conversations"],
  chat_history: ["Member chats", "Signed-in members"],
  kb_docs: ["Documents", "Files the helper reads"],
  kb_chunks: ["Document pieces", "Searchable passages"],
  ai_usage: ["AI requests", "Every model call"],
  health_log: ["Health checks", "Uptime history"],
  admin_audit: ["Audit log", "Staff changes"],
};

const LINKS = [
  { t: "Cloudflare", s: "Hosting and the API", u: "https://dash.cloudflare.com/", ic: "globe" },
  { t: "Supabase", s: "Database, storage, backups", u: "https://supabase.com/dashboard/project/noeuzaabifzkzowzqqvc", ic: "list" },
  { t: "GitHub", s: "The website's source code", u: "https://github.com/dipzstudio/whistleblower", ic: "book" },
  { t: "OpenRouter", s: "AI keys and credit", u: "https://openrouter.ai/settings/keys", ic: "spark" },
];

function Copy({ text }: { text: string }) {
  const { toast } = useUi();
  return <button type="button" className="copy-btn" aria-label={`Copy ${text}`} title="Copy" onClick={() => { navigator.clipboard?.writeText(text); toast("Copied"); }}><Ic n="copy" s={15} /></button>;
}

export default function Infra() {
  const { data, loading, error, reload } = useApi<{ env: Env[]; tables: Tbl[]; runtime: { token_days: number; rate_limits: string } }>("/api/super/infra");
  const [open, setOpen] = useState(false);
  const env = new Map((data?.env || []).map((e) => [e.name, e]));
  const all = SETTINGS.flatMap((g) => g.items);
  const needMissing = all.filter((i) => i.need && !env.get(i.name)?.set);
  const setCount = all.filter((i) => env.get(i.name)?.set).length;
  const tables = (data?.tables || []).slice().sort((a, b) => (b.rows ?? 0) - (a.rows ?? 0));
  const total = tables.reduce((n, t) => n + (t.rows ?? 0), 0);
  const max = Math.max(1, ...tables.map((t) => t.rows ?? 0));
  const site = typeof location !== "undefined" ? location.origin : "";

  return (
    <>
      <PageHead icon="server" title="Infrastructure" sub="What the platform is built from and whether its settings are in place. Secret values are never shown."
        actions={<button className="btn ghost" onClick={reload}><Ic n="refresh" s={16} />Refresh</button>} />
      {error && <ErrorBox msg={error} retry={reload} />}
      {loading && !data ? <Card><Skeleton rows={7} /></Card> : (
        <>
          <div className={`infra-status ${needMissing.length ? "warn" : "ok"}`}>
            <span className="infra-status-ic"><Ic n={needMissing.length ? "warn" : "check"} s={22} /></span>
            <div>
              <b>{needMissing.length ? `${needMissing.length} required setting${needMissing.length > 1 ? "s are" : " is"} missing` : "Everything the site needs is in place"}</b>
              <span>{needMissing.length ? needMissing.map((m) => m.name).join(", ") : `${setCount} of ${all.length} settings are set. The rest are optional until payments go live.`}</span>
            </div>
            <div className="infra-nums"><div><strong>{tables.length}</strong><span>tables</span></div><div><strong>{total.toLocaleString("en-IN")}</strong><span>rows stored</span></div><div><strong>{data?.runtime?.token_days ?? "-"}</strong><span>day sign-in</span></div></div>
          </div>

          <h2 className="infra-h">Where it runs</h2>
          <div className="infra-stack">
            {[
              { ic: "globe", t: "Website", s: "Cloudflare Pages", v: site },
              { ic: "server", t: "API", s: "Cloudflare Worker", v: API_BASE },
              { ic: "list", t: "Database", s: "Supabase", v: env.get("SUPABASE_URL")?.value || "" },
            ].map((x) => (
              <div className="infra-node" key={x.t}>
                <span className="infra-node-ic"><Ic n={x.ic} s={20} /></span>
                <div><b>{x.t}</b><small>{x.s}</small></div>
                <div className="infra-addr"><code>{x.v || "Not set"}</code>{x.v && <Copy text={x.v} />}</div>
              </div>
            ))}
          </div>

          <h2 className="infra-h">Settings</h2>
          <div className="infra-groups">
            {SETTINGS.map((g) => (
              <Card key={g.group} title={g.group} className="infra-card">
                <ul className="infra-set">
                  {g.items.map((i) => {
                    const e = env.get(i.name);
                    return (
                      <li key={i.name}>
                        <div><code>{i.name}</code><p>{i.text}</p>{e?.value && <small>{e.value}</small>}</div>
                        {e?.set ? <Badge tone="green">Set</Badge> : <Badge tone={i.need ? "red" : "grey"}>{i.need ? "Missing" : "Not set"}</Badge>}
                      </li>
                    );
                  })}
                </ul>
              </Card>
            ))}
            <Card title="Behaviour" className="infra-card">
              <ul className="infra-set">
                <li><div><code>Sign-in length</code><p>How long a staff sign-in stays valid.</p></div><Badge tone="blue">{data?.runtime?.token_days} days</Badge></li>
                <li><div><code>Rate limits</code><p>Protects forms and sign-in from abuse.</p></div><Badge tone="blue">per visitor</Badge></li>
                <li><div><code>Backups</code><p>Managed by Supabase. Check the plan in its dashboard.</p></div><Badge tone="grey">External</Badge></li>
              </ul>
            </Card>
          </div>

          <h2 className="infra-h">Stored data</h2>
          <div className="infra-tables">
            {(open ? tables : tables.slice(0, 8)).map((t) => {
              const [label, hint] = TABLES[t.name] || [t.name, ""];
              return (
                <div className="infra-tbl" key={t.name}>
                  <div><b>{label}</b><small>{hint}</small></div>
                  <strong>{t.rows === null ? "-" : t.rows.toLocaleString("en-IN")}</strong>
                  <i style={{ width: `${Math.max(3, ((t.rows ?? 0) / max) * 100)}%` }} />
                </div>
              );
            })}
          </div>
          {tables.length > 8 && <p className="infra-more"><button type="button" className="btn ghost" onClick={() => setOpen(!open)}>{open ? "Show fewer" : `Show all ${tables.length} tables`}</button></p>}

          <h2 className="infra-h">Dashboards</h2>
          <div className="infra-links">
            {LINKS.map((l) => (
              <a key={l.u} href={l.u} target="_blank" rel="noopener noreferrer">
                <span className="infra-node-ic"><Ic n={l.ic} s={20} /></span>
                <div><b>{l.t}</b><small>{l.s}</small></div>
                <Ic n="external" s={16} />
              </a>
            ))}
          </div>
        </>
      )}
    </>
  );
}
