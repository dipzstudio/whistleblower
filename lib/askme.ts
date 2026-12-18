// Chat answers. Menu topics and the fallback come from the written knowledge base (lib/kb.ts) in the browser.
// Free-text questions are sent, with the most relevant passages, to the Worker, which asks an OpenRouter model.
import { KB, retrieve } from "./kb";
import { api } from "./api";
import { PHONE, EMAIL, type Lang } from "./i18n";

const DANGER = /(abus|beat|hit(ting)?|hurt|rape|traffick|kidnap|danger|emergency|suicide|kill|violence|নির্যাতন|মারধর|মারছে|ধর্ষণ|পাচার|অপহরণ|বিপদ|জরুরি|আত্মহত্যা|হিংসা)/i;

const NOTE: Record<Lang, string> = {
  en: `If a child is in danger right now, call Childline 1098 or the police on 112 first. You can also call us on ${PHONE}.`,
  bn: `কোনো শিশু এখনই বিপদে থাকলে আগে চাইল্ডলাইন ১০৯৮ বা পুলিশ ১১২-এ ফোন করুন। আমাদেরও ফোন করতে পারেন: ${PHONE}।`,
  hi: `अगर कोई बच्चा अभी खतरे में है, तो पहले चाइल्डलाइन 1098 या पुलिस 112 पर फ़ोन करें। आप हमें भी फ़ोन कर सकते हैं: ${PHONE}।`,
};

export type Answer = { text: string; link?: string };

// Shown when a question is not about the association. The association can replace it from the admin portal
// (site_settings key "chat_fallback" = {"en": "...", "bn": "...", "hi": "..."}); until then this built-in text is used.
const FALLBACK: Record<Lang, string> = {
  en: `Sorry, we do not have an answer to that at the moment. You are welcome to contact us and we will gladly help:\nPhone: ${PHONE}\nEmail: ${EMAIL}`,
  bn: `দুঃখিত, এই মুহূর্তে এ বিষয়ে আমাদের কাছে উত্তর নেই। অনুগ্রহ করে আমাদের সঙ্গে যোগাযোগ করুন, আমরা খুশি হয়ে সাহায্য করব:\nফোন: ${PHONE}\nইমেল: ${EMAIL}`,
  hi: `माफ़ कीजिए, इस समय हमारे पास इसका उत्तर नहीं है। आप हमसे संपर्क कर सकते हैं, हमें खुशी से मदद करेंगे:\nफ़ोन: ${PHONE}\nईमेल: ${EMAIL}`,
};
let custom: Partial<Record<Lang, string>> | null | undefined;
async function fallbackText(l: Lang): Promise<string> {
  if (custom === undefined) {
    const r = await api("/api/settings");
    const v = r.ok ? r.data.chat_fallback : null;
    custom = v && typeof v === "object" ? v : null;
  }
  const t = custom?.[l];
  return typeof t === "string" && t.trim() ? t.trim() : FALLBACK[l];
}

export function topicAnswer(id: string, chatLang: Lang, siteLang: Lang): Answer {
  const c = KB.find((k) => k.id === id);
  if (!c) return { text: chatLang === "bn" ? `এ বিষয়ে তথ্য নেই। ফোন করুন: ${PHONE}।` : chatLang === "hi" ? `इस बारे में जानकारी नहीं है। कृपया फ़ोन करें: ${PHONE}।` : `No information on that. Please call us on ${PHONE}.` };
  return { text: c[chatLang], link: `/${siteLang}${c.url}` };
}

export async function freeAnswer(q: string, history: { role: string; content: string }[], chatLang: Lang, siteLang: Lang): Promise<Answer> {
  const lastUser = history.filter((m) => m.role === "user").slice(-1)[0]?.content ?? "";
  // Relevance is judged on the question itself (a keyword of ours must appear), not on earlier menu choices.
  const intro = /who\s+(are|is)\s+(you|this|whistle)|about\s+(you|yourself)|তোমরা কারা|আপনারা কারা|आप कौन हैं|आप लोग कौन|आपके बारे में/i.test(q);
  const onTopic = intro || retrieve(q, 1, 2).length > 0;
  const chunks = onTopic ? (retrieve(q + " " + lastUser, 3).length ? retrieve(q + " " + lastUser, 3) : KB.filter((c) => c.id === "about")) : [];
  const urgent = DANGER.test(q);
  // Nothing in our written material relates to the question: it is not about the association. Do not guess.
  if (!chunks.length) {
    const t = await fallbackText(chatLang);
    return { text: urgent ? NOTE[chatLang] + "\n\n" + t : t, link: `/${siteLang}/contact/` };
  }
  const link = chunks[0] ? `/${siteLang}${chunks[0].url}` : undefined;
  const context = (chunks.length ? chunks : KB.filter((c) => c.id === "about" || c.id === "contact")).map((c) => `- ${c[chatLang]}`).join("\n").slice(0, 4000);

  let text = "";
  const r = await api("/api/askme", { message: q.slice(0, 500), lang: chatLang, history: history.slice(-6), context });
  if (r.ok && typeof r.data.answer === "string" && r.data.answer.trim()) text = r.data.answer.trim();
  else text = chunks[0][chatLang];
  if (urgent) text = NOTE[chatLang] + "\n\n" + text;
  return { text, link };
}
