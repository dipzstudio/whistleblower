// Chat answers. Menu topics and the fallback come from the written knowledge base (lib/kb.ts) in the browser.
// Free-text questions are sent, with the most relevant passages, to the Worker, which asks an OpenRouter model.
import { KB, retrieve } from "./kb";
import { api } from "./api";
import { PHONE, type Lang } from "./i18n";

const DANGER = /(abus|beat|hit(ting)?|hurt|rape|traffick|kidnap|danger|emergency|suicide|kill|violence|নির্যাতন|মারধর|মারছে|ধর্ষণ|পাচার|অপহরণ|বিপদ|জরুরি|আত্মহত্যা|হিংসা)/i;

const NOTE = {
  en: `If a child is in danger right now, call Childline 1098 or the police on 112 first. You can also call us on ${PHONE}.`,
  bn: `কোনো শিশু এখনই বিপদে থাকলে আগে চাইল্ডলাইন ১০৯৮ বা পুলিশ ১১২-এ ফোন করুন। আমাদেরও ফোন করতে পারেন: ${PHONE}।`,
};

export type Answer = { text: string; link?: string };

export function topicAnswer(id: string, chatLang: Lang, siteLang: Lang): Answer {
  const c = KB.find((k) => k.id === id);
  if (!c) return { text: chatLang === "bn" ? `এ বিষয়ে তথ্য নেই। ফোন করুন: ${PHONE}।` : `No information on that. Please call us on ${PHONE}.` };
  return { text: c[chatLang], link: `/${siteLang}${c.url}` };
}

export async function freeAnswer(q: string, history: { role: string; content: string }[], chatLang: Lang, siteLang: Lang): Promise<Answer> {
  const lastUser = history.filter((m) => m.role === "user").slice(-1)[0]?.content ?? "";
  const chunks = retrieve(q + " " + lastUser, 3);
  const urgent = DANGER.test(q);
  const link = chunks[0] ? `/${siteLang}${chunks[0].url}` : undefined;
  const context = (chunks.length ? chunks : KB.filter((c) => c.id === "about" || c.id === "contact")).map((c) => `- ${c[chatLang]}`).join("\n").slice(0, 4000);

  let text = "";
  const r = await api("/api/askme", { message: q.slice(0, 500), lang: chatLang, history: history.slice(-6), context });
  if (r.ok && typeof r.data.answer === "string" && r.data.answer.trim()) text = r.data.answer.trim();
  else if (chunks.length) text = chunks[0][chatLang];
  else text = chatLang === "bn" ? `এ বিষয়ে আমার কাছে নির্ভরযোগ্য তথ্য নেই। অনুগ্রহ করে আমাদের ফোন করুন: ${PHONE}।` : `I don't have reliable information on that. Please call us on ${PHONE}.`;
  if (urgent) text = NOTE[chatLang] + "\n\n" + text;
  return { text, link };
}
