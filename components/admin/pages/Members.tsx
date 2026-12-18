"use client";
import { useState } from "react";
import { call } from "../api";
import { useShell } from "../AdminApp";
import { useApi, useUi, PageHead, Card, DataTable, Badge, statusTone, Drawer, Field, Segment, Ic, initials, dd, csv, ErrorBox, Empty } from "../ui";

export default function Members() {
  const { me } = useShell();
  const { toast, ask } = useUi();
  const { data, loading, error, reload, setData } = useApi<{ rows: any[] }>("/api/admin/members?limit=2000");
  const [f, setF] = useState("member");
  const [sel, setSel] = useState<any | null>(null), [name, setName] = useState(""), [phone, setPhone] = useState(""), [busy, setBusy] = useState(false);
  const rows = data?.rows || [];
  const shown = rows.filter((r) => (f === "all" ? true : f === "staff" ? r.role !== "member" : r.role === "member"));
  const locked = sel && sel.role !== "member" && me.role !== "superadmin";
  const open = (r: any) => { setSel(r); setName(r.name); setPhone(r.phone || ""); };

  async function save() {
    setBusy(true);
    const r = await call("/api/admin/members/update", { id: sel.id, name, phone });
    setBusy(false);
    if (!r.ok) return toast("Could not save.", "err");
    setData((d) => (d ? { rows: d.rows.map((x) => (x.id === sel.id ? { ...x, name, phone } : x)) } : d)); setSel({ ...sel, name, phone }); toast("Member updated");
  }
  async function remove() {
    if (!(await ask({ title: `Delete ${sel.name}?`, body: "Their account is removed. Past donations and requests stay, but are no longer linked to them. This cannot be undone.", yes: "Delete member", danger: true }))) return;
    const r = await call("/api/admin/members/delete", { id: sel.id });
    if (!r.ok) return toast(r.status === 403 ? "Only the super admin can delete staff." : "Could not delete.", "err");
    setData((d) => (d ? { rows: d.rows.filter((x) => x.id !== sel.id) } : d)); setSel(null); toast("Member deleted");
  }
  return (
    <>
      <PageHead icon="users" title="Members" sub="People who signed up on the website." actions={<button className="btn ghost" disabled={!shown.length} onClick={() => csv("members.csv", shown.map((r) => ({ id: r.id, name: r.name, email: r.email, phone: r.phone || "", role: r.role, joined: r.created_at })))}><Ic n="download" s={16} />Export CSV</button>} />
      {error && <ErrorBox msg={error} retry={reload} />}
      <Card pad={false}>
        <DataTable rows={shown} loading={loading} pageSize={12} onRow={open} search={(r) => `${r.name} ${r.email} ${r.phone || ""} ${r.username || ""}`}
          toolbar={<Segment value={f} onChange={setF} options={[{ v: "member", l: "Members" }, { v: "staff", l: "Staff" }, { v: "all", l: "All" }]} />}
          empty={<Empty icon="users" title="No members yet" text="Accounts created on the Sign up page appear here." />}
          cols={[
            { key: "name", label: "Name", sort: (r) => r.name, render: (r) => <div className="person"><span className="av">{initials(r.name)}</span><div className="cell-main"><b>{r.name}</b><small>{r.email}</small></div></div> },
            { key: "phone", label: "Phone", cls: "hide-sm", render: (r) => r.phone || <span className="muted">-</span> },
            { key: "role", label: "Role", sort: (r) => r.role, render: (r) => <Badge tone={statusTone(r.role)}>{r.role === "superadmin" ? "super admin" : r.role}</Badge> },
            { key: "joined", label: "Joined", sort: (r) => r.created_at, cls: "hide-sm", render: (r) => <span className="muted">{dd(r.created_at)}</span> },
          ]} />
      </Card>
      <Drawer open={!!sel} onClose={() => setSel(null)} title={sel?.name || ""} sub={sel && <>{sel.email}{sel.username ? ` · @${sel.username}` : ""}</>}
        foot={sel && !locked && <><button className="btn danger ghost" onClick={remove} disabled={sel.id === undefined}><Ic n="trash" s={16} />Delete</button><button className="btn primary" disabled={busy || !name.trim() || (name === sel.name && phone === (sel.phone || ""))} onClick={save}>Save changes</button></>}>
        {sel && (
          <div className="form-grid one">
            <div className="member-head"><span className="av big">{initials(sel.name)}</span><div><Badge tone={statusTone(sel.role)}>{sel.role === "superadmin" ? "super admin" : sel.role}</Badge><small>Joined {dd(sel.created_at)}</small></div></div>
            {locked && <p className="note-box"><Ic n="lock" s={16} />Staff accounts can only be changed by the super admin.</p>}
            <Field label="Name"><input value={name} onChange={(e) => setName(e.target.value)} disabled={!!locked} /></Field>
            <Field label="Phone"><input value={phone} onChange={(e) => setPhone(e.target.value)} disabled={!!locked} inputMode="tel" /></Field>
          </div>
        )}
      </Drawer>
    </>
  );
}
