"use client";
import { useEffect } from "react";

// "/" has no content of its own. Send the visitor to the language they chose before on this device,
// otherwise to Bangla if their browser prefers it, otherwise English.
export default function Entry() {
  useEffect(() => {
    let l: string | null = null;
    try { l = localStorage.getItem("wba_lang"); } catch {}
    if (l !== "en" && l !== "bn" && l !== "hi") l = /^bn/i.test(navigator.language || "") ? "bn" : /^hi/i.test(navigator.language || "") ? "hi" : "en";
    window.location.replace(`/${l}/`);
  }, []);
  return (
    <main className="wrap" style={{ padding: "4rem 0" }}>
      <p>Whistle Blower Association</p>
      <p><a href="/en/">English</a> · <a href="/bn/">বাংলা</a> · <a href="/hi/">हिन्दी</a></p>
    </main>
  );
}
