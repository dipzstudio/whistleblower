import type { ReactNode } from "react";
import type { Metadata } from "next";
import "../globals.css";

const SITE = "https://whistleblower.pages.dev";
const TITLE = "Whistle Blower Association";
const SHARE = "Every child deserves a safe place to grow. Shelter, health, food and schooling. Stand with us.";

// The bare "/" link is what people paste into WhatsApp, Facebook and so on, and those apps do not run JavaScript,
// so the English share card has to be in this page's own HTML.
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: "Shelter, healthcare, food and education for children, legal adoption support, and help for people in need in West Bengal.",
  applicationName: TITLE,
  alternates: { canonical: "/en/", languages: { en: "/en/", bn: "/bn/", hi: "/hi/" } },
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
  openGraph: {
    type: "website", siteName: TITLE, title: TITLE, description: SHARE, url: "/", locale: "en_IN", alternateLocale: ["bn_IN", "hi_IN"],
    images: [{ url: "/og-en.png", width: 1200, height: 630, alt: "Whistle Blower Association. Every child deserves a safe place to grow." }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SHARE, images: ["/og-en.png"] },
  other: { "theme-color": "#2f7d78" },
};

// Layout for the bare "/" address only. Every real page lives under /en or /bn.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
