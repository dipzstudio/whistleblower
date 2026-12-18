"use client";
import { useEffect } from "react";
import { getToken } from "@/lib/api";

// On sign-in / sign-up pages: someone already signed in on this device goes straight to their account.
export default function AuthGate({ to }: { to: string }) {
  useEffect(() => { if (getToken()) window.location.replace(to); }, [to]);
  return null;
}
