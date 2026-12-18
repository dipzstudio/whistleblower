"use client";
import { useCallback, useRef, useState } from "react";
import { call } from "../api";
import { useApi, useUi, PageHead, Card, Ic, Empty, Skeleton, ErrorBox, Modal, ago } from "../ui";

// Shrinks a photo in the browser before upload (long side 1600px, WebP), so phone photos stay small and the site stays quick.
async function shrink(file: File): Promise<{ type: string; data: string; name: string }> {
  if (file.type === "image/svg+xml" || file.type === "image/gif") return { type: file.type, name: file.name, data: await b64(file) };
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  const blob: Blob = await new Promise((res) => c.toBlob((b) => res(b!), "image/webp", 0.82));
  return { type: "image/webp", name: file.name, data: await b64(blob) };
}
const b64 = (b: Blob) => new Promise<string>((res) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1] || ""); r.readAsDataURL(b); });
const kb = (n: number) => (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");

export function useMedia() { return useApi<{ rows: any[] }>("/api/admin/media"); }

export function Uploader({ onDone }: { onDone: (r: { name: string; url: string }) => void }) {
  const { toast } = useUi();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0), [over, setOver] = useState(false);
  const send = useCallback(async (files: FileList | File[]) => {
    for (const f of Array.from(files)) {
      if (!/^image\//.test(f.type)) { toast(`${f.name} is not a picture.`, "err"); continue; }
      setBusy((n) => n + 1);
      try {
        const p = await shrink(f);
        const r = await call("/api/admin/media/upload", p);
        if (r.ok) { onDone(r.data); toast(`${f.name} uploaded`); } else toast(r.data?.error === "size" ? `${f.name} is too large even after shrinking.` : `Could not upload ${f.name}.`, "err");
      } catch { toast(`Could not read ${f.name}.`, "err"); }
      setBusy((n) => n - 1);
    }
  }, [onDone, toast]);
  return (
    <div className={`drop${over ? " over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); send(e.dataTransfer.files); }}>
      <Ic n="upload" s={26} />
      <p><b>Drop pictures here</b> or</p>
      <button className="btn primary" onClick={() => input.current?.click()} disabled={busy > 0}>{busy ? `Uploading ${busy}…` : "Choose pictures"}</button>
      <small>JPG, PNG, WebP, GIF or SVG. Large photos are shrunk automatically.</small>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) send(e.target.files); e.target.value = ""; }} />
    </div>
  );
}

export function MediaPicker({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const m = useMedia();
  return (
    <Modal title="Choose a picture" onClose={onClose} wide>
      <Uploader onDone={() => m.reload()} />
      {m.loading ? <Skeleton rows={3} /> : !m.data?.rows.length ? <Empty icon="image" title="No pictures yet" text="Upload one above." /> : (
        <div className="media-grid compact">{m.data.rows.map((f) => <button key={f.name} className="mtile" onClick={() => { onPick(f.url); onClose(); }}><img src={f.url} alt="" loading="lazy" /><span>{f.name}</span></button>)}</div>
      )}
    </Modal>
  );
}

export default function Media() {
  const { toast, ask } = useUi();
  const { data, loading, error, reload, setData } = useMedia();
  const [view, setView] = useState<any | null>(null);
  const rows = data?.rows || [];
  async function remove(f: any) {
    if (!(await ask({ title: "Delete this picture?", body: "Pages that use it will show a broken image until you choose another.", yes: "Delete", danger: true }))) return;
    const r = await call("/api/admin/media/delete", { name: f.name });
    if (!r.ok) return toast("Could not delete.", "err");
    setData((d) => (d ? { rows: d.rows.filter((x) => x.name !== f.name) } : d)); setView(null); toast("Picture deleted");
  }
  const copy = async (u: string) => { try { await navigator.clipboard.writeText(u); toast("Link copied"); } catch { toast("Copy failed. Select the link and copy it.", "err"); } };
  return (
    <>
      <PageHead icon="image" title="Pictures" sub="Upload photos once, then use them in stories and other content." />
      <Uploader onDone={() => reload()} />
      {error && <ErrorBox msg={error} retry={reload} />}
      {loading ? <Card><Skeleton rows={4} /></Card> : rows.length === 0 ? <Card><Empty icon="image" title="No pictures yet" text="Drop a few photos above to start your library." /></Card> : (
        <div className="media-grid">{rows.map((f) => (
          <button key={f.name} className="mtile" onClick={() => setView(f)}><img src={f.url} alt="" loading="lazy" /><span>{kb(f.size)} · {ago(f.created_at)}</span></button>))}</div>
      )}
      {view && (
        <Modal title="Picture" onClose={() => setView(null)} wide foot={<><button className="btn danger ghost" onClick={() => remove(view)}><Ic n="trash" s={16} />Delete</button><button className="btn primary" onClick={() => copy(view.url)}><Ic n="copy" s={16} />Copy link</button></>}>
          <img className="mview" src={view.url} alt="" />
          <p className="muted small">{view.name} · {kb(view.size)}</p>
        </Modal>
      )}
    </>
  );
}
