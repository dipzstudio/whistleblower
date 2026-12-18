"use client";
// Documents the helper chat can read. Each document is cut into pieces and every piece is embedded (turned into numbers),
// so the chat can find the pieces closest in meaning to a visitor's question.
import { useEffect, useMemo, useRef, useState } from "react";
import { call } from "../api";
import { useApi, useUi, Card, Badge, Toggle, Field, Ic, Skeleton, Empty, dd } from "../ui";

type Doc = { id: number; title: string; chars: number; chunks: number; model: string | null; enabled: boolean; created_at: string; created_by: string | null };
type Key = { slot: number; label: string; source: string };

const TEXT_TYPES = /\.(txt|md|markdown|csv|tsv|json|html?|xml|log)$/i;
const plain = (name: string, raw: string) => (/\.html?$/i.test(name) ? raw.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/[ \t]+/g, " ") : raw);

export default function AiDocs({ keys, embedding, onSaved }: { keys: Key[]; embedding: { slot: number; model: string }; onSaved: () => void }) {
  const kb = useApi<{ docs: Doc[]; model: string; chunks: number }>("/api/super/kb");
  const em = useApi<{ models: { id: string; name: string; ctx: number; free: boolean }[] }>("/api/super/ai/embed-models");
  const { toast, ask } = useUi();
  const [slot, setSlot] = useState(embedding.slot);
  const [model, setModel] = useState(embedding.model);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState("");
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => { setSlot(embedding.slot); setModel(embedding.model); }, [embedding.slot, embedding.model]);

  const docs = kb.data?.docs || [];
  const current = kb.data?.model || embedding.model;
  const stale = docs.filter((d) => d.model !== current);
  const embDirty = slot !== embedding.slot || model !== embedding.model;
  const groups = useMemo(() => {
    const m = em.data?.models || [];
    return [["Free", m.filter((x) => x.free)], ["Paid (billed to your OpenRouter account)", m.filter((x) => !x.free)]] as const;
  }, [em.data]);
  const known = new Set((em.data?.models || []).map((m) => m.id));

  function pick(f: File | undefined) {
    if (!f) return;
    if (!TEXT_TYPES.test(f.name)) { toast("Use a text file (.txt, .md, .csv, .json, .html). For PDF or Word, copy the text and paste it here.", "err"); return; }
    if (f.size > 400_000) { toast("That file is too large (limit about 400 KB of text).", "err"); return; }
    const r = new FileReader();
    r.onload = () => { setText(plain(f.name, String(r.result || ""))); if (!title.trim()) setTitle(f.name.replace(/\.[^.]+$/, "")); };
    r.readAsText(f);
  }
  async function saveModel() {
    setBusy("model");
    const r = await call("/api/super/ai/embedding", { slot, model });
    setBusy("");
    if (r.ok) { toast(docs.length ? "Embedding model saved. Re-embed your documents so they match." : "Embedding model saved"); onSaved(); kb.reload(); } else toast("Could not save the embedding model", "err");
  }
  async function add() {
    setBusy("add");
    const r = await call("/api/super/kb/add", { title: title.trim(), text });
    setBusy("");
    if (r.ok) { toast(`Embedded ${r.data.chunks} pieces`); setTitle(""); setText(""); if (file.current) file.current.value = ""; kb.reload(); }
    else toast(r.data?.error === "embed" ? `The embedding service said: ${r.data.detail || "failed"}` : r.data?.error === "short" ? "Add a title and at least a few sentences of text." : "Could not embed the document.", "err");
  }
  async function reembed(list: Doc[]) {
    for (let i = 0; i < list.length; i++) {
      setBusy(`re:${i + 1}/${list.length}`);
      const r = await call("/api/super/kb/reembed", { id: list[i].id });
      if (!r.ok) { toast(`"${list[i].title}": ${r.data?.detail || "failed"}`, "err"); break; }
      if (i === list.length - 1) toast(list.length > 1 ? `Embedded ${list.length} documents` : "Document embedded again");
    }
    setBusy(""); kb.reload();
  }
  async function del(d: Doc) {
    if (!(await ask({ title: `Delete "${d.title}"?`, body: <p>The document and its {d.chunks} embedded pieces are removed. The chat will no longer use it.</p>, yes: "Delete document", danger: true }))) return;
    const r = await call("/api/super/kb/delete", { id: d.id });
    if (r.ok) { toast("Document deleted"); kb.reload(); } else toast("Could not delete", "err");
  }
  async function toggle(d: Doc, v: boolean) {
    const r = await call("/api/super/kb/toggle", { id: d.id, enabled: v });
    if (r.ok) kb.reload(); else toast("Could not change this", "err");
  }

  return (
    <Card title="Knowledge documents" sub="Add the association's own documents (rules, adoption steps, fees, schedules). They are embedded, and the helper chat reads the closest pieces when it answers."
      action={<span className="ai-kbcount">{kb.data ? <><b>{kb.data.chunks}</b> pieces in {docs.length} {docs.length === 1 ? "document" : "documents"}</> : null}</span>}>
      <h5 className="mini-h ai-h">Embedding model <span>(turns text into numbers so meaning can be compared)</span></h5>
      <div className="ai-emb">
        <select aria-label="Embedding key" value={slot} onChange={(e) => setSlot(Number(e.target.value))}>
          {keys.map((k) => <option key={k.slot} value={k.slot}>{k.label}{k.source === "none" ? " (no key)" : ""}</option>)}
        </select>
        {em.data ? (
          <select aria-label="Embedding model" value={model} onChange={(e) => setModel(e.target.value)}>
            {!known.has(model) && <option value={model}>{model}</option>}
            {groups.map(([g, list]) => list.length ? <optgroup key={g} label={g}>{list.map((m) => <option key={m.id} value={m.id}>{m.id}{m.ctx ? ` · ${Math.round(m.ctx / 1000)}k` : ""}</option>)}</optgroup> : null)}
          </select>
        ) : <input aria-label="Embedding model" value={model} onChange={(e) => setModel(e.target.value)} />}
        <button className="btn primary" onClick={saveModel} disabled={!embDirty || busy === "model"}>Save</button>
      </div>

      <h5 className="mini-h ai-h">Add a document</h5>
      <div className="ai-add">
        <Field label="Title"><input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Example: Adoption steps" /></Field>
        <Field label="Text" hint="Paste the text, or choose a text file (.txt .md .csv .json .html). For PDF or Word files, copy the text and paste it. Up to about 100,000 characters.">
          <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste the document text here…" />
        </Field>
        <div className="ai-add-a">
          <input ref={file} type="file" accept=".txt,.md,.markdown,.csv,.tsv,.json,.html,.htm,.xml,.log,text/*" onChange={(e) => pick(e.target.files?.[0])} aria-label="Choose a text file" />
          <span className="muted small">{text ? `${text.length.toLocaleString("en-IN")} characters` : ""}</span>
          <button className="btn primary" onClick={add} disabled={busy === "add" || !title.trim() || text.trim().length < 30}><Ic n="spark" s={16} />{busy === "add" ? "Embedding…" : "Embed document"}</button>
        </div>
      </div>

      <div className="ai-docs-h">
        <h5 className="mini-h ai-h">Embedded documents</h5>
        <button className="btn ghost sm" onClick={() => reembed(docs)} disabled={!docs.length || !!busy}><Ic n="refresh" s={15} />{busy.startsWith("re:") ? `Embedding ${busy.slice(3)}…` : "Embed all again"}</button>
      </div>
      {stale.length > 0 && <p className="ai-note">{stale.length} {stale.length === 1 ? "document was" : "documents were"} embedded with a different model than the one saved above, so the chat skips {stale.length === 1 ? "it" : "them"} until you press "Embed all again".</p>}
      {kb.loading && !kb.data ? <Skeleton rows={3} /> : !docs.length ? <Empty icon="book" title="No documents yet" text="Add one above. Once it is embedded, the helper chat can answer from it." />
        : (
          <ul className="ai-docs">
            {docs.map((d) => (
              <li key={d.id} className={d.enabled ? "" : "off"}>
                <div className="ai-doc-t"><b>{d.title}</b><span>{d.chunks} pieces · {(d.chars / 1000).toFixed(1)}k characters · added {dd(d.created_at)}{d.created_by ? ` by ${d.created_by}` : ""}</span></div>
                <div className="ai-doc-m">{d.model === current ? <Badge tone="green">Embedded</Badge> : <Badge tone="amber">Needs re-embed</Badge>}<code>{d.model}</code></div>
                <div className="ai-doc-a">
                  <Toggle on={d.enabled} onChange={(v) => toggle(d, v)} label={`Use ${d.title} in chat answers`} />
                  <button className="btn ghost sm" onClick={() => reembed([d])} disabled={!!busy} title="Embed this document again"><Ic n="refresh" s={15} /></button>
                  <button className="btn ghost sm danger-t" onClick={() => del(d)} aria-label={`Delete ${d.title}`}><Ic n="trash" s={15} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
    </Card>
  );
}
