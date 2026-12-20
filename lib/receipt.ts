// Donation receipts and yearly tax statements, drawn in the browser as a PDF (no library, so Bangla and Hindi print correctly).
// Each A4 page is painted on a canvas with the site fonts, saved as a JPEG and wrapped in a small hand-written PDF file.
import type { Lang } from "./i18n";
import { t3 } from "./t3";

export type Org = { name?: string; reg_no?: string; pan?: string; g80_no?: string; g80_from?: string; g80_to?: string; deduction_pct?: string; address?: string; signatory?: string; signatory_title?: string; note?: string };
export type Donor = { name?: string; email?: string; phone?: string | null; pan?: string | null; address?: string | null };
export type Gift = { code: string | null; amount: number; frequency?: string; purpose?: string; created_at: string; paid_at?: string | null; campaigns?: { title?: string; beneficiary?: string } | null };

const W = 1240, H = 1754; // A4 at 150 dpi
const INK = "#23323a", MUTED = "#5b6e76", TEAL = "#2f7d78", RULE = "#d5e4e0", SOFT = "#eaf4f1";
const FONT = `"BnDigits","Hind Siliguri","Hind","Segoe UI",system-ui,sans-serif`;
const SERIF = `"BnDigits","Source Serif 4","Noto Serif Bengali","Noto Serif Devanagari",Georgia,serif`;

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const two = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : ""));
const three = (n: number) => (n >= 100 ? ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + two(n % 100) : "") : two(n));
// 125000 -> "one lakh twenty five thousand" (Indian grouping), used for "Rupees ... only".
export function inWords(n: number): string {
  n = Math.floor(n);
  if (n === 0) return "zero";
  const parts: string[] = [];
  const cr = Math.floor(n / 1e7), la = Math.floor((n % 1e7) / 1e5), th = Math.floor((n % 1e5) / 1e3), rest = n % 1e3;
  if (cr) parts.push(three(cr) + " crore");
  if (la) parts.push(two(la) + " lakh");
  if (th) parts.push(two(th) + " thousand");
  if (rest) parts.push(three(rest));
  return parts.join(" ");
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
export const fyOf = (iso: string) => { const d = new Date(iso); return d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1; };
export const fyLabel = (fy: number) => `${fy}–${String(fy + 1).slice(2)}`;
export const receiptNo = (code: string, iso: string) => `WBA/${fyLabel(fyOf(iso))}/${code.toUpperCase()}`;

type Ctx = CanvasRenderingContext2D;
function wrap(c: Ctx, text: string, max: number): string[] {
  const out: string[] = [];
  for (const para of String(text).split("\n")) {
    let line = "";
    for (const w of para.split(/\s+/)) {
      const test = line ? line + " " + w : w;
      if (c.measureText(test).width > max && line) { out.push(line); line = w; } else line = test;
    }
    out.push(line);
  }
  return out;
}
function paragraph(c: Ctx, text: string, x: number, y: number, max: number, lh: number): number {
  for (const l of wrap(c, text, max)) { c.fillText(l, x, y); y += lh; }
  return y;
}
async function fontsReady() { try { await Promise.all(["400 30px " + FONT, "600 30px " + FONT, "500 30px " + SERIF].map((f) => document.fonts.load(f, "অআকखगAa₹"))); } catch {} }

function newPage(): [HTMLCanvasElement, Ctx] {
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
  c.textBaseline = "alphabetic";
  return [cv, c];
}
function letterhead(c: Ctx, org: Org, title: string) {
  c.fillStyle = TEAL; c.fillRect(0, 0, W, 14);
  // simple mark: rounded square with a heart
  c.fillStyle = TEAL; c.beginPath(); c.roundRect(80, 70, 78, 78, 18); c.fill();
  c.fillStyle = "#fff"; c.font = `700 44px ${FONT}`; c.textAlign = "center"; c.fillText("♥", 119, 125);
  c.textAlign = "left"; c.fillStyle = INK; c.font = `600 40px ${SERIF}`; c.fillText(org.name || "Whistle Blower Association", 180, 105);
  c.fillStyle = MUTED; c.font = `400 24px ${FONT}`;
  let y = 140;
  if (org.address) for (const l of wrap(c, org.address, 760).slice(0, 2)) { c.fillText(l, 180, y); y += 30; }
  const ids = [org.reg_no && `Reg. No. ${org.reg_no}`, org.pan && `PAN ${org.pan}`].filter(Boolean).join("   ·   ");
  if (ids) c.fillText(ids, 180, y);
  c.textAlign = "right"; c.fillStyle = TEAL; c.font = `600 34px ${SERIF}`; c.fillText(title, W - 80, 112);
  c.textAlign = "left";
  c.fillStyle = RULE; c.fillRect(80, 200, W - 160, 2);
}
function toPdf(pages: HTMLCanvasElement[]): Blob {
  const enc = (s: string) => new TextEncoder().encode(s);
  const chunks: Uint8Array[] = []; const offs: number[] = []; let pos = 0;
  const push = (b: Uint8Array) => { chunks.push(b); pos += b.length; };
  const obj = (n: number, body: string | Uint8Array[]) => { offs[n] = pos; push(enc(`${n} 0 obj\n`)); if (typeof body === "string") push(enc(body)); else body.forEach(push); push(enc("\nendobj\n")); };
  push(enc("%PDF-1.4\n"));
  const n = pages.length;
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Count ${n} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`);
  pages.forEach((cv, i) => {
    const b64 = cv.toDataURL("image/jpeg", 0.9).split(",")[1];
    const bin = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
    const pg = 3 + i * 3, im = pg + 1, ct = pg + 2;
    obj(pg, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im${i} ${im} 0 R >> >> /Contents ${ct} 0 R >>`);
    obj(im, [enc(`<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bin.length} >>\nstream\n`), bin, enc("\nendstream")]);
    const draw = `q 595.28 0 0 841.89 0 0 cm /Im${i} Do Q`;
    obj(ct, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
  });
  const xref = pos;
  let x = `xref\n0 ${3 * n + 3}\n0000000000 65535 f \n`;
  for (let i = 1; i <= 3 * n + 2; i++) x += String(offs[i]).padStart(10, "0") + " 00000 n \n";
  push(enc(x + `trailer\n<< /Size ${3 * n + 3} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`));
  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}
const fmtDate = (iso: string, lang: Lang) => new Date(iso).toLocaleDateString(lang === "bn" ? "bn-IN" : lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" });

function taxNote(org: Org, t: ReturnType<typeof t3>): string {
  if (!org.g80_no) return t("This receipt acknowledges your donation. The association will add its tax-exemption details here once they are registered.", "এটি আপনার দানের প্রাপ্তিস্বীকার। কর-ছাড়ের তথ্য নিবন্ধিত হলে সংস্থা এখানে যোগ করবে।", "यह आपके दान की पावती है। कर-छूट का पंजीकरण होने पर संस्था विवरण यहाँ जोड़ेगी।");
  const pct = org.deduction_pct || "50";
  const valid = org.g80_from || org.g80_to ? ` (${org.g80_from || "…"} – ${org.g80_to || "…"})` : "";
  return t(
    `Donations to this association are eligible for deduction under section 80G of the Income-tax Act, 1961 — approval no. ${org.g80_no}${valid}, up to ${pct}% of the amount, subject to the donor’s qualifying limit. The deduction is available only to taxpayers who file under the old tax regime.`,
    `এই সংস্থায় দান আয়কর আইন, ১৯৬১-এর ৮০জি ধারায় কর-ছাড়ের যোগ্য — অনুমোদন নং ${org.g80_no}${valid}, অঙ্কের ${pct}% পর্যন্ত, দাতার যোগ্যতার সীমা অনুযায়ী। এই ছাড় শুধু পুরোনো কর ব্যবস্থায় রিটার্ন দাখিলকারীদের জন্য।`,
    `इस संस्था को दिया गया दान आयकर अधिनियम, 1961 की धारा 80G के तहत कटौती के योग्य है — अनुमोदन सं. ${org.g80_no}${valid}, राशि का ${pct}% तक, दानदाता की पात्रता सीमा के अनुसार। यह कटौती केवल पुरानी कर व्यवस्था में रिटर्न भरने वालों को मिलती है।`,
  );
}
function footer(c: Ctx, org: Org, t: ReturnType<typeof t3>, y: number) {
  c.fillStyle = INK; c.font = `600 26px ${FONT}`; c.textAlign = "right";
  c.fillText(org.signatory || t("Authorised signatory", "অনুমোদিত স্বাক্ষরকারী", "अधिकृत हस्ताक्षरकर्ता"), W - 80, y);
  c.fillStyle = MUTED; c.font = `400 23px ${FONT}`;
  c.fillText(org.signatory_title || t("For the association", "সংস্থার পক্ষে", "संस्था की ओर से"), W - 80, y + 32);
  c.textAlign = "left";
  c.fillStyle = MUTED; c.font = `400 21px ${FONT}`;
  c.fillText(t("This is a computer-generated receipt and does not need a signature.", "এটি কম্পিউটারে তৈরি রসিদ, স্বাক্ষর লাগে না।", "यह कंप्यूटर-जनित रसीद है, हस्ताक्षर आवश्यक नहीं।"), 80, H - 70);
  c.fillStyle = TEAL; c.fillRect(0, H - 14, W, 14);
}
function kv(c: Ctx, label: string, value: string, x: number, y: number, max: number): number {
  c.fillStyle = MUTED; c.font = `400 22px ${FONT}`; c.fillText(label.toUpperCase(), x, y);
  c.fillStyle = INK; c.font = `600 30px ${FONT}`;
  return paragraph(c, value || "—", x, y + 40, max, 40);
}

export async function makeReceipt(gift: Gift, donor: Donor, org: Org, lang: Lang): Promise<Blob> {
  const t = t3(lang);
  await fontsReady();
  const [cv, c] = newPage();
  const date = gift.paid_at || gift.created_at;
  letterhead(c, org, t("Donation receipt", "দানের রসিদ", "दान रसीद"));

  // receipt number and date
  c.fillStyle = SOFT; c.beginPath(); c.roundRect(80, 240, W - 160, 110, 16); c.fill();
  kv(c, t("Receipt no.", "রসিদ নং", "रसीद सं."), receiptNo(gift.code || "", date), 110, 276, 480);
  c.textAlign = "left"; kv(c, t("Date", "তারিখ", "तारीख़"), fmtDate(date, lang), 700, 276, 440);

  let y = 440;
  c.fillStyle = TEAL; c.font = `600 24px ${FONT}`; c.fillText(t("RECEIVED WITH THANKS FROM", "কৃতজ্ঞতার সঙ্গে গৃহীত, দাতা", "धन्यवाद सहित प्राप्त, दानदाता").toUpperCase(), 80, y);
  c.fillStyle = INK; c.font = `600 44px ${SERIF}`; c.fillText(donor.name || "", 80, y + 60);
  c.fillStyle = MUTED; c.font = `400 26px ${FONT}`;
  let yy = y + 100;
  if (donor.address) yy = paragraph(c, donor.address, 80, yy, W - 160, 34);
  const meta = [donor.email, donor.phone, donor.pan && `PAN ${donor.pan}`].filter(Boolean).join("   ·   ");
  if (meta) { c.fillText(meta, 80, yy); yy += 34; }

  // amount block
  y = Math.max(yy + 40, 640);
  c.strokeStyle = RULE; c.lineWidth = 2; c.beginPath(); c.roundRect(80, y, W - 160, 230, 20); c.stroke();
  c.fillStyle = MUTED; c.font = `400 22px ${FONT}`; c.fillText(t("AMOUNT RECEIVED", "প্রাপ্ত অঙ্ক", "प्राप्त राशि"), 120, y + 52);
  c.fillStyle = TEAL; c.font = `600 84px ${SERIF}`; c.fillText(inr(gift.amount), 120, y + 150);
  c.fillStyle = INK; c.font = `400 27px ${FONT}`;
  paragraph(c, `Rupees ${cap(inWords(gift.amount))} only`, 120, y + 198, W - 240, 34);

  y += 290;
  const purpose = gift.campaigns?.title ? `${t("Fundraiser", "তহবিল", "फ़ंडरेज़र")}: ${gift.campaigns.title}` : (gift.purpose && gift.purpose !== "general" ? gift.purpose : t("General donation — shelter, health, food and education", "সাধারণ দান — আশ্রয়, স্বাস্থ্য, খাদ্য ও শিক্ষা", "सामान्य दान — आश्रय, स्वास्थ्य, भोजन और शिक्षा"));
  kv(c, t("Towards", "উদ্দেশ্য", "उद्देश्य"), purpose, 80, y, 520);
  kv(c, t("Payment", "পেমেন্ট", "भुगतान"), `${t("Online", "অনলাইন", "ऑनलाइन")} · ${gift.frequency === "monthly" ? t("monthly gift", "মাসিক দান", "मासिक दान") : t("one-time gift", "এককালীন দান", "एक बार का दान")}`, 680, y, 480);

  // tax box
  y += 190;
  c.fillStyle = SOFT; const lines = (c.font = `400 25px ${FONT}`, wrap(c, taxNote(org, t), W - 240));
  const bh = 70 + lines.length * 36;
  c.beginPath(); c.roundRect(80, y, W - 160, bh, 16); c.fill();
  c.fillStyle = TEAL; c.font = `600 23px ${FONT}`; c.fillText(t("TAX BENEFIT", "কর-সুবিধা", "कर लाभ"), 110, y + 44);
  c.fillStyle = INK; c.font = `400 25px ${FONT}`;
  lines.forEach((l, i) => c.fillText(l, 110, y + 86 + i * 36));
  if (org.g80_no && !donor.pan) {
    c.fillStyle = "#8a5a12"; c.font = `400 23px ${FONT}`;
    paragraph(c, t("Tip: add your PAN under Profile → Tax details so it prints on your receipt for your tax filing.", "টিপ: কর-রিটার্নের জন্য প্রোফাইল → কর-তথ্যে আপনার PAN যোগ করুন, তাহলে রসিদে ছাপা হবে।", "सुझाव: प्रोफ़ाइल → कर विवरण में अपना PAN जोड़ें, ताकि वह रसीद पर छपे।"), 80, y + bh + 40, W - 160, 32);
  }
  if (org.note) { c.fillStyle = MUTED; c.font = `400 23px ${FONT}`; paragraph(c, org.note, 80, y + bh + 110, W - 160, 32); }

  c.fillStyle = TEAL; c.font = `500 40px ${SERIF}`; c.fillText(t("Thank you for standing with a child.", "একটি শিশুর পাশে দাঁড়ানোর জন্য ধন্যবাদ।", "एक बच्चे के साथ खड़े होने के लिए धन्यवाद।"), 80, H - 330);
  footer(c, org, t, H - 190);
  return toPdf([cv]);
}

// One page (or more) listing every confirmed gift in a financial year, for the donor's tax return.
export async function makeStatement(fy: number, rows: Gift[], donor: Donor, org: Org, lang: Lang): Promise<Blob> {
  const t = t3(lang);
  await fontsReady();
  const pages: HTMLCanvasElement[] = [];
  const total = rows.reduce((a, r) => a + r.amount, 0);
  const perPage = 17;
  const chunks: Gift[][] = []; for (let i = 0; i < Math.max(rows.length, 1); i += perPage) chunks.push(rows.slice(i, i + perPage));
  chunks.forEach((chunk, pi) => {
    const [cv, c] = newPage();
    letterhead(c, org, t("Donation statement", "দানের বিবরণী", "दान विवरण"));
    let y = 270;
    c.fillStyle = TEAL; c.font = `600 24px ${FONT}`; c.fillText(`${t("FINANCIAL YEAR", "অর্থবর্ষ", "वित्तीय वर्ष")} ${fyLabel(fy)}  (1 Apr ${fy} – 31 Mar ${fy + 1})`, 80, y);
    c.fillStyle = INK; c.font = `600 38px ${SERIF}`; c.fillText(donor.name || "", 80, y + 52);
    c.fillStyle = MUTED; c.font = `400 25px ${FONT}`;
    c.fillText([donor.email, donor.pan && `PAN ${donor.pan}`].filter(Boolean).join("   ·   "), 80, y + 90);
    y += 140;
    c.fillStyle = SOFT; c.fillRect(80, y, W - 160, 54);
    c.fillStyle = MUTED; c.font = `600 22px ${FONT}`;
    c.fillText(t("DATE", "তারিখ", "तारीख़"), 100, y + 36); c.fillText(t("RECEIPT NO.", "রসিদ নং", "रसीद सं."), 300, y + 36); c.fillText(t("TOWARDS", "উদ্দেশ্য", "उद्देश्य"), 640, y + 36);
    c.textAlign = "right"; c.fillText(t("AMOUNT", "অঙ্ক", "राशि"), W - 100, y + 36); c.textAlign = "left";
    y += 54;
    c.font = `400 25px ${FONT}`;
    chunk.forEach((g) => {
      const d = g.paid_at || g.created_at;
      c.fillStyle = INK;
      c.fillText(new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }), 100, y + 40);
      c.fillText(receiptNo(g.code || "", d), 300, y + 40);
      const what = g.campaigns?.title || t("General donation", "সাধারণ দান", "सामान्य दान");
      c.fillText(what.length > 30 ? what.slice(0, 29) + "…" : what, 640, y + 40);
      c.textAlign = "right"; c.fillText(inr(g.amount), W - 100, y + 40); c.textAlign = "left";
      c.fillStyle = RULE; c.fillRect(80, y + 62, W - 160, 1);
      y += 66;
    });
    if (rows.length === 0) { c.fillStyle = MUTED; c.fillText(t("No confirmed donations in this year.", "এই বছরে কোনো নিশ্চিত দান নেই।", "इस वर्ष कोई पुष्ट दान नहीं।"), 100, y + 50); y += 80; }
    if (pi === chunks.length - 1) {
      y += 20;
      c.fillStyle = TEAL; c.font = `600 34px ${FONT}`; c.textAlign = "right"; c.fillText(`${t("Total", "মোট", "कुल")}  ${inr(total)}`, W - 100, y + 30); c.textAlign = "left";
      c.fillStyle = MUTED; c.font = `400 24px ${FONT}`;
      c.fillText(`Rupees ${cap(inWords(total))} only`, 100, y + 30);
      y += 90;
      c.fillStyle = INK; c.font = `400 24px ${FONT}`;
      paragraph(c, taxNote(org, t), 80, y, W - 160, 34);
      footer(c, org, t, H - 190);
    } else {
      c.fillStyle = MUTED; c.font = `400 22px ${FONT}`; c.fillText(t("Continued on the next page…", "পরের পাতায় চলবে…", "अगले पेज पर जारी…"), 80, H - 70);
    }
    pages.push(cv);
  });
  return toPdf(pages);
}

export function saveBlob(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
