import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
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
import "@fontsource/hind/latin-400.css";
import "@fontsource/hind/devanagari-400.css";
import "@fontsource/hind/devanagari-500.css";
import "@fontsource/hind/devanagari-600.css";
import "@fontsource/noto-serif-devanagari/devanagari-500.css";
import "@fontsource/noto-serif-devanagari/devanagari-600.css";
import "@fontsource/noto-serif-devanagari/devanagari-700.css";
import "../../globals.css";
import { isLang, ORG, langs } from "@/lib/i18n";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AskMe from "@/components/AskMe";
import { SiteBanner } from "@/components/Live";


// On Android the on-screen keyboard shrinks the page itself, so the full-screen chat always ends exactly above the keyboard.
export const viewport: Viewport = { width: "device-width", initialScale: 1, interactiveWidget: "resizes-content" };

export const dynamicParams = false;
export const generateStaticParams = () => langs.map((lang) => ({ lang }));

const SITE = "https://whistleblower.pages.dev";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  // Short, friendly text that shows up when the link is shared on WhatsApp, Facebook, X, Instagram, Telegram and so on.
  const share = { en: "Every child deserves a safe place to grow. Shelter, health, food and schooling. Stand with us.", bn: "প্রতিটি শিশুর নিরাপদ বেড়ে ওঠার জায়গা চাই। আশ্রয়, স্বাস্থ্য, খাবার ও শিক্ষা। পাশে থাকুন।", hi: "हर बच्चे को चाहिए बढ़ने के लिए एक सुरक्षित जगह। आश्रय, स्वास्थ्य, भोजन और शिक्षा। हमारे साथ खड़े हों।" }[lang];
  const desc = { en: "Shelter, healthcare, food and education for children, legal adoption support, and help for people in need in West Bengal.", bn: "শিশুদের আশ্রয়, স্বাস্থ্য, শিক্ষা, আইনি দত্তক ও অভাবী মানুষের পাশে দাঁড়ানোর সংস্থা।", hi: "पश्चिम बंगाल में बच्चों के लिए आश्रय, स्वास्थ्य सेवा, भोजन और शिक्षा, कानूनी गोद लेने में सहायता, और ज़रूरतमंदों की मदद।" }[lang];
  const alt = { en: "Children and caregivers outside the shelter", bn: "হাসিমুখ শিশুরা ও যত্নকর্মীরা, আশ্রয়ের সামনে", hi: "आश्रय के बाहर बच्चे और देखभालकर्ता" }[lang];
  const loc = { en: "en_IN", bn: "bn_IN", hi: "hi_IN" }[lang];
  const img = `/og-${lang}.png`;
  return {
    metadataBase: new URL(SITE),
    title: { default: ORG[lang], template: `%s · ${ORG[lang]}` },
    description: desc,
    applicationName: ORG[lang],
    alternates: { canonical: `/${lang}/`, languages: { en: "/en/", bn: "/bn/", hi: "/hi/" } },
    icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
    openGraph: {
      type: "website",
      siteName: ORG[lang],
      title: ORG[lang],
      description: share,
      url: `/${lang}/`,
      locale: loc,
      alternateLocale: (["en_IN", "bn_IN", "hi_IN"] as const).filter((x) => x !== loc),
      images: [{ url: img, width: 1200, height: 630, alt }],
    },
    twitter: { card: "summary_large_image", title: ORG[lang], description: share, images: [img] },
    other: { "theme-color": "#2f7d78" },
  };
}

export default async function LangLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang}>
      <body>
        <SiteBanner lang={lang} />
        <Header lang={lang} />
        <main id="main">{children}</main>
        <Footer lang={lang} />
        <AskMe lang={lang} />
      </body>
    </html>
  );
}
