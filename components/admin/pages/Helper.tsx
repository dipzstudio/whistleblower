"use client";
import { useMemo, useState } from "react";
import { useApi, PageHead, Card, DataTable, Badge, Stat, Segment, dt, ErrorBox, Empty, Ic } from "../ui";

export default function Helper() {
  const { data, loading, error, reload } = useApi<{ rows: any[] }>("/api/admin/chats?limit=1000");
  const [f, setF] = useState("all");
  const rows = data?.rows || [];
  const unanswered = rows.filter((r) => !r.source || r.source === "none");
  const shown = f === "all" ? rows : f === "unanswered" ? unanswered : rows.filter((r) => r.source && r.source !== "none");
  const langs = useMemo(() => { const c: Record<string, number> = {}; rows.forEach((r) => { c[r.lang || "en"] = (c[r.lang || "en"] || 0) + 1; }); return c; }, [rows]);
  return (
    <>
      <PageHead icon="chat" title="Helper questions" sub="What visitors typed into the support chat. Personal details are hidden before saving." />
      <div className="stats three">
        <Stat label="Questions" value={rows.length} icon="chat" tone="teal" sub="Most recent 1000" />
        <Stat label="Without an AI answer" value={unanswered.length} icon="info" tone="amber" sub="They got the built-in answer or the contact message" />
        <Stat label="Languages" value={Object.keys(langs).length || 0} icon="globe" tone="blue" sub={Object.entries(langs).map(([k, v]) => `${k.toUpperCase()} ${v}`).join(" · ") || "None yet"} />
      </div>
      {error && <ErrorBox msg={error} retry={reload} />}
      <Card pad={false}>
        <DataTable rows={shown} loading={loading} pageSize={12} search={(r) => `${r.question} ${r.lang}`}
          toolbar={<Segment value={f} onChange={setF} options={[{ v: "all", l: "All" }, { v: "unanswered", l: "No AI answer" }, { v: "answered", l: "AI answered" }]} />}
          empty={<Empty icon="chat" title="No questions yet" text="Questions asked in the website chat will be listed here, so you can see what people need." />}
          cols={[
            { key: "q", label: "Question", render: (r) => <span className="clip wide">{r.question}</span> },
            { key: "lang", label: "Language", cls: "hide-sm", sort: (r) => r.lang || "", render: (r) => <Badge tone="grey">{(r.lang || "en").toUpperCase()}</Badge> },
            { key: "src", label: "Answered by", sort: (r) => r.source || "", render: (r) => (r.source && r.source !== "none" ? <Badge tone="green">{String(r.source).split("/").pop()?.replace(":free", "")}</Badge> : <Badge tone="amber">built-in</Badge>) },
            { key: "at", label: "Asked", sort: (r) => r.created_at, cls: "hide-sm", render: (r) => <span className="muted">{dt(r.created_at)}</span> },
          ]} />
      </Card>
      <p className="muted small tip-line"><Ic n="info" s={14} /> A question you see here often with no AI answer is a good candidate for a new FAQ entry in Site content.</p>
    </>
  );
}
