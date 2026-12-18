"use client";
import { useMemo, useState } from "react";
import { call } from "../api";
import { useApi, useUi, PageHead, Card, DataTable, Badge, Stat, Segment, Tabs, Drawer, dt, ErrorBox, Empty, Ic, csv } from "../ui";

type Convo = { id: number; created_at: string; updated_at: string; ip: string | null; country: string | null; region: string | null; city: string | null; device: string | null; device_model: string | null; browser: string | null; os: string | null; lang: string | null; page: string | null; msg_count: number };
const place = (r: Convo) => [r.city, r.region, r.country].filter(Boolean).join(", ") || "Unknown";
const dev = (r: Convo) => [r.device, r.os, r.browser].filter(Boolean).join(" · ") + (r.device_model ? ` (${r.device_model})` : "");

function Convos() {
  const { data, loading, error, reload } = useApi<{ rows: Convo[] }>("/api/admin/convos?limit=1000");
  const { toast, ask } = useUi();
  const [open, setOpen] = useState<number | null>(null);
  const one = useApi<{ row: any }>(open ? `/api/admin/convos/get?id=${open}` : null, [open]);
  const rows = data?.rows || [];
  const countries = useMemo(() => new Set(rows.map((r) => r.country).filter(Boolean)).size, [rows]);
  const mobile = rows.filter((r) => r.device === "Mobile").length;
  const row = one.data?.row;
  async function del() {
    if (!(await ask({ title: "Delete this conversation?", body: <p>The saved transcript and the visitor details (IP address, location, device) are removed for good.</p>, yes: "Delete", danger: true }))) return;
    const r = await call("/api/admin/convos/delete", { id: open });
    if (r.ok) { toast("Conversation deleted"); setOpen(null); reload(); } else toast("Could not delete", "err");
  }
  return (
    <>
      <div className="stats three">
        <Stat label="Conversations" value={rows.length} icon="chat" tone="teal" sub="Visitors who were not signed in" />
        <Stat label="On a phone" value={rows.length ? Math.round((mobile / rows.length) * 100) + "%" : "-"} icon="phone" tone="blue" sub={`${mobile} of ${rows.length}`} />
        <Stat label="Countries" value={countries} icon="globe" tone="amber" sub="From the visitor's network" />
      </div>
      {error && <ErrorBox msg={error} retry={reload} />}
      <Card pad={false}>
        <DataTable rows={rows} loading={loading} pageSize={12} onRow={(r) => setOpen(r.id)} search={(r) => `${place(r)} ${dev(r)} ${r.ip} ${r.page} ${r.lang}`}
          toolbar={<button className="btn ghost sm" disabled={!rows.length} onClick={() => csv("conversations", rows.map((r) => ({ started: r.created_at, last_message: r.updated_at, ip: r.ip, location: place(r), device: dev(r), language: r.lang, page: r.page, messages: r.msg_count })))}><Ic n="download" s={15} />Export CSV</button>}
          empty={<Empty icon="chat" title="No conversations yet" text="When a visitor who is not signed in chats with the helper, the conversation is saved here with their approximate location and device." />}
          cols={[
            { key: "at", label: "Last message", sort: (r) => r.updated_at, render: (r) => <span className="muted">{dt(r.updated_at)}</span> },
            { key: "loc", label: "Location", sort: (r) => place(r), render: (r) => place(r) },
            { key: "dev", label: "Device", cls: "hide-sm", sort: (r) => dev(r), render: (r) => <span className="clip wide">{dev(r)}</span> },
            { key: "ip", label: "IP address", cls: "hide-sm", render: (r) => <code>{r.ip}</code> },
            { key: "lang", label: "Lang", cls: "hide-sm", render: (r) => <Badge tone="grey">{(r.lang || "-").toUpperCase()}</Badge> },
            { key: "n", label: "Messages", cls: "num", sort: (r) => r.msg_count, render: (r) => r.msg_count },
          ]} />
      </Card>
      <p className="muted small tip-line"><Ic n="info" s={14} /> These records include IP addresses and approximate locations. Visitors are told in the chat box that chats are saved. Delete a conversation here if someone asks you to.</p>
      <Drawer open={open !== null} onClose={() => setOpen(null)} title="Conversation" sub={row ? `${place(row)} · ${dt(row.created_at)}` : ""}
        foot={<button className="btn danger" onClick={del} disabled={!row}><Ic n="trash" s={16} />Delete conversation</button>}>
        {one.loading && !row ? <p className="muted">Loading…</p> : row && (
          <>
            <dl className="kv">
              <dt>IP address</dt><dd><code>{row.ip}</code></dd>
              <dt>Location</dt><dd>{place(row)}{row.lat && row.lon ? <span className="muted"> ({Number(row.lat).toFixed(2)}, {Number(row.lon).toFixed(2)})</span> : null}{row.tz ? <span className="muted"> · {row.tz}</span> : null}</dd>
              <dt>Network</dt><dd>{row.network || "-"}</dd>
              <dt>Device</dt><dd>{dev(row)}</dd>
              <dt>Language</dt><dd>{(row.lang || "-").toUpperCase()}</dd>
              <dt>Opened from</dt><dd>{row.page || "-"}{row.referrer ? <span className="muted"> · from {row.referrer}</span> : null}</dd>
              <dt>Started</dt><dd>{dt(row.created_at)}</dd>
            </dl>
            <h5 className="mini-h">Transcript</h5>
            <div className="transcript">{(row.messages || []).map((m: any, i: number) => <p key={i} className={m.role}><b>{m.role === "user" ? "Visitor" : "Helper"}</b>{m.text}</p>)}</div>
          </>
        )}
      </Drawer>
    </>
  );
}

export default function Helper() {
  const [tab, setTab] = useState("questions");
  return (
    <>
      <PageHead icon="chat" title="Helper questions" sub="What visitors typed into the support chat, and the full conversations of visitors who were not signed in." />
      <Tabs value={tab} onChange={setTab} items={[{ id: "questions", label: "Questions" }, { id: "convos", label: "Conversations" }]} />
      {tab === "convos" ? <Convos /> : <Questions />}
    </>
  );
}

function Questions() {
  const { data, loading, error, reload } = useApi<{ rows: any[] }>("/api/admin/chats?limit=1000");
  const [f, setF] = useState("all");
  const rows = data?.rows || [];
  const unanswered = rows.filter((r) => !r.source || r.source === "none");
  const shown = f === "all" ? rows : f === "unanswered" ? unanswered : rows.filter((r) => r.source && r.source !== "none");
  const langs = useMemo(() => { const c: Record<string, number> = {}; rows.forEach((r) => { c[r.lang || "en"] = (c[r.lang || "en"] || 0) + 1; }); return c; }, [rows]);
  return (
    <>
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
