"use client";
import { useEffect } from "react";

// Old links (/give/?c=CODE) now live at /pay/?c=CODE.
export default function GoPay({ lang }: { lang: string }) {
  useEffect(() => { window.location.replace(`/${lang}/pay/${window.location.search}`); }, [lang]);
  return <section className="band"><div className="wrap"><p className="small">…</p></div></section>;
}
