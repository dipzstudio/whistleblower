"use client";
import { useMemo, useState } from "react";
import { call } from "../api";
import { useShell } from "../AdminApp";
import { useApi, useUi, PageHead, Card, DataTable, Badge, statusTone, Drawer, Segment, Field, Tabs, Ic, ago, dt, csv, ErrorBox, Empty } from "../ui";

const TYPES: Record<string, string> = { help: "Help request", contact: "Message", volunteer: "Volunteer", fundraise: "Fundraiser", festival: "Festival drive", adopt: "Adoption enquiry" };
const STATUS = ["new", "in progress", "done", "spam"];
const LABELS: Record<string, string> = { name: "Name", phone: "Phone", email: "Email", place: "Place", message: "Message", how: "How they can help", amount: "Amount", club: "Club or group", occasion: "Occasion", for: "For whom" };

export default function Requests() {
  const { reloadOverview } = useShell();
  const { toast, ask } = useUi();
  const { data, loading, error, reload, setData } = useApi<{ rows: any[] }>("/api/admin/submissions?limit=1000");
  const [type, setType] = useState("all"), [status, setStatus] = useState("open");
  const [sel, setSel] = useState<any | null>(null), [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  const rows = data?.rows || [];
  const counts = useMemo(() => { const c: Record<string, number> = { all: rows.length }; rows.forEach((r) => { c[r.type] = (c[r.type] || 0) + 1; }); return c; }, [rows]);
  const shown = rows.filter((r) => (type === "all" || r.type === type) && (status === "all" ? true : status === "open" ? r.status === "new" || r.status === "in progress" : r.status === status));

  const open = (r: any) => { setSel(r); setNote(r.note || ""); };
  async function patch(r: any, p: { status?: string; note?: string }, msg: string) {
    setBusy(true);
    const res = await call("/api/admin/submissions/update", { id: r.id, ...p });
    setBusy(false);
    if (!res.ok) return toast("Could not save. Try again.", "err");
    const next = { ...r, ...p, updated_at: new Date().toISOString() };
    setData((d) => (d ? { rows: d.rows.map((x) => (x.id === r.id ? next : x)) } : d));
    setSel(next); toast(msg); reloadOverview();
  }
  async function remove(r: any) {
    if (!(await ask({ title: "Delete this request?", body: "It will be removed for good. If you only want to hide it, mark it as done or spam instead.", yes: "Delete", danger: true }))) return;
    const res = await call("/api/admin/submissions/delete", { id: r.id });
    if (!res.ok) return toast("Could not delete.", "err");
    setData((d) => (d ? { rows: d.rows.filter((x) => x.id !== r.id) } : d)); setSel(null); toast("Request deleted"); reloadOverview();
  }
  const exportCsv = () => csv("requests.csv", shown.map((r) => ({ id: r.id, type: r.type, status: r.status, received: r.created_at, note: r.note || "", ...r.data })));
  const who = (r: any) => r.data?.name || r.data?.club || "Someone";

  return (
    <>
      <PageHead icon="inbox" title="Requests" sub="Everything people send through the website forms." actions={<button className="btn ghost" onClick={exportCsv} disabled={!shown.length}><Ic n="download" s={16} />Export CSV</button>} />
      <Tabs value={type} onChange={setType} items={[{ id: "all", label: "All", count: counts.all }, ...Object.entries(TYPES).map(([id, label]) => ({ id, label, count: counts[id] || 0 }))]} />
      {error && <ErrorBox msg={error} retry={reload} />}
      <Card pad={false}>
        <DataTable rows={shown} loading={loading} pageSize={10} onRow={open}
          search={(r) => `${TYPES[r.type]} ${Object.values(r.data || {}).join(" ")} ${r.status}`}
          toolbar={<Segment value={status} onChange={setStatus} options={[{ v: "open", l: "Open" }, { v: "done", l: "Done" }, { v: "spam", l: "Spam" }, { v: "all", l: "All" }]} />}
          empty={<Empty title={status === "open" ? "No open requests" : "Nothing here"} text="New requests from the website will appear in this list." />}
          cols={[
            { key: "who", label: "From", sort: (r) => who(r), render: (r) => <div className="cell-main"><b>{who(r)}</b><small>{r.data?.phone || r.data?.email || ""}</small></div> },
            { key: "type", label: "Type", sort: (r) => r.type, render: (r) => <Badge tone="teal">{TYPES[r.type] || r.type}</Badge> },
            { key: "msg", label: "Summary", cls: "hide-sm", render: (r) => <span className="clip">{r.data?.message || r.data?.how || r.data?.occasion || "-"}</span> },
            { key: "status", label: "Status", sort: (r) => r.status, render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
            { key: "at", label: "Received", sort: (r) => r.created_at, render: (r) => <span className="muted">{ago(r.created_at)}</span> },
          ]} />
      </Card>

      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel ? who(sel) : ""} sub={sel && <>{TYPES[sel.type]} · {dt(sel.created_at)}</>}
        foot={sel && <><button className="btn danger ghost" onClick={() => remove(sel)}><Ic n="trash" s={16} />Delete</button><button className="btn primary" disabled={busy || note === (sel.note || "")} onClick={() => patch(sel, { note }, "Note saved")}>Save note</button></>}>
        {sel && (
          <>
            <div className="detail-status"><span>Status</span>
              <Segment value={sel.status} onChange={(s) => patch(sel, { status: s }, `Marked as ${s}`)} options={STATUS.map((s) => ({ v: s, l: s === "in progress" ? "In progress" : s[0].toUpperCase() + s.slice(1) }))} /></div>
            <dl className="kv">
              {Object.entries(sel.data || {}).map(([k, v]) => (
                <div key={k}><dt>{LABELS[k] || k}</dt><dd>{k === "phone" ? <a href={`tel:${v}`}>{String(v)}</a> : k === "email" ? <a href={`mailto:${v}`}>{String(v)}</a> : String(v)}</dd></div>))}
              {sel.user_id && <div><dt>Member</dt><dd>#{sel.user_id}</dd></div>}
            </dl>
            <Field label="Private note" hint="Only staff can see this. Write who called back and what was agreed."><textarea rows={4} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
          </>
        )}
      </Drawer>
    </>
  );
}
