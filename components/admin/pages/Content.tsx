"use client";
import { useEffect, useState } from "react";
import { call } from "../api";
import { MediaPicker } from "./Media";
import { useApi, useUi, PageHead, Card, Field, Toggle, Ic, Skeleton, ErrorBox, ago, Empty, Badge } from "../ui";

type L3 = { en: string; bn: string; hi: string };
const e3 = (): L3 => ({ en: "", bn: "", hi: "" });
const LANGS: [keyof L3, string][] = [["en", "English"], ["bn", "বাংলা"], ["hi", "हिन्दी"]];

function useSetting<T>(all: Record<string, { value: any; updated_at: string }> | undefined, key: string, def: T) {
  const { toast } = useUi();
  const base: T = (all?.[key]?.value as T) ?? def;
  const [val, setVal] = useState<T>(base);
  const [orig, setOrig] = useState<string>(JSON.stringify(base));
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | undefined>();
  useEffect(() => { setVal(base); setOrig(JSON.stringify(base)); /* eslint-disable-next-line */ }, [all, key]);
  const dirty = JSON.stringify(val) !== orig;
  async function save(tf?: (v: T) => T) {
    const value = tf ? tf(val) : val;
    setSaving(true);
    const r = await call("/api/admin/settings", { key, value });
    setSaving(false);
    if (r.ok) { setSavedAt(new Date().toISOString()); setVal(value); setOrig(JSON.stringify(value)); toast("Saved. The website shows this within a minute."); } else toast(r.status === 403 ? "Your role cannot change this." : "Could not save. Try again.", "err");
  }
  return { val, set: setVal, dirty, saving, save, updated: savedAt || all?.[key]?.updated_at };
}

function Multi({ label, v, on, area, hint }: { label: string; v: L3; on: (v: L3) => void; area?: boolean; hint?: string }) {
  return (
    <fieldset className="multi"><legend>{label}</legend>
      {LANGS.map(([k, name]) => (
        <label key={k}><span>{name}</span>
          {area ? <textarea rows={3} value={v?.[k] || ""} onChange={(e) => on({ ...e3(), ...v, [k]: e.target.value })} /> : <input value={v?.[k] || ""} onChange={(e) => on({ ...e3(), ...v, [k]: e.target.value })} />}
        </label>))}
      {hint && <small className="fld-h">{hint}</small>}
    </fieldset>
  );
}
function SaveBar({ s }: { s: { dirty: boolean; saving: boolean; save: () => void; updated?: string } }) {
  return (
    <div className={`savebar${s.dirty ? " on" : ""}`}>
      <span>{s.dirty ? <><i className="dot amber" />Unsaved changes</> : s.updated ? <>Last saved {ago(s.updated)}</> : "Nothing changed yet"}</span>
      <button className="btn primary" disabled={!s.dirty || s.saving} onClick={() => s.save()}>{s.saving ? "Saving…" : "Save changes"}</button>
    </div>
  );
}
const Pane = ({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) => <Card title={title} sub={sub}><div className="pane">{children}</div></Card>;

type P = { all: any };

function Banner({ all }: P) {
  const s = useSetting(all, "banner", { enabled: false, text: e3(), link: "" });
  const v = s.val;
  return (
    <Pane title="Announcement banner" sub="A thin message across the top of every page. Good for an event, a festival drive or an urgent appeal.">
      <div className="row-between"><div><b>Show the banner</b><small className="muted block">Turn off to hide it without losing the text.</small></div><Toggle on={v.enabled} onChange={(x) => s.set({ ...v, enabled: x })} label="Show the banner" /></div>
      <Multi label="Message" v={v.text} on={(t) => s.set({ ...v, text: t })} hint="Keep it to one short sentence." />
      <Field label="Link (optional)" hint="For example /en/donate/ . Leave empty for no link."><input value={v.link || ""} onChange={(e) => s.set({ ...v, link: e.target.value })} placeholder="/en/donate/" /></Field>
      {v.enabled && v.text.en && <div className="banner-preview"><Ic n="mega" s={16} />{v.text.en}</div>}
      <SaveBar s={s} />
    </Pane>
  );
}
function Contact({ all }: P) {
  const s = useSetting(all, "contact", { phone: "", email: "", whatsapp: "", facebook: "", hours: e3() });
  const v = s.val;
  return (
    <Pane title="Contact details" sub="Shown on the Contact page (Call, WhatsApp and Facebook buttons), in the footer and in the support chat. A button with nothing saved tells visitors it is not set up yet.">
      <div className="form-grid">
        <Field label="Phone"><input value={v.phone || ""} onChange={(e) => s.set({ ...v, phone: e.target.value })} inputMode="tel" /></Field>
        <Field label="Email"><input value={v.email || ""} onChange={(e) => s.set({ ...v, email: e.target.value })} inputMode="email" /></Field>
        <Field label="WhatsApp number" hint="With country code, for example +91 98300 12345. Opens WhatsApp on a visitor's phone. Leave empty if you do not use it."><input value={v.whatsapp || ""} onChange={(e) => s.set({ ...v, whatsapp: e.target.value })} inputMode="tel" placeholder="+91 98300 12345" /></Field>
        <Field label="Facebook page or profile" hint="Paste the page link, or just its name, for example facebook.com/yourpage. Opens the Facebook app on a visitor's phone. Leave empty if you do not use it."><input value={v.facebook || ""} onChange={(e) => s.set({ ...v, facebook: e.target.value })} placeholder="https://www.facebook.com/yourpage" /></Field>
      </div>
      <Multi label="Opening hours" v={v.hours} on={(h) => s.set({ ...v, hours: h })} />
      <SaveBar s={s} />
    </Pane>
  );
}
function Receipt({ all }: P) {
  const s = useSetting(all, "receipt", { name: "", reg_no: "", pan: "", g80_no: "", g80_from: "", g80_to: "", deduction_pct: "50", address: "", signatory: "", signatory_title: "", note: "" });
  const v = s.val;
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => s.set({ ...v, [k]: e.target.value });
  return (
    <Pane title="Receipts and tax" sub="Printed on every donation receipt and yearly statement that donors download from their account. Receipts only appear for gifts marked Received. Fill in the 80G fields only if the association holds a valid 80G approval; with them empty, receipts say 'acknowledgement of donation' and make no tax claim.">
      <div className="form-grid">
        <Field label="Legal name on receipts"><input value={v.name || ""} onChange={set("name")} placeholder="Whistle Blower Association" /></Field>
        <Field label="Registration number"><input value={v.reg_no || ""} onChange={set("reg_no")} /></Field>
        <Field label="Association PAN"><input value={v.pan || ""} onChange={set("pan")} /></Field>
        <Field label="80G approval number" hint="Leave empty if not approved yet."><input value={v.g80_no || ""} onChange={set("g80_no")} /></Field>
        <Field label="80G valid from" hint="For example 1 Apr 2026."><input value={v.g80_from || ""} onChange={set("g80_from")} /></Field>
        <Field label="80G valid to"><input value={v.g80_to || ""} onChange={set("g80_to")} /></Field>
        <Field label="Deduction (% of the gift)" hint="Usually 50 or 100, as stated in your 80G certificate."><input value={v.deduction_pct || ""} onChange={set("deduction_pct")} inputMode="numeric" /></Field>
        <Field label="Signatory name"><input value={v.signatory || ""} onChange={set("signatory")} /></Field>
        <Field label="Signatory title"><input value={v.signatory_title || ""} onChange={set("signatory_title")} placeholder="Secretary" /></Field>
      </div>
      <Field label="Registered address"><textarea rows={3} value={v.address || ""} onChange={set("address")} /></Field>
      <Field label="Extra note at the bottom (optional)"><textarea rows={2} value={v.note || ""} onChange={set("note")} /></Field>
      <SaveBar s={s} />
    </Pane>
  );
}
function Donate({ all }: P) {
  const s = useSetting(all, "donate", { amounts: [500, 1000, 2500, 5000], note: e3() });
  const v = s.val;
  return (
    <Pane title="Donation page" sub="The quick amounts people can tap, and a short note under them.">
      <Field label="Quick amounts (₹)" hint="Separate with commas. Up to 6 amounts.">
        <input value={v.amounts.join(", ")} onChange={(e) => s.set({ ...v, amounts: e.target.value.split(/[ ,]+/).map(Number).filter((n) => n >= 10 && n <= 1000000).slice(0, 6) })} />
      </Field>
      <div className="chips-row">{v.amounts.map((a: number) => <Badge key={a} tone="teal">₹{a.toLocaleString("en-IN")}</Badge>)}</div>
      <Multi label="Note under the amounts" v={v.note} on={(n) => s.set({ ...v, note: n })} area hint="For example: where the money goes, or that receipts are emailed." />
      <SaveBar s={s} />
    </Pane>
  );
}
function Fallback({ all }: P) {
  const s = useSetting<L3>(all, "chat_fallback", e3());
  return (
    <Pane title="Helper fallback message" sub="What the support chat says when a question is not about the association, or it has no answer.">
      <Multi label="Message" v={s.val} on={s.set} area hint="Leave a language empty to use the built-in message. The contact details are added below it automatically." />
      <SaveBar s={s} />
    </Pane>
  );
}
function Office({ all }: P) {
  const s = useSetting(all, "office", { label: "Whistle Blower Association", address: "", lat: 22.5726, lng: 88.3639, zoom: 15 });
  const v = s.val;
  const ok = Number.isFinite(+v.lat) && Number.isFinite(+v.lng);
  return (
    <Pane title="Office and map" sub="The footer map and address. To get the numbers, open Google Maps, right-click the spot and copy the first line.">
      <div className="form-grid">
        <Field label="Name on the map"><input value={v.label || ""} onChange={(e) => s.set({ ...v, label: e.target.value })} /></Field>
        <Field label="Latitude"><input value={v.lat} onChange={(e) => s.set({ ...v, lat: e.target.value as any })} inputMode="decimal" /></Field>
        <Field label="Longitude"><input value={v.lng} onChange={(e) => s.set({ ...v, lng: e.target.value as any })} inputMode="decimal" /></Field>
        <Field label="Zoom (1 to 19)"><input value={v.zoom} onChange={(e) => s.set({ ...v, zoom: e.target.value as any })} inputMode="numeric" /></Field>
        <Field label="Address" wide><textarea rows={2} value={v.address || ""} onChange={(e) => s.set({ ...v, address: e.target.value })} /></Field>
      </div>
      {ok && <iframe className="map-prev" title="Map preview" loading="lazy" src={`https://www.openstreetmap.org/export/embed.html?bbox=${+v.lng - 0.006}%2C${+v.lat - 0.004}%2C${+v.lng + 0.006}%2C${+v.lat + 0.004}&layer=mapnik&marker=${v.lat}%2C${v.lng}`} />}
      <SaveBar s={{ ...s, save: () => s.save((o) => ({ ...o, lat: +o.lat, lng: +o.lng, zoom: Math.min(19, Math.max(1, +o.zoom || 15)) })) }} />
    </Pane>
  );
}

function List<T extends object>({ all, k, title, sub, blank, render, noun }: P & { k: string; title: string; sub: string; blank: () => T; render: (it: T, set: (i: T) => void, pick: () => void) => React.ReactNode; noun: string }) {
  const s = useSetting<T[]>(all, k, []);
  const [pick, setPick] = useState<number | null>(null);
  const move = (i: number, d: number) => { const a = [...s.val]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; s.set(a); };
  return (
    <Pane title={title} sub={sub}>
      {s.val.length === 0 && <Empty icon="book" title={`No ${noun}s yet`} text="Add the first one. Until then the website shows its built-in sample text." />}
      {s.val.map((it, i) => (
        <div className="list-item" key={i}>
          <div className="list-h"><b>{noun[0].toUpperCase() + noun.slice(1)} {i + 1}</b>
            <div><button className="icon-btn sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><span style={{ transform: "rotate(180deg)", display: "grid" }}><Ic n="chevron" s={16} /></span></button>
              <button className="icon-btn sm" onClick={() => move(i, 1)} disabled={i === s.val.length - 1} aria-label="Move down"><Ic n="chevron" s={16} /></button>
              <button className="icon-btn sm" onClick={() => s.set(s.val.filter((_, j) => j !== i))} aria-label={`Remove ${noun}`}><Ic n="trash" s={16} /></button></div></div>
          {render(it, (n) => s.set(s.val.map((x, j) => (j === i ? n : x))), () => setPick(i))}
        </div>))}
      <button className="btn ghost" onClick={() => s.set([...s.val, blank()])}><Ic n="plus" s={16} />Add {noun}</button>
      {pick !== null && <MediaPicker onClose={() => setPick(null)} onPick={(url) => s.set(s.val.map((x, j) => (j === pick ? { ...x, image: url } : x)))} />}
      <SaveBar s={s} />
    </Pane>
  );
}

const SECTIONS = [
  { id: "banner", label: "Announcement banner", icon: "mega" }, { id: "contact", label: "Contact details", icon: "phone" }, { id: "donate", label: "Donation page", icon: "heart" }, { id: "receipt", label: "Receipts and tax", icon: "heart" },
  { id: "stories", label: "Stories", icon: "book" }, { id: "faq", label: "Questions and answers", icon: "help" }, { id: "fallback", label: "Helper fallback", icon: "chat" }, { id: "office", label: "Office and map", icon: "map" },
];

export default function Content() {
  const { data, loading, error, reload } = useApi<{ settings: any }>("/api/admin/settings");
  const [sec, setSec] = useState("banner");
  const all = data?.settings;
  return (
    <>
      <PageHead icon="edit" title="Site content" sub="Change what visitors read, in all three languages. Nothing goes live until you press Save." />
      {error && <ErrorBox msg={error} retry={reload} />}
      <div className="split">
        <nav className="subnav" aria-label="Content sections">{SECTIONS.map((x) => <button key={x.id} className={sec === x.id ? "on" : ""} onClick={() => setSec(x.id)}><Ic n={x.icon} s={17} />{x.label}</button>)}</nav>
        <div className="split-main">
          {loading && !all ? <Card><Skeleton rows={6} /></Card> : (
            <>
              {sec === "banner" && <Banner all={all} />}
              {sec === "contact" && <Contact all={all} />}
              {sec === "donate" && <Donate all={all} />}
              {sec === "receipt" && <Receipt all={all} />}
              {sec === "fallback" && <Fallback all={all} />}
              {sec === "office" && <Office all={all} />}
              {sec === "stories" && <List<{ title: L3; body: L3; image?: string }> all={all} k="stories" noun="story" title="Stories" sub="Short true stories (with permission) shown on the website." blank={() => ({ title: e3(), body: e3(), image: "" })}
                render={(it, set, pick) => (<>
                  <div className="story-pic">{it.image ? <img src={it.image} alt="" /> : <span>No picture</span>}<div><button className="btn ghost sm" onClick={pick}><Ic n="image" s={15} />{it.image ? "Change picture" : "Choose picture"}</button>{it.image && <button className="btn ghost sm" onClick={() => set({ ...it, image: "" })}>Remove</button>}</div></div>
                  <Multi label="Title" v={it.title} on={(t) => set({ ...it, title: t })} />
                  <Multi label="Story" v={it.body} on={(b) => set({ ...it, body: b })} area hint="Never use a child's full name or face without written permission from the guardian." /></>)} />}
              {sec === "faq" && <List<{ q: L3; a: L3 }> all={all} k="faq" noun="question" title="Questions and answers" sub="Shown on the FAQ page and used by the helper chat." blank={() => ({ q: e3(), a: e3() })}
                render={(it, set) => (<><Multi label="Question" v={it.q} on={(q) => set({ ...it, q })} /><Multi label="Answer" v={it.a} on={(a) => set({ ...it, a })} area /></>)} />}
            </>
          )}
        </div>
      </div>
    </>
  );
}
