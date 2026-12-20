"use client";
import { tr } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import Link from "next/link";
import Select from "./Select";
import type { Lang } from "@/lib/i18n";
import { useSite, tx } from "@/lib/site";

export default function DonateForm({ lang }: { lang: Lang }) {
  const t = (en: string, bn: string) => tr(lang, en, bn);
  const [camp, setCamp] = useState<{ code: string; title: string; beneficiary: string } | null>(null);
  const [amount, setAmount] = useState("1500");
  const [custom, setCustom] = useState("");
  const [freq, setFreq] = useState("monthly");
  const [state, setState] = useState<"idle" | "busy" | "done" | "err">("idle");
  const [bad, setBad] = useState<Record<string, string>>({});
  const site = useSite().donate;
  const opts = (site?.amounts?.length ? site.amounts : [500, 1500, 5000]).map(String);
  const note = tx(site?.note, lang);
  useEffect(() => { setAmount((a) => (a === "other" || opts.includes(a) ? a : opts[Math.min(1, opts.length - 1)])); /* eslint-disable-next-line */ }, [opts.join(",")]);
  const value = amount === "other" ? Number(custom) : Number(amount);

  // /donate/?c=CODE: this gift goes to one fundraiser.
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("c");
    if (!code) return;
    api("/api/campaign?c=" + encodeURIComponent(code)).then((r) => { if (r.ok && r.data.campaign.status === "active") setCamp(r.data.campaign); });
  }, []);

  async function go(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const problems: Record<string, string> = {};
    if (!(value >= 10)) problems.cust = t("Enter an amount of ₹10 or more", "₹১০ বা তার বেশি অঙ্ক লিখুন");
    setBad(problems);
    if (Object.keys(problems).length) return;
    setState("busy");
    const r = await api("/api/donate", { amount: value, frequency: freq, purpose: fd.get("purpose") || "general", campaign: camp?.code });
    if (r.ok && r.data.code) { window.location.href = `/${lang}/pay/?c=${r.data.code}`; return; }
    setState(r.ok ? "done" : "err");
  }

  if (state === "done")
    return (
      <div className="done" role="status">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M7.5 12.5l3 3 6-7" /></svg>
        <h3>{t("Thank you.", "ধন্যবাদ।")}</h3>
        {camp && <p><Link href={`/${lang}/pay/?c=${camp.code}`}>{t("Back to the fundraiser →", "তহবিলের পাতায় ফিরুন →")}</Link></p>}
        <p>{t("Your pledge is saved. This draft site does not take real payments yet, so no money has moved.", "আপনার প্রতিশ্রুতি সংরক্ষিত হয়েছে। এই খসড়া সাইটে এখনও আসল পেমেন্ট নেওয়া হয় না, তাই কোনো টাকা কাটা হয়নি।")}</p>
      </div>
    );

  return (
    <form onSubmit={go} noValidate className="form">
      {camp && (
        <div className="don-camp">
          <small>{t("You are giving to a fundraiser", "আপনি একটি তহবিলে দিচ্ছেন")}</small>
          <b>{camp.title}</b>
          <span>{t("for ", "যাঁর জন্য: ")}{camp.beneficiary}</span>
        </div>
      )}
      <fieldset className="amounts">
        <legend>{t("How often", "কতবার")}</legend>
        {[["monthly", t("Every month", "প্রতি মাসে")], ["once", t("Just once", "শুধু একবার")]].map(([v, l]) => (
          <label key={v}><input type="radio" name="freq" value={v} checked={freq === v} onChange={() => setFreq(v)} /><span>{l}</span></label>
        ))}
      </fieldset>
      <fieldset className="amounts">
        <legend>{t("Amount (₹)", "অঙ্ক (₹)")}</legend>
        {[...opts, "other"].map((v) => (
          <label key={v}>
            <input type="radio" name="amt" value={v} checked={amount === v} onChange={() => setAmount(v)} />
            <span>{v === "other" ? t("Other", "অন্য") : "₹" + Number(v).toLocaleString("en-IN")}</span>
          </label>
        ))}
      </fieldset>
      {note && <p className="small amt-note">{note}</p>}
      {amount === "other" && (
        <div className={`field${bad.cust ? " bad" : ""}`}>
          <label htmlFor="f-cust">{t("Your amount (₹)", "আপনার অঙ্ক (₹)")}</label>
          <input id="f-cust" type="number" min={10} inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value)} />
          {bad.cust && <p className="ferr" role="alert">{bad.cust}</p>}
        </div>
      )}
      <div className="field">
        <label htmlFor="f-purpose">{t("Where should it go?", "কোথায় যাবে?")}</label>
        <Select id="f-purpose" name="purpose" defaultValue="general" placeholder={t("Choose…", "বেছে নিন…")} options={[
          { v: "general", l: t("Wherever it is needed most", "যেখানে সবচেয়ে বেশি দরকার") },
          { v: "shelter", l: t("Shelter", "আশ্রয়") },
          { v: "health", l: t("Healthcare", "স্বাস্থ্যসেবা") },
          { v: "food", l: t("Food", "খাবার") },
          { v: "education", l: t("Education", "শিক্ষা") },
          { v: "festival", l: t("Festival giving", "উৎসবে দান") },
        ]} />
      </div>
      <button className="btn wide" disabled={state === "busy"}>
        {t("Donate", "দান করুন")} {value >= 10 ? `₹${value.toLocaleString("en-IN")}` : ""}{freq === "monthly" ? t(" a month", " প্রতি মাসে") : ""}
      </button>
      <p className="small" style={{ marginTop: "0.8rem" }}>{t("Next you get your own payment page with a QR code. Online payment is not switched on yet.", "এরপর QR কোডসহ আপনার নিজের পেমেন্টের পাতা পাবেন। অনলাইন পেমেন্ট এখনও চালু হয়নি।")}</p>
      {state === "err" && <p className="msg err" role="alert">{t("Sorry, something went wrong. Please try again.", "দুঃখিত, কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।")}</p>}
    </form>
  );
}
