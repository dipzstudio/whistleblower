"use client";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";

// A link between sign in and sign up that carries the "?next=" page along.
export default function AuthLink({ href, children }: { href: string; children: ReactNode }) {
  const [q, setQ] = useState("");
  useEffect(() => { setQ(window.location.search); }, []);
  return <Link href={href + q}>{children}</Link>;
}
