"use client";
import { useEffect, useRef, useState } from "react";
import { MENU } from "@/lib/menu";
import { isLang, LANG_NAME, langs, type Lang } from "@/lib/i18n";
import { topicAnswer, freeAnswer } from "@/lib/askme";
import { api, getToken } from "@/lib/api";

// The chat has its own language, chosen inside the chat. It does not follow the site's Language box.
const CHAT_KEY = "wba_chat_lang";
const HIST_KEY = "wba_chat_hist"; // this device's copy of the conversation (signed-in members also get a copy in the database)
const MAX_MSGS = 30;

type Btn = { label: string; act: string; cls?: string; ic?: string };
const ICON: Record<string, string> = { about: "💚", work: "🏠", gethelp: "🆘", adopt: "👪", donate: "🎁", fundraise: "🤝", festival: "🪔", volunteer: "🙌", account: "👤", trust: "📄", contact: "📞" };
type Msg = { role: "user" | "bot"; text: string; btns?: Btn[]; row?: boolean; link?: string };

const S: Record<Lang, { title: string; sub: string; confirm: string; menuQ: string; main: string; change: string; close: string; send: string; ph: string; thinking: string; err: string; see: string; typeFirst: string; note: string }> = {
  en: {
    title: "Ask us", sub: "Automated helper. For anything urgent, call us.",
    confirm: "You have selected English.", menuQ: "What would you like to know about? Choose an option, or type your question.",
    main: "Main menu", change: "Change language", close: "Close", send: "Send",
    ph: "Type your question", thinking: "Looking it up…", err: "Sorry, something went wrong. Please call us.",
    see: "Open this page →", typeFirst: "Choose a language first",
    note: "For your security, please do not share passwords or bank details.",
  },
  hi: {
    title: "पूछिए", sub: "स्वचालित सहायक। ज़रूरी हो तो फ़ोन करें।",
    confirm: "आपने हिन्दी चुनी है।", menuQ: "आप किस बारे में जानना चाहते हैं? एक विकल्प चुनें, या अपना प्रश्न लिखें।",
    main: "मुख्य मेन्यू", change: "भाषा बदलें", close: "बंद करें", send: "भेजें",
    ph: "अपना प्रश्न लिखें", thinking: "खोज रहे हैं…", err: "माफ़ कीजिए, कुछ गड़बड़ हो गई। कृपया फ़ोन करें।",
    see: "यह पेज खोलें →", typeFirst: "पहले भाषा चुनें",
    note: "आपकी सुरक्षा के लिए, कृपया पासवर्ड या बैंक की जानकारी साझा न करें।",
  },
  bn: {
    title: "জিজ্ঞাসা করুন", sub: "স্বয়ংক্রিয় সহকারী। জরুরি হলে ফোন করুন।",
    confirm: "আপনি বাংলা বেছে নিয়েছেন।", menuQ: "কোন বিষয়ে জানতে চান? একটি বিকল্প বেছে নিন, অথবা নিজের প্রশ্ন লিখুন।",
    main: "প্রধান মেনু", change: "ভাষা বদলান", close: "বন্ধ করুন", send: "পাঠান",
    ph: "আপনার প্রশ্ন লিখুন", thinking: "খুঁজে দেখছি…", err: "দুঃখিত, কিছু সমস্যা হয়েছে। অনুগ্রহ করে ফোন করুন।",
    see: "এই পাতাটি খুলুন →", typeFirst: "আগে ভাষা বেছে নিন",
    note: "নিরাপত্তার জন্য পাসওয়ার্ড বা ব্যাংকের তথ্য শেয়ার করবেন না।",
  },
};

const HINT: Record<"hint" | "aria" | "title" | "lbl", Record<Lang, string>> = {"hint": {"en": "Need help?", "bn": "সাহায্য লাগবে?", "hi": "मदद चाहिए?"}, "aria": {"en": "Help: open chat", "bn": "সাহায্য: চ্যাট খুলুন", "hi": "सहायता: चैट खोलें"}, "title": {"en": "Help", "bn": "সাহায্য", "hi": "सहायता"}, "lbl": {"en": "HELP", "bn": "সাহায্য", "hi": "सहायता"}};
const HELLO = "Hello, and welcome to Whistle Blower Association.\nনমস্কার, হুইসেল ব্লোয়ার অ্যাসোসিয়েশনে আপনাকে স্বাগতম।\nनमस्ते, व्हिसल ब्लोअर एसोसिएशन में आपका स्वागत है।";
const PICK = "Please select your preferred language.\nআপনার পছন্দের ভাষা বেছে নিন।\nकृपया अपनी पसंदीदा भाषा चुनें।";
const HELLO_AT: Record<Lang, number> = { en: 0, bn: 1, hi: 2 };

function Robot({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M20 9V4" />
      <circle cx="20" cy="3.5" r="1.8" fill="currentColor" stroke="none" />
      <rect x="7" y="9" width="26" height="23" rx="9" />
      <path d="M3.5 18v7M36.5 18v7" />
      <circle className="eye" cx="14.5" cy="19.5" r="2.5" fill="currentColor" stroke="none" />
      <circle className="eye" cx="25.5" cy="19.5" r="2.5" fill="currentColor" stroke="none" />
      <path d="M14.5 26.5c3.2 2.6 7.8 2.6 11 0" />
    </svg>
  );
}

function RobotBig() {
  return (
    <svg className="robot" width="58" height="58" viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <path d="M28 10V5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <circle className="ant" cx="28" cy="4.2" r="3.4" fill="#f6c667" />
      <rect x="3" y="22" width="6" height="11" rx="3" fill="#bfe0d8" />
      <rect x="47" y="22" width="6" height="11" rx="3" fill="#bfe0d8" />
      <rect x="8" y="10" width="40" height="33" rx="14" fill="#fff" />
      <rect x="13" y="16" width="30" height="21" rx="10" fill="#276a66" />
      <circle className="eye" cx="22" cy="25.500" r="3.400" fill="#fff" />
      <circle className="eye" cx="34" cy="25.500" r="3.400" fill="#fff" />
      <path d="M23 31.500c3 2.400 7 2.400 10 0" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" />
      <circle cx="17.500" cy="31" r="2.200" fill="#f6a58a" opacity=".8" />
      <circle cx="38.500" cy="31" r="2.200" fill="#f6a58a" opacity=".8" />
      <rect x="17" y="45" width="22" height="7" rx="3.500" fill="#fff" opacity=".92" />
    </svg>
  );
}

export default function AskMe({ lang: siteLang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [cl, setCl] = useState<Lang | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const started = useRef(false);
  const [hint, setHint] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const s = S[cl ?? siteLang];
  const ready = useRef(false);   // the saved conversation has been loaded
  const stamp = useRef(0);       // when the conversation last changed
  const wasIn = useRef(false);   // was a member signed in
  const skip = useRef(false);    // the next change came from loading a saved copy, not from the visitor

  const slim = (m: Msg[]) => {
    let out = m.slice(-MAX_MSGS).map((x) => ({ ...x, text: x.text.slice(0, 1200) }));
    while (out.length > 2 && JSON.stringify(out).length > 17000) out = out.slice(1);
    return out;
  };
  const sid = () => { try { let v = localStorage.getItem("wba_sid"); if (!v) { v = ((crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)) + "xxxxxxxxxxxx").replace(/[^A-Za-z0-9_-]/g, ""); localStorage.setItem("wba_sid", v); } return v; } catch { return ""; } };
  // Members: saved to their account. Visitors who are not signed in: saved as a conversation record for staff (see the notice under the chat box).
  const toServer = (m: Msg[], l: Lang | null) => {
    if (getToken()) { void api("/api/chat/history", { messages: slim(m), lang: l }); return; }
    const session = sid();
    if (session && m.some((x) => x.role === "user")) void api("/api/chat/log", { session, messages: slim(m).map((x) => ({ role: x.role, text: x.text, link: x.link })), lang: l, page: location.pathname, ref: document.referrer });
  };

  // Load this device's saved conversation, then (if signed in) the member's saved one, newest wins.
  useEffect(() => {
    try {
      const h = JSON.parse(localStorage.getItem(HIST_KEY) || "null");
      if (h && Array.isArray(h.msgs) && h.msgs.length) { skip.current = true; setMsgs(h.msgs); started.current = true; stamp.current = h.t || 0; if (isLang(h.cl)) setCl(h.cl); }
    } catch {}
    ready.current = true;
    const sync = async () => {
      const signed = !!getToken();
      if (wasIn.current && !signed) { // signed out: do not leave a member's conversation on a shared device
        try { localStorage.removeItem(HIST_KEY); localStorage.removeItem(CHAT_KEY); } catch {}
        started.current = false; stamp.current = 0; setMsgs([]); setCl(null);
      }
      wasIn.current = signed;
      if (!signed) return;
      const r = await api("/api/chat/history");
      if (!r.ok) return;
      const srv: Msg[] = Array.isArray(r.data.messages) ? r.data.messages : [];
      const t = r.data.updated_at ? Date.parse(r.data.updated_at) : 0;
      if (srv.length && t > stamp.current) {
        started.current = true; stamp.current = t; skip.current = true; setMsgs(srv);
        if (isLang(r.data.lang)) { setCl(r.data.lang); try { localStorage.setItem(CHAT_KEY, r.data.lang); } catch {} }
      }
    };
    void sync();
    window.addEventListener("wba-auth", sync);
    return () => window.removeEventListener("wba-auth", sync);
  }, []);
  useEffect(() => {
    if (!ready.current || !msgs.length) return;
    if (skip.current) { skip.current = false; return; }
    const m = slim(msgs);
    stamp.current = Date.now();
    try { localStorage.setItem(HIST_KEY, JSON.stringify({ msgs: m, cl, t: stamp.current })); } catch {}
    const id = setTimeout(() => toServer(m, cl), 1500);
    return () => clearTimeout(id);
  }, [msgs, cl]); // eslint-disable-line

  // On a phone the chat is a full-width sheet: freeze the page behind it so only the chat scrolls.
  useEffect(() => {
    if (!open || !window.matchMedia("(max-width: 600px)").matches) return;
    const y = window.scrollY, b = document.body, h = document.documentElement;
    const prev = { pos: b.style.position, top: b.style.top, w: b.style.width, ov: h.style.overflow };
    b.style.position = "fixed"; b.style.top = `-${y}px`; b.style.width = "100%"; h.style.overflow = "hidden"; h.classList.add("chat-open");
    return () => { h.classList.remove("chat-open"); b.style.position = prev.pos; b.style.top = prev.top; b.style.width = prev.w; h.style.overflow = prev.ov; window.scrollTo(0, y); };
  }, [open]);

  const langBtns: Btn[] = langs.map((l) => ({ label: LANG_NAME[l], act: "lang:" + l }));
  const menuBtns = (l: Lang): Btn[] => [...MENU.map((m) => ({ label: m[l], act: "topic:" + m.id, ic: ICON[m.id] })), { label: S[l].change, act: "lang", ic: "🌐", cls: "alt" }];

  // First time the panel opens: hello, then ask for a language (unless the visitor already picked one on this device).
  useEffect(() => {
    if (!open || started.current) return;
    started.current = true;
    let saved: string | null = null;
    try { saved = localStorage.getItem(CHAT_KEY); } catch {}
    if (saved && isLang(saved)) {
      setCl(saved);
      setMsgs([{ role: "bot", text: HELLO.split("\n")[HELLO_AT[saved]] }, { role: "bot", text: S[saved].menuQ, btns: menuBtns(saved) }]);
    } else {
      setMsgs([{ role: "bot", text: HELLO }, { role: "bot", text: PICK, btns: langBtns, row: true }]);
    }
  }, [open]); // eslint-disable-line
  // A small "Need help?" bubble, once per visit, a few seconds after the page loads.
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("wba_hint") === "1"; } catch {}
    if (seen) return;
    const a = setTimeout(() => { setHint(true); try { sessionStorage.setItem("wba_hint", "1"); } catch {} }, 3500);
    const b = setTimeout(() => setHint(false), 12000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  useEffect(() => { if (open) setHint(false); }, [open]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" }); }, [msgs, busy]);
  useEffect(() => { if (open) requestAnimationFrame(() => log.current?.scrollTo({ top: log.current.scrollHeight })); }, [open]);
  // The keyboard must open only when the visitor taps the box. On a phone, keep the sheet exactly above the keyboard so no blank strip shows.
  const sheet = useRef<HTMLElement>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!open || !vv) return;
    const fit = () => {
      const el = sheet.current; if (!el) return;
      const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      el.style.setProperty("--vt", Math.round(vv.offsetTop) + "px");
      el.style.setProperty("--vvh", Math.round(vv.height) + "px");
      el.classList.toggle("kb", kb > 80); // only when the page itself did not shrink (iPhone)
      if (kb > 80) requestAnimationFrame(() => log.current?.scrollTo({ top: log.current.scrollHeight }));
    };
    fit(); vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); window.addEventListener("orientationchange", fit);
    return () => { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit); window.removeEventListener("orientationchange", fit); };
  }, [open]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  // The message box starts as one line, grows with the text up to three lines, then scrolls.
  useEffect(() => {
    const el = input.current; if (!el) return;
    el.style.height = "auto";
    const cs = getComputedStyle(el);
    const line = parseFloat(cs.lineHeight) || 22, pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    el.style.height = Math.min(el.scrollHeight, Math.round(line * 3 + pad)) + "px";
  }, [text, open, cl]);

  const push = (...m: Msg[]) => setMsgs((x) => [...x.map((y) => ({ ...y, btns: undefined })), ...m]);

  function chooseLang(l: Lang) {
    try { localStorage.setItem(CHAT_KEY, l); } catch {}
    setCl(l);
    push({ role: "user", text: LANG_NAME[l] }, { role: "bot", text: S[l].confirm }, { role: "bot", text: S[l].menuQ, btns: menuBtns(l) });
  }

  async function reply(get: () => Promise<{ text: string; link?: string }>, l: Lang) {
    setBusy(true);
    try {
      const a = await get();
      push({ role: "bot", text: a.text, link: a.link, btns: [{ label: S[l].main, act: "menu", cls: "main", ic: "☰" }] });
    } catch {
      push({ role: "bot", text: S[l].err, btns: [{ label: S[l].main, act: "menu", cls: "main", ic: "☰" }] });
    }
    setBusy(false);
  }

  function act(a: string, label: string) {
    if (busy) return;
    if (a.startsWith("lang:")) return chooseLang(a.slice(5) as Lang);
    if (!cl) return;
    if (a === "lang") { try { localStorage.removeItem(CHAT_KEY); } catch {} setCl(null); return push({ role: "bot", text: PICK, btns: langBtns, row: true }); }
    if (a === "menu") return push({ role: "bot", text: s.menuQ, btns: menuBtns(cl) });
    if (a.startsWith("topic:")) { push({ role: "user", text: label }); return void reply(async () => topicAnswer(a.slice(6), cl, siteLang), cl); }
  }

  function send(q: string) {
    q = q.trim();
    if (!q || busy || !cl) return;
    const history = msgs.filter((m) => m.text).slice(-6).map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }));
    push({ role: "user", text: q });
    setText("");
    void reply(() => freeAnswer(q, history, cl, siteLang), cl);
  }

  if (!open)
    return (
      <div className="ask-dock">
        {hint && (
          <button className="ask-hint" onClick={() => setOpen(true)}>
            {HINT.hint[siteLang]}
          </button>
        )}
        <button className="ask-fab" onClick={() => setOpen(true)} aria-label={HINT.aria[siteLang]} title={HINT.title[siteLang]}>
          <RobotBig />
          <span className="lbl">{HINT.lbl[siteLang]}</span>
        </button>
      </div>
    );

  return (
    <section className="ask" ref={sheet} role="dialog" aria-label={s.title}>
      <header>
        <div className="who">
          <span className="face"><Robot size={24} /></span>
          <div><b>{s.title}</b><span>{s.sub}</span></div>
        </div>
        <button onClick={() => setOpen(false)}>{s.close}</button>
      </header>
      <div className="log" ref={log} aria-live="polite">
        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="me">{m.text}</div>
          ) : (
            <div key={i} style={{ display: "contents" }}>
              <div className="bot">
                {m.text}
                {m.link && <a href={m.link}>{s.see}</a>}
              </div>
              {m.btns && i === msgs.length - 1 && (
                <div className={`opts${m.row ? " row" : ""}`}>
                  {m.btns.map((b, k) => (<button key={b.act} className={b.cls} style={{ animationDelay: `${k * 40}ms` }} onClick={() => act(b.act, b.label)}>{b.ic && <i aria-hidden="true">{b.ic}</i>}{b.label}</button>))}
                </div>
              )}
            </div>
          )
        )}
        {busy && <div className="bot typing" aria-label={s.thinking}><span /><span /><span /></div>}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <textarea ref={input} rows={1} inputMode="text" enterKeyHint="send" autoComplete="off" autoCapitalize="sentences" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }} placeholder={cl ? s.ph : s.typeFirst} aria-label={cl ? s.ph : s.typeFirst} maxLength={500} disabled={!cl} />
        <button disabled={busy || !cl || !text.trim()}>{s.send}</button>
      </form>
      <p className="ask-note">{s.note}</p>
    </section>
  );
}
