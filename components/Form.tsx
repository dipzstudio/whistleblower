"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { api, setToken } from "@/lib/api";
import Select, { type Opt } from "./Select";

export type Field = { name: string; label: string; type?: "text" | "email" | "tel" | "textarea" | "select" | "multi" | "password"; options?: Opt[]; required?: boolean; auto?: string };

type Props = {
  endpoint: string;                 // path on the Worker, e.g. /api/submit
  extra?: Record<string, unknown>;  // merged into the body (e.g. { type: "help" })
  wrapData?: boolean;               // true: { ...extra, data: {fields} }; false: fields sent flat (sign in / sign up)
  fields: Field[];
  submit: string;
  ok: string;
  err: string;
  errors?: Record<string, string>;  // specific messages keyed by the API's error code
  redirect?: string;                // go here on success instead of showing the thank-you panel
  demo?: { title: string; lines: [string, string][]; fill: string; values: Record<string, string> }; // review-only sample login shown under the button
};

const M = {
  en: { nSel: "{n} selected", remove: "Remove", req: "Please fill this in", pick: "Please choose one", email: "Enter a valid email address", tel: "Enter a valid phone number", pw: "Use 8 or more characters", choose: "Choose…", sending: "Sending…", again: "Send another", thanks: "Thank you", opt: "(optional)" },
  hi: { nSel: "{n} चुने गए", remove: "हटाएँ", req: "कृपया इसे भरें", pick: "कृपया एक चुनें", email: "मान्य ईमेल पता लिखें", tel: "मान्य फ़ोन नंबर लिखें", pw: "8 या अधिक अक्षर लिखें", choose: "चुनें…", sending: "भेजा जा रहा है…", again: "एक और भेजें", thanks: "धन्यवाद", opt: "(वैकल्पिक)" },
  bn: { nSel: "{n}টি বাছা হয়েছে", remove: "বাদ দিন", req: "এটি পূরণ করুন", pick: "একটি বেছে নিন", email: "সঠিক ইমেল ঠিকানা লিখুন", tel: "সঠিক ফোন নম্বর লিখুন", pw: "৮ বা তার বেশি অক্ষর দিন", choose: "বেছে নিন…", sending: "পাঠানো হচ্ছে…", again: "আরেকটি পাঠান", thanks: "ধন্যবাদ", opt: "(ঐচ্ছিক)" },
};

export default function Form({ endpoint, extra, wrapData = true, fields, submit, ok, err, errors, redirect, demo }: Props) {
  const path = usePathname() || "";
  const lang = path.startsWith("/bn") ? "bn" : path.startsWith("/hi") ? "hi" : "en";
  const m = M[lang];
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState<Record<string, string>>({});
  const [n, setN] = useState(0); // bump to reset the form (and the custom dropdowns inside it)

  function check(f: Field, v: string): string {
    v = v.trim();
    if (!v) return f.required ? (f.type === "select" || f.type === "multi" ? m.pick : m.req) : "";
    if (f.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return m.email;
    if (f.type === "tel" && v.replace(/\D/g, "").length < 8) return m.tel;
    if (f.type === "password" && v.length < 8) return m.pw;
    return "";
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    const problems: Record<string, string> = {};
    for (const f of fields) {
      data[f.name] = String(fd.get(f.name) ?? "");
      const p = check(f, data[f.name]);
      if (p) problems[f.name] = p;
    }
    setBad(problems);
    if (Object.keys(problems).length) {
      document.getElementById(`f-${Object.keys(problems)[0]}`)?.focus();
      return;
    }
    setState("busy");
    const body = wrapData ? { ...extra, data, website: fd.get("website") } : { ...extra, ...data };
    const r = await api(endpoint, body);
    if (r.ok) {
      if (r.data.token) setToken(r.data.token);
      if (redirect) {
        // Sign in / sign up can send people back to the page they came from (?next=/en/fundraise/start/). Only our own pages are allowed.
        const next = new URLSearchParams(window.location.search).get("next");
        window.location.href = next && /^\/(en|bn|hi)\/[\w\-./?=&%]*$/.test(next) && !next.includes("//") ? next : redirect;
        return;
      }
      setState("ok");
      setMsg(ok);
    } else {
      setState("err");
      setMsg((r.data.error && errors?.[r.data.error]) || err);
    }
  }

  if (state === "ok")
    return (
      <div className="done" role="status">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M7.5 12.5l3 3 6-7" /></svg>
        <h3>{m.thanks}</h3>
        <p>{msg}</p>
        <button type="button" className="btn line" onClick={() => { setState("idle"); setBad({}); setN(n + 1); }}>{m.again}</button>
      </div>
    );

  return (
    <form key={n} onSubmit={onSubmit} noValidate className="form">
      {fields.map((f) => (
        <div className={`field${bad[f.name] ? " bad" : ""}`} key={f.name}>
          <label htmlFor={`f-${f.name}`}>{f.label}{f.required && <span className="req" aria-hidden="true"> *</span>}</label>
          {f.type === "textarea" ? (
            <textarea id={`f-${f.name}`} name={f.name} rows={4} aria-invalid={!!bad[f.name]} />
          ) : f.type === "select" ? (
            <Select id={`f-${f.name}`} name={f.name} options={f.options ?? []} placeholder={m.choose} invalid={!!bad[f.name]} />
          ) : f.type === "multi" ? (
            <Select id={`f-${f.name}`} name={f.name} options={f.options ?? []} placeholder={m.choose} invalid={!!bad[f.name]} multiple
              countLabel={(c) => m.nSel.replace("{n}", String(c))} removeLabel={m.remove} />
          ) : (
            <input id={`f-${f.name}`} name={f.name} type={f.type ?? "text"} autoComplete={f.auto} aria-invalid={!!bad[f.name]} inputMode={f.type === "tel" ? "tel" : undefined} />
          )}
          {bad[f.name] && <p className="ferr" role="alert">{bad[f.name]}</p>}
        </div>
      ))}
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button className="btn wide" disabled={state === "busy"}>{state === "busy" ? m.sending : submit}</button>
      {state === "err" && <p className="msg err" role="alert">{msg}</p>}
      {demo && (
        <div className="demo">
          <p className="demo-t">{demo.title}</p>
          <dl>{demo.lines.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd><code>{v}</code></dd></div>))}</dl>
          <button type="button" className="btn line" onClick={() => { for (const [k, v] of Object.entries(demo.values)) { const el = document.getElementById(`f-${k}`) as HTMLInputElement | null; if (el) el.value = v; } setBad({}); }}>{demo.fill}</button>
        </div>
      )}
    </form>
  );
}
