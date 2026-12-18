"use client";
import { useMemo, useState } from "react";
import { call } from "../api";
import { useApi, useUi, PageHead, Card, DataTable, Badge, statusTone, Stat, rupee, dt, csv, Ic, Segment, ErrorBox, Empty, BarList } from "../ui";

const STATUS = ["test", "pending", "received", "failed", "refunded"];

export default function Donations() {
  const { toast } = useUi();
  const { data, loading, error, reload, setData } = useApi<{ rows: any[] }>("/api/admin/donations?limit=2000");
  const [f, setF] = useState("all");
  const rows = data?.rows || [];
  const shown = rows.filter((r) => f === "all" || r.status === f);
  const s = useMemo(() => {
    const sum = (st: string[]) => rows.filter((r) => st.includes(r.status)).reduce((a, r) => a + r.amount, 0);
    const purposes: Record<string, number> = {};
    rows.filter((r) => r.status === "received").forEach((r) => { purposes[r.purpose || "general"] = (purposes[r.purpose || "general"] || 0) + r.amount; });
    return { got: sum(["received"]), wait: sum(["pending", "test"]), monthly: new Set(rows.filter((r) => r.frequency === "monthly" && r.status === "received").map((r) => r.email)).size, purposes };
  }, [rows]);

  async function setStatus(r: any, status: string) {
    const res = await call("/api/admin/donations/update", { id: r.id, status });
    if (!res.ok) return toast("Could not change the status.", "err");
    setData((d) => (d ? { rows: d.rows.map((x) => (x.id === r.id ? { ...x, status } : x)) } : d)); toast(`Marked as ${status}`);
  }
  return (
    <>
      <PageHead icon="rupee" title="Donations" sub="Payment history. Until a payment gateway is connected, website donations are saved as test pledges." actions={<button className="btn ghost" disabled={!shown.length} onClick={() => csv("donations.csv", shown.map((r) => ({ id: r.id, name: r.name, email: r.email, amount: r.amount, frequency: r.frequency, purpose: r.purpose, status: r.status, date: r.created_at })))}><Ic n="download" s={16} />Export CSV</button>} />
      <div className="stats three">
        <Stat label="Received" value={rupee(s.got)} icon="rupee" tone="teal" sub="Marked as received" />
        <Stat label="Test and pending" value={rupee(s.wait)} icon="info" tone="amber" sub="Not counted as money yet" />
        <Stat label="Monthly donors" value={s.monthly} icon="heart" tone="rose" sub="With a received monthly gift" />
      </div>
      {error && <ErrorBox msg={error} retry={reload} />}
      <div className="grid-main">
        <Card pad={false}>
          <DataTable rows={shown} loading={loading} pageSize={10} search={(r) => `${r.name} ${r.email} ${r.purpose} ${r.amount}`}
            toolbar={<Segment value={f} onChange={setF} options={[{ v: "all", l: "All" }, ...STATUS.map((x) => ({ v: x, l: x[0].toUpperCase() + x.slice(1) }))]} />}
            empty={<Empty icon="rupee" title="No donations yet" text="Pledges from the Donate page will be listed here." />}
            cols={[
              { key: "name", label: "Donor", sort: (r) => r.name || "", render: (r) => <div className="cell-main"><b>{r.name || "Anonymous"}</b><small>{r.email}</small></div> },
              { key: "amount", label: "Amount", sort: (r) => r.amount, cls: "num", render: (r) => <b>{rupee(r.amount)}</b> },
              { key: "freq", label: "Type", cls: "hide-sm", render: (r) => <span>{r.frequency === "monthly" ? "Monthly" : "One time"} · {r.purpose || "general"}</span> },
              { key: "status", label: "Status", sort: (r) => r.status, render: (r) => (
                <select className="mini-select" value={r.status} onClick={(e) => e.stopPropagation()} onChange={(e) => setStatus(r, e.target.value)} aria-label="Change status">{STATUS.map((x) => <option key={x}>{x}</option>)}</select>) },
              { key: "date", label: "Date", sort: (r) => r.created_at, cls: "hide-sm", render: (r) => <span className="muted">{dt(r.created_at)}</span> },
            ]} />
        </Card>
        <Card title="Where the money goes" sub="Received gifts by purpose">
          {Object.keys(s.purposes).length ? <BarList fmt={rupee} items={Object.entries(s.purposes).map(([label, value]) => ({ label, value }))} /> : <Empty icon="heart" title="Nothing received yet" text="Mark a donation as received and it will show here." />}
        </Card>
      </div>
    </>
  );
}
