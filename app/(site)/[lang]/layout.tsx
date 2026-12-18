import type { ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hind_Siliguri, Source_Serif_4, Noto_Serif_Bengali } from "next/font/google";
import "../../globals.css";
import { isLang, ORG, langs } from "@/lib/i18n";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AskMe from "@/components/AskMe";

const hind = Hind_Siliguri({ subsets: ["bengali", "latin"], weight: ["400", "500", "600"], variable: "--f-sans", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--f-serif", display: "swap" });
const bnSerif = Noto_Serif_Bengali({ subsets: ["bengali"], weight: ["500", "600", "700"], variable: "--f-bnserif", display: "swap" });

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
    <html lang={lang} className={`${hind.variable} ${serif.variable} ${bnSerif.variable}`}>
      <body style={{ ["--sans" as string]: "var(--f-sans), 'Segoe UI', sans-serif", ["--serif" as string]: "var(--f-serif), var(--f-bnserif), Georgia, serif" }}>
        <Header lang={lang} />
        <main id="main">{children}</main>
        <Footer lang={lang} />
        <AskMe lang={lang} />
      </body>
    </html>
  );
}
