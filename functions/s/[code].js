// Share page for one payment link: https://<site>/s/CODE
// Facebook, X and WhatsApp read the preview (title, help message, QR card) from here; people are sent on to the payment page.
const API = "https://whistleblower.dipzstudio.workers.dev";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const ORG = { en: "Whistle Blower Association", bn: "হুইসেল ব্লোয়ার অ্যাসোসিয়েশন", hi: "व्हिसल ब्लोअर एसोसिएशन" };
const help = (lang, b, title) => ({
  en: `Please help ${b}. “${title}”. Every rupee counts. Scan the QR code or tap the link to donate safely through ${ORG.en}.`,
  bn: `${b}-কে সাহায্য করুন। “${title}”। প্রতিটি টাকা কাজে লাগে। QR কোড স্ক্যান করুন বা লিংকে ট্যাপ করে ${ORG.bn}-এর মাধ্যমে নিরাপদে দান করুন।`,
  hi: `${b} की मदद कीजिए। “${title}”। हर रुपया काम आता है। QR कोड स्कैन करें या लिंक खोलकर ${ORG.hi} के ज़रिए सुरक्षित दान करें।`,
}[lang]);

export async function onRequest({ params, request }) {
  const url = new URL(request.url);
  const code = String(params.code || "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20);
  let d = null;
  try { const r = await fetch(`${API}/api/pay?c=${code}`); const j = await r.json(); if (j.ok) d = j; } catch {}
  const c = d && d.kind === "fundraiser" ? d.campaign : null;
  const lang = c && ["en", "bn", "hi"].includes(c.lang) ? c.lang : "en";
  const title = c ? c.title : ORG[lang];
  const desc = c ? help(lang, c.beneficiary, c.title) : ({ en: "Pay securely through Whistle Blower Association.", bn: "হুইসেল ব্লোয়ার অ্যাসোসিয়েশনের মাধ্যমে নিরাপদে পেমেন্ট করুন।", hi: "व्हिसल ब्लोअर एसोसिएशन के ज़रिए सुरक्षित भुगतान करें।" }[lang]);
  const image = (c && c.card_url) || `${url.origin}/og-${lang}.png`;
  const target = `${url.origin}/${lang}/pay/?c=${code}`;
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="noindex">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(ORG[lang])}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url.origin + "/s/" + code + (/^[a-z0-9]{1,12}$/i.test(url.searchParams.get("v") || "") ? "?v=" + url.searchParams.get("v") : ""))}"><meta property="og:image" content="${esc(image)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${esc(image)}">
<meta http-equiv="refresh" content="0;url=${esc(target)}"><script>location.replace(${JSON.stringify(target)})</script></head>
<body style="font-family:system-ui,sans-serif;padding:2rem"><p><a href="${esc(target)}">${esc(title)}</a></p></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=120" } });
}
