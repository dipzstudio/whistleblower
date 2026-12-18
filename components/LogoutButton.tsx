"use client";
import { setToken } from "@/lib/api";

export default function LogoutButton({ label, to }: { label: string; to: string }) {
  return (
    <button className="btn line" onClick={() => { setToken(null); window.location.href = to; }}>
      {label}
    </button>
  );
}
