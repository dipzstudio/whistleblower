"use client";
import { useEffect, useId, useRef, useState } from "react";

export type Opt = { v: string; l: string };

// An in-page dropdown that replaces the browser's native <select>, so it looks the same on every device.
// Keyboard: Up/Down/Home/End to move, Enter or Space to choose, Esc to close, letters to jump.
export default function Select({ id, name, options, placeholder, defaultValue = "", onChange, invalid, multiple, countLabel, removeLabel }: {
  id?: string; name: string; options: Opt[]; placeholder: string; defaultValue?: string; onChange?: (v: string) => void; invalid?: boolean;
  multiple?: boolean; countLabel?: (n: number) => string; removeLabel?: string;
}) {
  const uid = useId();
  const lid = `${uid}-list`;
  const [val, setVal] = useState(defaultValue);
  const [vals, setVals] = useState<string[]>([]);   // used when `multiple`
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);          // open upwards when there is no room below
  const [maxH, setMaxH] = useState(256);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const sel = options.find((o) => o.v === val);
  const has = (v: string) => (multiple ? vals.includes(v) : v === val);
  const toggle = (v: string) => setVals((a) => { const n = a.includes(v) ? a.filter((x) => x !== v) : [...a, v]; onChange?.(n.join(",")); return n; });

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", down);
    return () => document.removeEventListener("mousedown", down);
  }, [open]);
  useEffect(() => { list.current?.children[active]?.scrollIntoView({ block: "nearest" }); }, [active, open]);

  const openList = () => {
    // Decide the direction from the space around the field, so a field near the bottom edge opens upwards.
    const r = box.current?.getBoundingClientRect();
    if (r) {
      const need = Math.min(256, options.length * 44 + 14);
      const below = window.innerHeight - r.bottom - 12, above = r.top - 12;
      const goUp = below < need && above > below;
      setUp(goUp);
      setMaxH(Math.max(120, Math.min(256, goUp ? above : below)));
    }
    setActive(Math.max(0, options.findIndex((o) => has(o.v))));
    setOpen(true);
  };
  const pick = (i: number) => { const v = options[i].v; if (multiple) { toggle(v); return; } setVal(v); onChange?.(v); setOpen(false); };

  function key(e: React.KeyboardEvent) {
    const k = e.key;
    if (k === "ArrowDown" || k === "ArrowUp") {
      e.preventDefault();
      if (!open) return openList();
      setActive((a) => (k === "ArrowDown" ? Math.min(options.length - 1, a + 1) : Math.max(0, a - 1)));
    } else if (k === "Home" && open) { e.preventDefault(); setActive(0); }
    else if (k === "End" && open) { e.preventDefault(); setActive(options.length - 1); }
    else if (k === "Enter" || k === " ") { e.preventDefault(); open ? pick(active) : openList(); }
    else if (k === "Escape" && open) { e.preventDefault(); e.stopPropagation(); setOpen(false); }
    else if (k === "Tab") setOpen(false);
    else if (k.length === 1 && !e.ctrlKey && !e.metaKey) {
      const i = options.findIndex((o) => o.l.toLowerCase().startsWith(k.toLowerCase()));
      if (i >= 0) { if (!open) openList(); setActive(i); }
    }
  }

  return (
    <div className="sel" ref={box}>
      <input type="hidden" name={name} value={multiple ? vals.join(", ") : val} />
      <button type="button" id={id} className={`sel-btn${invalid ? " bad" : ""}`} role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={lid}
        aria-activedescendant={open ? `${uid}-o${active}` : undefined} onClick={() => (open ? setOpen(false) : openList())} onKeyDown={key}>
        <span className={(multiple ? vals.length : sel) ? "" : "sel-ph"}>{multiple ? (vals.length ? (countLabel ? countLabel(vals.length) : `${vals.length}`) : placeholder) : sel ? sel.l : placeholder}</span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 5l4.5 4.5L11.5 5" /></svg>
      </button>
      {open && (
        <ul className={`sel-list${up ? " up" : ""}`} style={{ maxHeight: maxH }} role="listbox" aria-multiselectable={multiple || undefined} id={lid} ref={list}>
          {options.map((o, i) => (
            <li key={o.v} id={`${uid}-o${i}`} role="option" aria-selected={has(o.v)} className={i === active ? "on" : ""}
              onMouseEnter={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(i)}>
              <span>{o.l}</span>
              {has(o.v) && <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 7.5l3 3 6-6.5" /></svg>}
            </li>
          ))}
        </ul>
      )}
      {multiple && vals.length > 0 && (
        <ul className="chips">
          {vals.map((v) => (
            <li key={v}>{options.find((o) => o.v === v)?.l}
              <button type="button" onClick={() => toggle(v)} aria-label={`${removeLabel ?? "Remove"}: ${options.find((o) => o.v === v)?.l}`}>
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
