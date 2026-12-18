"use client";
import { useApi, PageHead, Card, DataTable, Badge, dt, ErrorBox, Empty } from "../ui";

const tone = (a: string) => (a.includes("delete") ? "red" : a.includes("password") || a.includes("role") || a.includes("create") ? "amber" : a.startsWith("settings") || a.startsWith("media") ? "blue" : "teal");
export default function Audit() {
  const { data, loading, error, reload } = useApi<{ rows: any[] }>("/api/super/audit?limit=500");
  return (
    <>
      <PageHead icon="list" title="Audit log" sub="Who changed what, and when. The newest 500 changes are kept in view." />
      {error && <ErrorBox msg={error} retry={reload} />}
      <Card pad={false}>
        <DataTable rows={data?.rows || []} loading={loading} pageSize={15} search={(r) => `${r.actor} ${r.action} ${r.detail}`}
          empty={<Empty icon="list" title="Nothing recorded yet" text="Edits made in this portal will appear here." />}
          cols={[
            { key: "t", label: "When", sort: (r) => r.created_at, render: (r) => <span className="muted nowrap">{dt(r.created_at)}</span> },
            { key: "a", label: "Who", sort: (r) => r.actor || "", render: (r) => <b>{r.actor || "Unknown"}</b> },
            { key: "x", label: "Action", sort: (r) => r.action, render: (r) => <Badge tone={tone(r.action) as any}>{r.action}</Badge> },
            { key: "d", label: "Details", render: (r) => <span className="clip wide">{r.detail}</span> },
          ]} />
      </Card>
    </>
  );
}
