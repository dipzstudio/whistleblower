"use client";
import { useMemo, useState } from "react";
import { call } from "../api";
import { useApi, useUi, PageHead, Card, DataTable, Badge, Stat, rupee, dt, Segment, ErrorBox, Empty } from "../ui";

const STATUS = ["active", "paused", "closed", "rejected"];
const tone = (s: string) => ({ active: "green", paused: "amber", closed: "grey", rejected: "red" } as Record<string, any>)[s] || "grey";

export default function Fundraisers() {
  const { toast } = useUi();
  const { data, loading, error, reload, setData } = useApi<{ rows: any[] }>("/api/admin/campaigns?limit=2000");
  const [f, setF] = useState("all");
  const [open, setOpen] = useState<any>(null);
  const rows = data?.rows || [];
  const shown = rows.filter((r) => f === "all" || (f === "unverified" ? !r.verified && r.status === "active" : r.status === f));
  const s = useMemo(() => ({
    live: rows.filter((r) => r.status === "active").length,
    wait: rows.filter((r) => r.status === "active" && !r.verified).length,
    raised: rows.reduce((a, r) => a + (r.raised || 0), 0),
  }), [rows]);

  async function patch(r: any, p: { status?: string; verified?: boolean }) {
    const res = await call("/api/admin/campaigns/update", { id: r.id, ...p });
    if (!res.ok) return toast("Could not save the change.", "err");
    setData((d) => (d ? { rows: d.rows.map((x) => (x.id === r.id ? { ...x, ...p } : x)) } : d));
    setOpen((o: any) => (o && o.id === r.id ? { ...o, ...p } : o));
    toast("Saved");
  }
  const link = (r: any) => `${location.origin}/en/give/?c=${r.code}`;

  return (
    <>
      <PageHead icon="heart" title="Fundraisers" sub="Fundraisers started by members. Call the organiser, check the case, then mark it as verified. Pause or reject one if something looks wrong." />
      <div className="stats three">
        <Stat label="Running" value={s.live} icon="heart" tone="teal" sub="Active fundraisers" />
        <Stat label="Waiting for a check" value={s.wait} icon="info" tone="amber" sub="Active but not verified yet" />
        <Stat label="Received so far" value={rupee(s.raised)} icon="rupee" tone="rose" sub="Gifts marked as received" />
      </div>
      {error && <ErrorBox msg={error} retry={reload} />}
      <div className="grid-main">
        <Card pad={false}>
          <DataTable rows={shown} loading={loading} pageSize={10} onRow={setOpen} search={(r) => `${r.title} ${r.beneficiary} ${r.users?.name} ${r.users?.email} ${r.place} ${r.code}`}
            toolbar={<Segment value={f} onChange={setF} options={[{ v: "all", l: "All" }, { v: "unverified", l: "To verify" }, ...STATUS.map((x) => ({ v: x, l: x[0].toUpperCase() + x.slice(1) }))]} />}
            empty={<Empty icon="heart" title="No fundraisers yet" text="When a member starts a fundraiser it will be listed here." />}
            cols={[
              { key: "t", label: "Fundraiser", sort: (r) => r.title, render: (r) => <div className="cell-main"><b>{r.title}</b><small>For {r.beneficiary} · by {r.users?.name || "unknown"}</small></div> },
              { key: "g", label: "Raised", sort: (r) => r.raised, cls: "num", render: (r) => <span><b>{rupee(r.raised)}</b> <small className="muted">of {rupee(r.goal)}</small></span> },
              { key: "v", label: "Check", sort: (r) => (r.verified ? 1 : 0), render: (r) => r.verified ? <Badge tone="green">Verified</Badge> : <Badge tone="amber">Not yet</Badge> },
              { key: "s", label: "Status", sort: (r) => r.status, render: (r) => <Badge tone={tone(r.status)}>{r.status}</Badge> },
              { key: "d", label: "Started", sort: (r) => r.created_at, cls: "hide-sm", render: (r) => <span className="muted">{dt(r.created_at)}</span> },
            ]} />
        </Card>
        <Card title={open ? open.title : "Details"} sub={open ? `Code ${open.code}` : "Choose a fundraiser to see its details"}>
          {!open ? <Empty icon="heart" title="Nothing selected" text="Click a row to read the story and call the organiser." /> : (
            <div className="stack">
              <p className="muted" style={{ margin: 0 }}>For <b>{open.beneficiary}</b>{open.relation ? ` (${open.relation})` : ""}{open.place ? ` · ${open.place}` : ""} · goal {rupee(open.goal)}{open.ends_on ? ` · ends ${open.ends_on}` : ""}</p>
              <p style={{ whiteSpace: "pre-wrap", margin: 0, maxHeight: 220, overflow: "auto" }}>{open.story}</p>
              <p style={{ margin: 0 }}><b>Organiser:</b> {open.users?.name} · {open.users?.email}<br /><b>Phone to call:</b> <a href={`tel:${open.phone}`}>{open.phone}</a></p>
              <p style={{ margin: 0 }}><a href={link(open)} target="_blank" rel="noreferrer">Open public page</a></p>
              <div className="row-actions" style={{ display: "flex", flexWrap: "wrap", gap: ".5rem" }}>
                <button className="btn" onClick={() => patch(open, { verified: !open.verified })}>{open.verified ? "Remove verified badge" : "Mark as verified"}</button>
                {open.status !== "active" && <button className="btn ghost" onClick={() => patch(open, { status: "active" })}>Set active</button>}
                {open.status === "active" && <button className="btn ghost" onClick={() => patch(open, { status: "paused" })}>Pause</button>}
                {open.status !== "rejected" && <button className="btn ghost" onClick={() => patch(open, { status: "rejected", verified: false })}>Reject</button>}
              </div>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
