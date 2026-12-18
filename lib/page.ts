import { notFound } from "next/navigation";
import { isLang, type Lang } from "./i18n";

export async function getLang(params: Promise<{ lang: string }>): Promise<{ lang: Lang; t: (en: string, bn: string) => string; L: (p: string) => string }> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return { lang, t: (en, bn) => (lang === "bn" ? bn : en), L: (p) => `/${lang}${p}` };
}
export type P = { params: Promise<{ lang: string }> };
