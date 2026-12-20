"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { getToken } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import { t3 } from "@/lib/t3";

// Where to go after signing in: this same page, so nobody loses their place.
export const here = () => window.location.pathname + window.location.search;
export const loginHref = (lang: Lang, kind: "login" | "signup" = "login") => `/${lang}/${kind}/?next=${encodeURIComponent(here())}`;

// Shows its children only to signed-in people. Everyone else sees a friendly panel with sign in / create account.
export default function AuthGuard({ lang, why, children }: { lang: Lang; why: string; children: ReactNode }) {
  const t = t3(lang);
  const [s, setS] = useState<"wait" | "in" | "out">("wait");
  useEffect(() => {
    const sync = () => setS(getToken() ? "in" : "out");
    sync(); window.addEventListener("wba-auth", sync);
    return () => window.removeEventListener("wba-auth", sync);
  }, []);
  if (s === "in") return <>{children}</>;
  if (s === "wait") return <p className="small" style={{ padding: "2rem 0" }}>{t("Loading…", "লোড হচ্ছে…", "लोड हो रहा है…")}</p>;
  return (
    <div className="gate">
      <h3>{t("Please sign in to continue", "এগিয়ে যেতে লগ ইন করুন", "आगे बढ़ने के लिए साइन इन करें")}</h3>
      <p>{why}</p>
      <div className="gate-b">
        <Link className="btn" href={loginHref(lang)}>{t("Sign in", "লগ ইন", "साइन इन")}</Link>
        <Link className="btn line" href={loginHref(lang, "signup")}>{t("Create a free account", "বিনামূল্যে অ্যাকাউন্ট খুলুন", "मुफ़्त खाता बनाएँ")}</Link>
      </div>
      <p className="small">{t("It takes less than a minute. You only need a name, an email and a password.", "এক মিনিটও লাগে না। শুধু নাম, ইমেল আর পাসওয়ার্ড লাগবে।", "एक मिनट भी नहीं लगता। बस नाम, ईमेल और पासवर्ड चाहिए।")}</p>
    </div>
  );
}
