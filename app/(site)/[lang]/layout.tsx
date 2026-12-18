import type { ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@fontsource/hind-siliguri/latin-400.css";
import "@fontsource/hind-siliguri/latin-500.css";
import "@fontsource/hind-siliguri/latin-600.css";
import "@fontsource/hind-siliguri/bengali-400.css";
import "@fontsource/hind-siliguri/bengali-500.css";
import "@fontsource/hind-siliguri/bengali-600.css";
import "@fontsource/source-serif-4/latin-400.css";
import "@fontsource/source-serif-4/latin-600.css";
import "@fontsource/source-serif-4/latin-700.css";
import "@fontsource/noto-serif-bengali/bengali-500.css";
import "@fontsource/noto-serif-bengali/bengali-600.css";
import "@fontsource/noto-serif-bengali/bengali-700.css";
import "../../globals.css";
import { isLang, ORG, langs } from "@/lib/i18n";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AskMe from "@/components/AskMe";


export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: { default: ORG[lang], template: `%s · ${ORG[lang]}` },
    description:
      lang === "bn"
        ? "শিশুদের আশ্রয়, স্বাস্থ্য, শিক্ষা, আইনি দত্তক ও অভাবী মানুষের পাশে দাঁড়ানোর সংস্থা।"
        : "Shelter, healthcare, food and education for children, legal adoption support, and help for people in need in West Bengal.",
    alternates: { languages: { en: "/en/", bn: "/bn/" } },
  };
}

export default async function LangLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang}>
      <body>
        <Header lang={lang} />
        <main id="main">{children}</main>
        <Footer lang={lang} />
        <AskMe lang={lang} />
      </body>
    </html>
  );
}
