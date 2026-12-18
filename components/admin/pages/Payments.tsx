"use client";
import { useEffect, useState } from "react";
import { call, API_BASE } from "../api";
import { useApi, useUi, PageHead, Card, Field, Toggle, Segment, Ic, Badge, Skeleton, ErrorBox } from "../ui";

const PROVIDERS = [
  { id: "razorpay", name: "Razorpay", note: "UPI, cards, netbanking. Popular with Indian NGOs.", doc: "https://razorpay.com/docs/" },
  { id: "cashfree", name: "Cashfree", note: "UPI and cards, quick set-up.", doc: "https://docs.cashfree.com/" },
  { id: "payu", name: "PayU", note: "Cards, UPI and wallets.", doc: "https://docs.payu.in/" },
  { id: "stripe", name: "Stripe", note: "Cards, for overseas donors.", doc: "https://docs.stripe.com/" },
  { id: "none", name: "None yet", note: "Donations are saved as test pledges.", doc: "" },
];

export default function Payments() {
  const { toast } = useUi();
  const st = useApi<{ settings: any }>("/api/admin/settings");
  const inf = useApi<any>("/api/super/infra");
  const [v, setV] = useState({ provider: "none", mode: "test", enabled: false, key_id: "" });
  const [orig, setOrig] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { const x = st.data?.settings?.payments?.value; if (x) { const n = { provider: "none", mode: "test", enabled: false, key_id: "", ...x }; setV(n); setOrig(JSON.stringify(n)); } }, [st.data]);
  const env = (n: string) => !!inf.data?.env?.find((e: any) => e.name === n)?.set;
  const secret = env("PAYMENT_KEY_SECRET"), hook = env("PAYMENT_WEBHOOK_SECRET");
  const dirty = JSON.stringify(v) !== orig && orig !== "";
  const steps = [
    { ok: v.provider !== "none", t: "Choose a payment provider", s: "Create an account with them first. They will ask for the association's registration papers and bank details." },
    { ok: !!v.key_id.trim(), t: "Add the public key id", s: "This one is safe to show. Paste it below." },
    { ok: secret, t: "Add the secret key to the Worker", s: "Cloudflare, Workers, whistleblower, Settings, Variables and secrets. Name: PAYMENT_KEY_SECRET (type Secret). Never paste it here." },
    { ok: hook, t: "Add the webhook secret to the Worker", s: "Name: PAYMENT_WEBHOOK_SECRET. The provider uses it to prove a payment really happened." },
    { ok: false, t: "Run a test payment", s: "Not available until the payment code is added to the Worker (see the note above)." },
  ];
  async function save() {
    setBusy(true);
    const r = await call("/api/admin/settings", { key: "payments", value: { ...v, key_id: v.key_id.trim() } });
    setBusy(false);
    if (r.ok) { setOrig(JSON.stringify(v)); toast("Payment settings saved"); } else toast("Could not save.", "err");
  }
  const hookUrl = `${API_BASE}/api/payments/webhook`;
  if (st.loading && !st.data) return <><PageHead icon="card" title="Payments" /><Card><Skeleton rows={6} /></Card></>;
  return (
    <>
      <PageHead icon="card" title="Payments" sub="Connect a payment provider so donations become real money. Only the super admin sees this page." />
      {st.error && <ErrorBox msg={st.error} retry={st.reload} />}
      <div className="note-box warn"><Ic n="warn" s={18} /><div><b>Collecting money is not switched on yet.</b> These settings are stored and the checklist tracks your progress, but the Worker still only records pledges. When you have the provider account and keys, the payment code is added in one step and the Enable switch below takes effect.</div></div>

      <Card title="Provider" sub="Pick the company that will process payments.">
        <div className="providers">{PROVIDERS.map((p) => (
          <button key={p.id} className={`prov${v.provider === p.id ? " on" : ""}`} onClick={() => setV({ ...v, provider: p.id, enabled: p.id === "none" ? false : v.enabled })} aria-pressed={v.provider === p.id}>
            <b>{p.name}</b><span>{p.note}</span>{v.provider === p.id && <i><Ic n="check" s={14} /></i>}</button>))}</div>
      </Card>
      <div className="grid-2">
        <Card title="Settings">
          <div className="form-grid one">
            <Field label="Mode" hint="Use Test with the provider's test keys until you are sure everything works."><Segment value={v.mode} onChange={(m) => setV({ ...v, mode: m })} options={[{ v: "test", l: "Test mode" }, { v: "live", l: "Live mode" }]} /></Field>
            <Field label="Public key id" hint="Looks like rzp_test_… for Razorpay. Not a secret."><input value={v.key_id} onChange={(e) => setV({ ...v, key_id: e.target.value })} placeholder="Paste the key id" autoComplete="off" spellCheck={false} /></Field>
            <div className="row-between"><div><b>Enable payments on the website</b><small className="muted block">Needs a provider, the key id and the secret in the Worker.</small></div>
              <Toggle on={v.enabled} onChange={(x) => setV({ ...v, enabled: x })} label="Enable payments" /></div>
            {v.mode === "live" && v.enabled && <p className="note-box warn"><Ic n="warn" s={16} />Live mode charges real people. Test with the provider's test keys first.</p>}
            <div className="savebar on"><span>{dirty ? "Unsaved changes" : "Saved"}</span><button className="btn primary" disabled={!dirty || busy} onClick={save}>Save</button></div>
          </div>
        </Card>
        <Card title="Set-up checklist" sub="Each step turns green when done.">
          <ol className="steps">{steps.map((s, i) => <li key={i} className={s.ok ? "ok" : ""}><span>{s.ok ? <Ic n="check" s={14} /> : i + 1}</span><div><b>{s.t}</b><small>{s.s}</small></div></li>)}</ol>
          <div className="copyline"><small>Webhook address to give the provider</small><code>{hookUrl}</code><Badge tone="amber">Active after the payment code is added</Badge></div>
        </Card>
      </div>
    </>
  );
}
