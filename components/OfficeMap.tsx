"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

type Office = { label?: string; address?: string; lat: number; lng: number; zoom?: number };
// Shown until the office details load from the server (they are edited from the admin portal).
const FALLBACK: Office = { label: "Our office", address: "", lat: 22.5726, lng: 88.3639, zoom: 15 };

export default function OfficeMap({ lang }: { lang: "en" | "bn" }) {
  const [o, setO] = useState<Office>(FALLBACK);
  useEffect(() => {
    let live = true;
    api("/api/settings", undefined, "GET").then((r) => { if (live && r.ok && r.data.office && Number.isFinite(r.data.office.lat)) setO(r.data.office); }).catch(() => {});
    return () => { live = false; };
  }, []);
  const q = `${o.lat},${o.lng}`;
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);
  return (
    <div className="omap">
      <iframe title={t("Map of our office", "আমাদের অফিসের মানচিত্র")} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
        src={`https://www.google.com/maps?q=${encodeURIComponent(q)}&z=${o.zoom ?? 15}&hl=${lang}&output=embed`} />
      <p className="small">
        {o.address ? <>{o.address}<br /></> : null}
        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`} target="_blank" rel="noopener noreferrer">{t("Open in Google Maps →", "গুগল ম্যাপে খুলুন →")}</a>
      </p>
    </div>
  );
}
