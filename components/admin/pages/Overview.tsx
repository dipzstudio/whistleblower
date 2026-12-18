"use client";
import { useMemo } from "react";
import { useShell } from "../AdminApp";
import { Ic, Stat, Card, PageHead, Bars, BarList, Badge, statusTone, rupee, days, dayKey, ago, Skeleton, Empty } from "../ui";

const TYPE_LABEL: Record<string, string> = { help: "Help request", contact: "Message", volunteer: "Volunteer", fundraise: "Fundraiser", festival: "Festival drive", adopt: "Adoption enquiry" };

export default function Overview() {
  const { overview: o, me, go } = useShell();
  const d14 = useMemo(() => days(14), []);
  const v = useMemo(() => {
    if (!o) return null;
    const by = (rows: any[], f: (r: any) => number = () => 1) => d14.map((d) => rows.filter((r) => dayKey(r.created_at) === d).reduce((a, r) => a + f(r), 0));
    const month = new Date().toISOString().slice(0, 7);
    const real = o.donations.filter((x) => x.status === "received");
    const monthSum = real.filter((x) => x.created_at.startsWith(month)).reduce((a, x) => a + x.amount, 0);
    const pledged = o.donations.filter((x) => x.status === "test" || x.status === "pending").reduce((a, x) => a + x.amount, 0);
    const open = o.submissions.filter((s) => s.status === "new" || s.status === "in progress");
    const old = o.submissions.filter((s) => s.status === "new" && Date.now() - new Date(s.created_at).getTime() > 2 * 864e5);
    const types: Record<string, number> = {};
    o.submissions.forEach((s) => { types[s.type] = (types[s.type] || 0) + 1; });
    const answered = o.chats.filter((c) => c.source && c.source !== "none").length;
    return { reqs: by(o.submissions), dons: by(o.donations), chats: by(o.chats), monthSum, pledged, open, old, types, answered, members: o.users.filter((u) => u.role === "member").length, newMembers: o.users.filter((u) => Date.now() - new Date(u.created_at).getTime() < 30 * 864e5).length };
  }, [o, d14]);

  const hour = new Date().getHours();
  const hi = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  if (!o || !v) return <><PageHead title={`${hi}, ${me.name.split(" ")[0]}`} sub="Loading the latest numbers…" /><Card><Skeleton rows={8} /></Card></>;

  const recent = [...o.submissions].slice(0, 6);
  return (
    <>
      <PageHead title={`${hi}, ${me.name.split(" ")[0]}`} sub={v.open.length ? `${v.open.length} request${v.open.length > 1 ? "s" : ""} waiting for a reply.` : "No requests are waiting. Nice."} icon="home"
        actions={<><button className="btn ghost" onClick={() => go("content")}><Ic n="edit" s={16} />Edit site content</button><button className="btn primary" onClick={() => go("requests")}><Ic n="inbox" s={16} />Open requests</button></>} />

      <div className="stats">
        <Stat label="Open requests" value={v.open.length} icon="inbox" tone="amber" sub={`${v.reqs.reduce((a, b) => a + b, 0)} in 14 days`} spark={v.reqs} />
        <Stat label="Received this month" value={rupee(v.monthSum)} icon="rupee" tone="teal" sub={v.pledged ? `${rupee(v.pledged)} test or pending` : "Confirmed donations"} spark={v.dons} />
        <Stat label="Members" value={v.members} icon="users" tone="blue" sub={`${v.newMembers} joined in 30 days`} />
        <Stat label="Helper questions" value={o.chats.length} icon="chat" tone="rose" sub={o.chats.length ? `${Math.round((v.answered / o.chats.length) * 100)}% answered by AI` : "None yet"} spark={v.chats} />
      </div>

      <div className="grid-2">
        <Card title="The last 14 days" sub="Requests and donation pledges per day">
          <Bars labels={d14} series={[{ name: "Requests", color: "#2f7d78", data: v.reqs }, { name: "Donations", color: "#d9763f", data: v.dons }]} />
        </Card>
        <Card title="Needs attention" sub="Things that should not wait">
          <ul className="todo">
            <li className={v.old.length ? "warn" : "ok"}><Ic n={v.old.length ? "warn" : "check"} /><div><b>{v.old.length ? `${v.old.length} request${v.old.length > 1 ? "s" : ""} unanswered for over 2 days` : "No request is overdue"}</b><span>{v.old.length ? "Open them and mark as in progress once someone calls back." : "Everything new has been looked at in time."}</span></div>{v.old.length > 0 && <button className="btn sm ghost" onClick={() => go("requests")}>Open</button>}</li>
            <li className={o.donations.some((x) => x.status === "test") ? "info" : "ok"}><Ic n="info" /><div><b>{o.donations.filter((x) => x.status === "test").length} test pledges</b><span>Real payments start once a payment gateway is connected.</span></div></li>
            <li className="ok"><Ic n="check" /><div><b>Site content</b><span>Banner, contact details and stories are edited from Site content.</span></div><button className="btn sm ghost" onClick={() => go("content")}>Edit</button></li>
          </ul>
        </Card>
      </div>

      <div className="grid-2">
        <Card title="Latest requests" action={<button className="btn ghost sm" onClick={() => go("requests")}>See all</button>} pad={false}>
          {recent.length === 0 ? <Empty title="No requests yet" text="When someone fills a form on the website, it shows up here." /> : (
            <ul className="feed">{recent.map((s) => (
              <li key={s.id}><button onClick={() => go("requests")}><span className={`dot ${statusTone(s.status)}`} /><div><b>{TYPE_LABEL[s.type] || s.type}</b><small>{ago(s.created_at)}</small></div><Badge tone={statusTone(s.status)}>{s.status}</Badge></button></li>))}</ul>)}
        </Card>
        <Card title="What people ask us for" sub="All requests so far, by form">
          {Object.keys(v.types).length === 0 ? <Empty icon="chat" title="Nothing to show yet" /> :
            <BarList items={Object.entries(v.types).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ label: TYPE_LABEL[k] || k, value: n }))} />}
        </Card>
      </div>
    </>
  );
}
