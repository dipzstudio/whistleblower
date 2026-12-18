"use client";
import { tr, type Lang } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Office = { label?: string; address?: string; lat: number; lng: number; zoom?: number };
// Shown until the office details load from the server (they are edited from the admin portal).
const FALLBACK: Office = { label: "Our office", address: "", lat: 22.5726, lng: 88.3639, zoom: 15 };

export default function OfficeMap({ lang }: { lang: Lang }) {
  const [o, setO] = useState<Office>(FALLBACK);
  useEffect(() => {
    let live = true;
    api("/api/settings", undefined, "GET").then((r) => { if (live && r.ok && r.data.office && Number.isFinite(r.data.office.lat)) setO(r.data.office); }).catch(() => {});
    return () => { live = false; };
  }, []);
  const q = `${o.lat},${o.lng}`;
  const t = (en: string, bn: string) => tr(lang, en, bn);
  return (
    <div className="omap">
      <iframe title={t("Map of our office", "আমাদের অফিসের মানচিত্র")} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
        src={`https://www.google.com/maps?q=${encodeURIComponent(q)}&z=${o.zoom ?? 15}&hl=${lang}&output=embed`} />
      <a className="omap-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`} target="_blank" rel="noopener noreferrer">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z" /><circle cx="12" cy="10" r="2.500" /></svg>
        <span>{o.address || t("Open in Google Maps", "গুগল ম্যাপে খুলুন")}</span>
      </a>
    </div>
  );
}
