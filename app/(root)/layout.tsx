import type { ReactNode } from "react";
import "../globals.css";

// Layout for the bare "/" address only. Every real page lives under /en or /bn.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
