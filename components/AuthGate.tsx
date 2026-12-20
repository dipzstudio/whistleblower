"use client";
import { useEffect } from "react";
import { getToken } from "@/lib/api";

// On sign-in / sign-up pages: someone already signed in goes back to where they came from (?next=) or to their account.
export default function AuthGate({ to }: { to: string }) {
  useEffect(() => {
    if (!getToken()) return;
    const next = new URLSearchParams(window.location.search).get("next");
    window.location.replace(next && /^\/(en|bn|hi)\/[\w\-./?=&%]*$/.test(next) && !next.includes("//") ? next : to);
  }, [to]);
  return null;
}
