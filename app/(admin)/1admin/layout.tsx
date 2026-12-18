import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import "@fontsource/hind-siliguri/latin-400.css";
import "@fontsource/hind-siliguri/latin-500.css";
import "@fontsource/hind-siliguri/latin-600.css";
import "@fontsource/source-serif-4/latin-600.css";
import "@fontsource/source-serif-4/latin-700.css";
import "../../admin.css";

// The portal has no link from the public site. It is reached by typing the address, and it asks search engines to stay away.
export const metadata: Metadata = {
  title: "Admin · Whistle Blower Association",
  robots: { index: false, follow: false, nocache: true },
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { themeColor: "#173a3a" };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="adm">{children}</body>
    </html>
  );
}
