"use client";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import type { Lang } from "@/lib/i18n";
import { t3, rupees } from "@/lib/t3";

export type Camp = { code: string; title: string; beneficiary: string; goal: number; card_url?: string | null };

// The QR code and the poster point straight at the payment page. Social posts use /s/CODE, a tiny page that carries the preview
// (title, help message and QR card) for Facebook, X and WhatsApp and then sends people on to the payment page.
export const campUrl = (code: string, lang: Lang) => `${window.location.origin}/${lang}/pay/?c=${code}`;
// The "?v=" part changes whenever the preview card is made again, so Facebook and others read the new card instead of an old cached one.
export const shareLink = (code: string, card?: string | null) => `${window.location.origin}/s/${code}${card && card.includes("v=") ? "?v=" + card.split("v=")[1] : ""}`;
export const helpMessage = (lang: Lang, camp: Camp) => t3(lang)(
  `Please help ${camp.beneficiary}. “${camp.title}”. Every rupee counts. Scan the QR code or tap the link to donate safely through Whistle Blower Association.`,
  `${camp.beneficiary}-কে সাহায্য করুন। “${camp.title}”। প্রতিটি টাকা কাজে লাগে। QR কোড স্ক্যান করুন বা লিংকে ট্যাপ করে হুইসেল ব্লোয়ার অ্যাসোসিয়েশনের মাধ্যমে নিরাপদে দান করুন।`,
  `${camp.beneficiary} की मदद कीजिए। “${camp.title}”। हर रुपया काम आता है। QR कोड स्कैन करें या लिंक खोलकर व्हिसल ब्लोअर एसोसिएशन के ज़रिए सुरक्षित दान करें।`,
);

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number, lines: number): string[] {
  const words = text.split(/\s+/); const out: string[] = []; let cur = "";
  for (const w of words) {
    const tryLine = cur ? cur + " " + w : w;
    if (ctx.measureText(tryLine).width > max && cur) { out.push(cur); cur = w; } else cur = tryLine;
  }
  if (cur) out.push(cur);
  if (out.length > lines) { out.length = lines; out[lines - 1] = out[lines - 1].replace(/\s*\S*$/, "") + "…"; }
  return out;
}

// A square-ish poster someone can post on Instagram or print: the QR, who it is for and where it leads.
async function makePoster(url: string, camp: Camp, lang: Lang): Promise<Blob> {
  const t = t3(lang);
  try { await (document as any).fonts?.ready; } catch {}
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d")!;
  const font = getComputedStyle(document.body).fontFamily;
  x.fillStyle = "#f7fbfa"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#2f7d78"; x.fillRect(0, 0, W, 170);
  x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
  x.font = `600 46px ${font}`; x.fillText(t("Whistle Blower Association", "হুইসেল ব্লোয়ার অ্যাসোসিয়েশন", "व्हिसल ब्लोअर एसोसिएशन"), W / 2, 85);
  x.fillStyle = "#23323a"; x.font = `600 56px ${font}`;
  let y = 270;
  for (const l of wrap(x, t(`Please help ${camp.beneficiary}`, `${camp.beneficiary}-কে সাহায্য করুন`, `${camp.beneficiary} की मदद कीजिए`), 940, 2)) { x.fillText(l, W / 2, y); y += 72; }
  x.fillStyle = "#5b6e76"; x.font = `400 38px ${font}`; y += 8;
  for (const l of wrap(x, camp.title, 900, 3)) { x.fillText(l, W / 2, y); y += 52; }
  const qr = await QRCode.toDataURL(url, { width: 640, margin: 1, errorCorrectionLevel: "M", color: { dark: "#1b3a38", light: "#ffffff" } });
  const img = new Image(); img.src = qr; await img.decode();
  // Everything below the QR (caption, goal, link) needs about 270px; the QR shrinks to fit so nothing ever overlaps.
  const pad = 34, foot = 290;
  const qy = y + 50 + pad;
  const size = Math.max(320, Math.min(560, H - foot - qy - pad));
  const qx = (W - size) / 2;
  x.fillStyle = "#fff"; x.strokeStyle = "#d5e4e0"; x.lineWidth = 3;
  x.beginPath(); x.roundRect(qx - pad, qy - pad, size + pad * 2, size + pad * 2, 36); x.fill(); x.stroke();
  x.drawImage(img, qx, qy, size, size);
  let fy = qy + size + pad + 70;
  x.fillStyle = "#2f7d78"; x.font = `600 50px ${font}`;
  x.fillText(t("Scan to donate", "দান করতে স্ক্যান করুন", "दान के लिए स्कैन करें"), W / 2, fy);
  fy += 66;
  x.fillStyle = "#23323a"; x.font = `500 38px ${font}`;
  x.fillText(`${t("Goal", "লক্ষ্য", "लक्ष्य")} ${rupees(camp.goal)}`, W / 2, fy);
  fy += 62;
  x.fillStyle = "#5b6e76"; x.font = `400 30px ${font}`;
  x.fillText(url.replace(/^https?:\/\//, ""), W / 2, Math.min(fy, H - 40));
  return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("png"))), "image/png"));
}

// Wide preview card (1200x630) shown by Facebook, X and WhatsApp when the link is shared. The QR is on the card itself.
export async function makeCard(url: string, camp: Camp, lang: Lang): Promise<Blob> {
  const t = t3(lang);
  try { await (document as any).fonts?.ready; } catch {}
  const W = 1200, H = 630, c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d")!;
  const font = getComputedStyle(document.body).fontFamily;
  x.fillStyle = "#f7fbfa"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#2f7d78"; x.fillRect(0, 0, 18, H);
  x.textAlign = "left"; x.textBaseline = "alphabetic";
  x.fillStyle = "#2f7d78"; x.font = `600 30px ${font}`;
  x.fillText(t("Whistle Blower Association", "হুইসেল ব্লোয়ার অ্যাসোসিয়েশন", "व्हिसल ब्लोअर एसोसिएशन"), 64, 90);
  x.fillStyle = "#23323a"; x.font = `600 54px ${font}`;
  let y = 180;
  for (const l of wrap(x, t(`Please help ${camp.beneficiary}`, `${camp.beneficiary}-কে সাহায্য করুন`, `${camp.beneficiary} की मदद कीजिए`), 660, 2)) { x.fillText(l, 64, y); y += 70; }
  x.fillStyle = "#5b6e76"; x.font = `400 34px ${font}`; y += 6;
  for (const l of wrap(x, camp.title, 660, 3)) { x.fillText(l, 64, y); y += 48; }
  x.fillStyle = "#c9582c"; x.font = `600 36px ${font}`;
  x.fillText(`${t("Goal", "লক্ষ্য", "लक्ष्य")} ${rupees(camp.goal)}`, 64, H - 70);
  const qr = await QRCode.toDataURL(url, { width: 420, margin: 1, errorCorrectionLevel: "M", color: { dark: "#1b3a38", light: "#ffffff" } });
  const img = new Image(); img.src = qr; await img.decode();
  const size = 380, qx = W - size - 90, qy = 90;
  x.fillStyle = "#fff"; x.strokeStyle = "#d5e4e0"; x.lineWidth = 3;
  x.beginPath(); x.roundRect(qx - 26, qy - 26, size + 52, size + 52, 28); x.fill(); x.stroke();
  x.drawImage(img, qx, qy, size, size);
  x.textAlign = "center"; x.fillStyle = "#2f7d78"; x.font = `600 32px ${font}`;
  x.fillText(t("Scan to donate", "দান করতে স্ক্যান করুন", "दान के लिए स्कैन करें"), qx + size / 2, qy + size + 80);
  return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("png"))), "image/png"));
}

const Ig = () => (
  <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
    <defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#feda75" /><stop offset=".35" stopColor="#fa7e1e" /><stop offset=".6" stopColor="#d62976" /><stop offset=".85" stopColor="#962fbf" /><stop offset="1" stopColor="#4f5bd5" /></linearGradient></defs>
    <circle cx="24" cy="24" r="24" fill="url(#ig)" />
    <rect x="12.5" y="12.5" width="23" height="23" rx="7" fill="none" stroke="#fff" strokeWidth="2.6" />
    <circle cx="24" cy="24" r="5.6" fill="none" stroke="#fff" strokeWidth="2.6" />
    <circle cx="31" cy="17" r="1.7" fill="#fff" />
  </svg>
);
const Xi = () => (
  <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
    <circle cx="24" cy="24" r="24" fill="#111" />
    <path d="M26.6 22.3 34.7 13h-1.9l-7 8.1L20.2 13H13.7l8.5 12.3L13.7 35h1.9l7.4-8.6 5.9 8.6h6.5zM16.3 14.5h3l13.5 19.1h-3z" fill="#fff" />
  </svg>
);

export default function ShareKit({ lang, camp, compact, editable }: { lang: Lang; camp: Camp; compact?: boolean; editable?: boolean }) {
  const t = t3(lang);
  const [url, setUrl] = useState("");
  const [qr, setQr] = useState("");
  const [msg, setMsg] = useState("");
  const [mine, setMine] = useState("");   // the help message, editable before sharing
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const u = campUrl(camp.code, lang); setUrl(u); setMine(helpMessage(lang, camp));
    QRCode.toDataURL(u, { width: 480, margin: 1, errorCorrectionLevel: "M", color: { dark: "#1b3a38", light: "#ffffff" } }).then(setQr).catch(() => {});
  }, [camp.code, lang]);

  const say = (m: string) => { setMsg(m); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setMsg(""), 5000); };
  const text = mine || helpMessage(lang, camp);
  const link = typeof window === "undefined" ? "" : shareLink(camp.code, camp.card_url);
  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer");
  const enc = encodeURIComponent;

  async function copy(s: string, ok: string) {
    try { await navigator.clipboard.writeText(s); say(ok); }
    catch { say(t("Could not copy. Please copy it by hand.", "কপি করা গেল না। নিজে কপি করুন।", "कॉपी नहीं हो सका। कृपया खुद कॉपी करें।")); }
  }
  async function download(blob?: Blob) {
    const b = blob || await makePoster(url, camp, lang);
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `fundraiser-${camp.code}.png`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  async function instagram() {
    // Instagram has no web share link. On a phone the share sheet can hand the poster straight to the Instagram app;
    // elsewhere we save the poster, copy the caption and open Instagram, so posting is one paste away.
    try {
      const blob = await makePoster(url, camp, lang);
      const file = new File([blob], `fundraiser-${camp.code}.png`, { type: "image/png" });
      const nav = navigator as any;
      const phone = window.matchMedia("(pointer: coarse)").matches;   // the system share sheet suits phones; on a computer save + open Instagram works better
      if (phone && nav.canShare && nav.canShare({ files: [file] })) {
        try { await nav.share({ files: [file], text: `${text} ${link}` }); return; }
        catch (e: any) { if (e?.name === "AbortError") return; /* share sheet refused: use the save-and-copy route below */ }
      }
      await download(blob);
      try { await navigator.clipboard.writeText(`${text} ${link}`); } catch {}
      say(t("Poster saved and caption copied. Open Instagram, add the poster to a post or story and paste the caption.", "পোস্টার সেভ হয়েছে ও ক্যাপশন কপি হয়েছে। ইনস্টাগ্রামে গিয়ে পোস্টারটি পোস্ট বা স্টোরিতে দিন ও ক্যাপশন পেস্ট করুন।", "पोस्टर सेव हो गया और कैप्शन कॉपी हो गया। इंस्टाग्राम खोलकर पोस्ट या स्टोरी में पोस्टर लगाएँ और कैप्शन पेस्ट करें।"));
      open("https://www.instagram.com/");
    } catch (e: any) { if (e?.name !== "AbortError") say(t("Could not prepare the poster. Try “Download poster”.", "পোস্টার তৈরি করা গেল না। “পোস্টার ডাউনলোড” চেষ্টা করুন।", "पोस्टर नहीं बन सका। “पोस्टर डाउनलोड” आज़माएँ।")); }
  }

  const items: { k: string; label: string; icon: React.ReactNode; go: () => void }[] = [
    { k: "fb", label: "Facebook", icon: <img src="/img/contact-fb.png" alt="" width="52" height="52" />, go: () => open(`https://www.facebook.com/sharer/sharer.php?u=${enc(link)}&quote=${enc(text)}`) },
    { k: "ig", label: "Instagram", icon: <Ig />, go: instagram },
    { k: "x", label: "X", icon: <Xi />, go: () => open(`https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(link)}`) },
    { k: "wa", label: "WhatsApp", icon: <img src="/img/contact-wa.png" alt="" width="52" height="52" />, go: () => open(`https://wa.me/?text=${enc(text + " " + link)}`) },
  ];

  return (
    <div className={`sk${compact ? " compact" : ""}`}>
      <div className="sk-qr">
        {qr ? <img src={qr} alt={t("QR code that opens this fundraiser", "এই তহবিলের QR কোড", "इस फ़ंडरेज़र का QR कोड")} width="220" height="220" /> : <div className="sk-ph" />}
        <p>{t("Scan to open the payment page", "পেমেন্টের পাতা খুলতে স্ক্যান করুন", "पेमेंट पेज खोलने के लिए स्कैन करें")}</p>
      </div>
      <div className="sk-side">
        <p className="sk-h">{t("Share it where people will see it", "যেখানে মানুষ দেখবে সেখানে শেয়ার করুন", "जहाँ लोग देखेंगे वहाँ शेयर करें")}</p>
        {editable ? (
          <>
            <label className="sk-lab" htmlFor={`sk-m-${camp.code}`}>{t("Your message (you can edit it)", "আপনার বার্তা (বদলাতে পারেন)", "आपका संदेश (आप बदल सकते हैं)")}</label>
            <textarea id={`sk-m-${camp.code}`} className="sk-msgbox" rows={3} value={mine} onChange={(e) => setMine(e.target.value)} maxLength={400} />
          </>
        ) : (
          <>
            <p className="sk-lab">{t("Message that goes with the link", "লিংকের সঙ্গে যে বার্তা যাবে", "लिंक के साथ जाने वाला संदेश")}</p>
            <blockquote className="sk-quote">{text}</blockquote>
          </>
        )}
        <ul className="sk-row">
          {items.map((i) => (
            <li key={i.k}><button type="button" className="sk-b" onClick={i.go} aria-label={t("Share on ", "শেয়ার করুন: ", "शेयर करें: ") + i.label}><span className="sk-i" style={i.k === "wa" ? { background: "#25d366" } : i.k === "fb" ? { background: "#1877f2" } : undefined}>{i.icon}</span><span>{i.label}</span></button></li>
          ))}
        </ul>
        <div className="sk-act">
          <button type="button" className="btn line sm" onClick={() => copy(link, t("Link copied.", "লিংক কপি হয়েছে।", "लिंक कॉपी हो गया।"))}>{t("Copy link", "লিংক কপি", "लिंक कॉपी")}</button>
          <button type="button" className="btn line sm" onClick={() => download().catch(() => say(t("Could not make the poster.", "পোস্টার তৈরি হল না।", "पोस्टर नहीं बन सका।")))}>{t("Download poster", "পোস্টার ডাউনলোড", "पोस्टर डाउनलोड")}</button>
          <button type="button" className="btn line sm" onClick={() => copy(`${text} ${link}`, t("Message copied.", "বার্তা কপি হয়েছে।", "संदेश कॉपी हो गया।"))}>{t("Copy message", "বার্তা কপি", "संदेश कॉपी")}</button>
        </div>
        <p className="sk-msg" role="status" aria-live="polite">{msg}</p>
        <p className="small sk-url">{link.replace(/^https?:\/\//, "")}</p>
      </div>
    </div>
  );
}
