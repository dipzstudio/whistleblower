"use client";
import { useState } from "react";
import { call } from "../api";
import { useShell } from "../AdminApp";
import { useApi, useUi, PageHead, Card, DataTable, Badge, statusTone, Modal, Field, Ic, initials, dd, ErrorBox, Empty } from "../ui";

const gen = () => { const c = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"; const a = new Uint32Array(14); crypto.getRandomValues(a); return Array.from(a, (n) => c[n % c.length]).join(""); };
const ERR: Record<string, string> = { exists: "Someone already uses that email.", email: "Enter a valid email address.", password: "The password needs at least 8 characters.", name: "Enter a name." };

export default function Team() {
  const { me } = useShell();
  const { toast } = useUi();
  const { data, loading, error, reload, setData } = useApi<{ rows: any[] }>("/api/admin/members?limit=2000");
  const [mode, setMode] = useState<null | "new" | "pw">(null), [sel, setSel] = useState<any>(null);
  const [f, setF] = useState({ name: "", email: "", username: "", role: "admin", password: "" }), [pw, setPw] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const staff = (data?.rows || []).filter((r) => r.role !== "member");
  const rows = data?.rows || [];
  const supers = staff.filter((r) => r.role === "superadmin").length;
  const demo = rows.filter((r) => ["member1", "admin1", "super1"].includes(r.username || ""));

  const checks = [
    { ok: supers >= 1, t: "At least one super admin", s: `${supers} found` },
    { ok: supers >= 2, t: "A second super admin as a backup", s: supers >= 2 ? "Someone else can recover access" : "If the only super admin forgets the password, recovery needs the database" },
    { ok: demo.length === 0, t: "No demo accounts left", s: demo.length ? `Delete before launch: ${demo.map((d) => d.username).join(", ")}` : "Clean" },
    { ok: true, t: "Passwords are stored hashed", s: "PBKDF2 with a random salt. Nobody can read them, not even you." },
    { ok: true, t: "Roles checked on every request", s: "Removing a role takes effect immediately." },
  ];

  async function create() {
    setBusy(true); setErr("");
    const r = await call("/api/super/users/create", f);
    setBusy(false);
    if (!r.ok) return setErr(ERR[r.data?.error] || "Could not create the account.");
    toast(`${f.name} can now sign in`); setMode(null); setF({ name: "", email: "", username: "", role: "admin", password: "" }); reload();
  }
  async function role(r: any, to: string) {
    const res = await call("/api/super/users/role", { id: r.id, role: to });
    if (!res.ok) return toast(res.data?.error === "self" ? "You cannot change your own role." : "Could not change the role.", "err");
    setData((d) => (d ? { rows: d.rows.map((x) => (x.id === r.id ? { ...x, role: to } : x)) } : d)); toast(`${r.name} is now ${to === "member" ? "a plain member" : to === "admin" ? "an admin" : "a super admin"}`);
  }
  async function reset() {
    setBusy(true); setErr("");
    const r = await call("/api/super/users/password", { id: sel.id, password: pw });
    setBusy(false);
    if (!r.ok) return setErr("Could not set the password.");
    toast("Password changed"); setMode(null); setPw("");
  }
  const copy = (t: string) => navigator.clipboard.writeText(t).then(() => toast("Copied"), () => toast("Copy failed", "err"));

  return (
    <>
      <PageHead icon="shield" title="Team and security" sub="Who can sign in to this portal, and how well it is protected." actions={<button className="btn primary" onClick={() => { setMode("new"); setErr(""); setF({ ...f, password: gen() }); }}><Ic n="plus" s={16} />Add staff member</button>} />
      {error && <ErrorBox msg={error} retry={reload} />}
      <div className="grid-main">
        <Card title="Staff" sub="Admins manage content and members. Super admins also manage the platform." pad={false}>
          <DataTable rows={staff} loading={loading} pageSize={10} search={(r) => `${r.name} ${r.email} ${r.username || ""}`}
            empty={<Empty icon="shield" title="No staff yet" />}
            cols={[
              { key: "n", label: "Name", sort: (r) => r.name, render: (r) => <div className="person"><span className="av">{initials(r.name)}</span><div className="cell-main"><b>{r.name}{r.id === undefined ? "" : ""}</b><small>{r.email}</small></div></div> },
              { key: "r", label: "Role", render: (r) => r.email === me.email ? <Badge tone={statusTone(r.role)}>{r.role === "superadmin" ? "super admin" : r.role} (you)</Badge> : (
                <select className="mini-select" value={r.role} onChange={(e) => role(r, e.target.value)} aria-label={`Role of ${r.name}`}><option value="admin">admin</option><option value="superadmin">super admin</option><option value="member">remove staff access</option></select>) },
              { key: "j", label: "Added", cls: "hide-sm", render: (r) => <span className="muted">{dd(r.created_at)}</span> },
              { key: "a", label: "", cls: "num", render: (r) => <button className="btn ghost sm" onClick={() => { setSel(r); setMode("pw"); setPw(gen()); setErr(""); }}><Ic n="key" s={14} />Reset password</button> },
            ]} />
        </Card>
        <Card title="Security checklist">
          <ul className="todo">{checks.map((c) => <li key={c.t} className={c.ok ? "ok" : "warn"}><Ic n={c.ok ? "check" : "warn"} /><div><b>{c.t}</b><span>{c.s}</span></div></li>)}</ul>
        </Card>
      </div>

      {mode === "new" && (
        <Modal title="Add a staff member" onClose={() => setMode(null)} foot={<><button className="btn ghost" onClick={() => setMode(null)}>Cancel</button><button className="btn primary" disabled={busy || !f.name || !f.email || f.password.length < 8} onClick={create}>{busy ? "Creating…" : "Create account"}</button></>}>
          <div className="form-grid">
            <Field label="Full name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
            <Field label="Email"><input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} inputMode="email" /></Field>
            <Field label="Username (optional)" hint="Lets them sign in without typing the email."><input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} /></Field>
            <Field label="Role"><select value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option value="admin">Admin</option><option value="superadmin">Super admin</option></select></Field>
            <Field label="Temporary password" hint="Share it privately. Ask them to change it after the first sign in." wide>
              <div className="pw"><input value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} spellCheck={false} /><button type="button" onClick={() => copy(f.password)} aria-label="Copy password"><Ic n="copy" s={16} /></button><button type="button" onClick={() => setF({ ...f, password: gen() })} aria-label="Make a new password"><Ic n="refresh" s={16} /></button></div>
            </Field>
          </div>
          {err && <p className="form-err" role="alert"><Ic n="warn" s={16} />{err}</p>}
        </Modal>)}
      {mode === "pw" && sel && (
        <Modal title={`Reset password for ${sel.name}`} onClose={() => setMode(null)} small foot={<><button className="btn ghost" onClick={() => setMode(null)}>Cancel</button><button className="btn primary" disabled={busy || pw.length < 8} onClick={reset}>Set password</button></>}>
          <Field label="New password" hint="The old one stops working at once.">
            <div className="pw"><input value={pw} onChange={(e) => setPw(e.target.value)} spellCheck={false} /><button type="button" onClick={() => copy(pw)} aria-label="Copy password"><Ic n="copy" s={16} /></button><button type="button" onClick={() => setPw(gen())} aria-label="Make a new password"><Ic n="refresh" s={16} /></button></div>
          </Field>
          {err && <p className="form-err" role="alert"><Ic n="warn" s={16} />{err}</p>}
        </Modal>)}
    </>
  );
}
