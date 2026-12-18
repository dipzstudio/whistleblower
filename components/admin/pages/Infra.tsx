"use client";
import { useApi, PageHead, Card, Badge, BarList, Ic, Skeleton, ErrorBox } from "../ui";
import { API_BASE } from "../api";

const LINKS = [
  { t: "Cloudflare dashboard", s: "Website hosting (Pages) and the API (Worker)", u: "https://dash.cloudflare.com/" },
  { t: "Supabase dashboard", s: "Database, storage and backups", u: "https://supabase.com/dashboard/project/noeuzaabifzkzowzqqvc" },
  { t: "GitHub repository", s: "The website's source code", u: "https://github.com/dipzstudio/whistleblower" },
  { t: "OpenRouter", s: "AI keys and usage", u: "https://openrouter.ai/settings/keys" },
];

export default function Infra() {
  const { data, loading, error, reload } = useApi<any>("/api/super/infra");
  return (
    <>
      <PageHead icon="server" title="Infrastructure" sub="What the platform is made of, and whether its settings are in place. Secret values are never shown." />
      {error && <ErrorBox msg={error} retry={reload} />}
      {loading && !data ? <Card><Skeleton rows={7} /></Card> : (
        <>
          <div className="grid-2">
            <Card title="Worker settings" sub="Variables and secrets, set in Cloudflare under the Worker's Settings.">
              <ul className="envlist">{(data?.env || []).map((e: any) => (
                <li key={e.name}><code>{e.name}</code><span className="muted clip">{e.value || ""}</span>{e.set ? <Badge tone="green">Set</Badge> : <Badge tone="grey">Not set</Badge>}</li>))}</ul>
            </Card>
            <Card title="Database tables" sub="Rows stored in each table.">
              <BarList items={(data?.tables || []).map((t: any) => ({ label: t.name, value: t.rows ?? 0 }))} />
            </Card>
          </div>
          <div className="grid-2">
            <Card title="Addresses">
              <dl className="kv tight">
                <div><dt>Website</dt><dd>{typeof location !== "undefined" ? location.origin : ""}</dd></div>
                <div><dt>API</dt><dd>{API_BASE}</dd></div>
                <div><dt>Sign-in lasts</dt><dd>{data?.runtime?.token_days} days</dd></div>
                <div><dt>Rate limits</dt><dd>{data?.runtime?.rate_limits}</dd></div>
              </dl>
            </Card>
            <Card title="Dashboards" sub="Open in a new tab.">
              <ul className="links">{LINKS.map((l) => <li key={l.u}><a href={l.u} target="_blank" rel="noopener noreferrer"><div><b>{l.t}</b><span>{l.s}</span></div><Ic n="external" s={16} /></a></li>)}</ul>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
