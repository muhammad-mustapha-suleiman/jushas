import { useEffect, useState } from "react";
import { api, json, SUPABASE_URL } from "../lib/api.jsx";
import { ConfirmModal } from "../components/ConfirmModal.jsx";
import { card } from "./Insights.jsx";

const PERMS = [["view_enquiries", "See dashboard and client details"], ["update_enquiries", "Update follow-up stages"], ["listings", "Add and edit properties"], ["delete", "Delete properties"]];
const BLANK = { name: "", email: "", perms: ["view_enquiries"] };

const Checks = ({ value, onChange }) => (
  <div className="grid gap-1 sm:grid-cols-2">
    {PERMS.map(([k, t]) => <label key={k} className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={value.includes(k)} onChange={(e) => onChange(e.target.checked ? [...value, k] : value.filter((x) => x !== k))} />{t}</label>)}
  </div>
);

export function Team({ token }) {
  const [staff, setStaff] = useState(SUPABASE_URL ? [] : [{ user_id: "1", name: "Example staff", email: "staff@example.com", perms: ["view_enquiries"], active: true }]);
  const [form, setForm] = useState(BLANK);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [revoking, setRevoking] = useState(null);
  const [resetting, setResetting] = useState(null);
  const [link, setLink] = useState(null);
  const reset = async () => {
    setBusy(true); setNote("");
    try {
      let url = "Preview only: no real link";
      if (SUPABASE_URL) {
        const res = await fetch("/.netlify/functions/invite", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify({ reset: resetting.user_id }) });
        const out = await res.json().catch(() => null);
        if (!res.ok || !out?.link) throw new Error(out?.message || "Password links only work on the Netlify site or with netlify dev.");
        url = out.link;
      }
      setLink({ id: resetting.user_id, url });
    } catch (e) { setNote(e.message); }
    setResetting(null); setBusy(false);
  };
  const load = () => SUPABASE_URL && api("/rest/v1/staff?select=*&order=name", { token }).then(setStaff).catch((e) => setNote(e.message));
  useEffect(() => { load(); }, [token]);
  const change = async (s, patch) => {
    setNote("");
    try {
      if (SUPABASE_URL) {
        const rows = await api(`/rest/v1/staff?user_id=eq.${s.user_id}`, { token, method: "PATCH", headers: json, body: JSON.stringify(patch) });
        if (!rows.length) throw new Error("You don't have permission to do that.");
      }
      setStaff((all) => all.map((x) => (x.user_id === s.user_id ? { ...x, ...patch } : x)));
      setNote("Access updated.");
    } catch (e) { setNote(e.message); }
  };
  const send = async (e) => {
    e.preventDefault(); setBusy(true); setNote("");
    try {
      if (!SUPABASE_URL) setStaff((all) => [...all, { ...form, user_id: String(Date.now()), active: true }]);
      else {
        const res = await fetch("/.netlify/functions/invite", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(form) });
        const out = await res.json().catch(() => null);
        if (!res.ok || !out) throw new Error(out?.message || "Invitations only work on the Netlify site or with netlify dev.");
        await load();
      }
      setForm(BLANK); setNote(SUPABASE_URL ? "Invitation sent." : "Preview only: no email sent.");
    } catch (err) { setNote(err.message); }
    setBusy(false);
  };
  return (
    <div className="max-w-2xl space-y-4">
      <p role="status" className="font-semibold">{note}</p>
      <form onSubmit={send} className={card + " space-y-3"}>
        <h2 className="font-bold">Invite a staff member</h2>
        <input aria-label="Full name" placeholder="Full name" required className="w-full rounded-lg border p-3" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input aria-label="Email" placeholder="Email" type="email" required className="w-full rounded-lg border p-3" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Checks value={form.perms} onChange={(perms) => setForm({ ...form, perms })} />
        <button disabled={busy} className="min-h-11 rounded-lg bg-[#10224D] px-5 font-semibold text-white">{busy ? "Sending" : "Send invitation"}</button>
      </form>
      {staff.filter((s) => !s.is_admin).map((s) => (
        <section key={s.user_id} className={card}>
          <h3 className="font-bold">{s.name} {!s.active && <span className="rounded-full bg-red-100 px-2 text-xs text-red-800">Access revoked</span>}</h3>
          <p className="break-all text-sm text-slate-600">{s.email}</p>
          {s.active && <Checks value={s.perms} onChange={(perms) => change(s, { perms })} />}
          {s.active && <button className="mr-2 mt-2 min-h-11 rounded-lg border px-4 font-semibold" onClick={() => setResetting(s)}>Reset password</button>}
          {s.active && link?.id === s.user_id && (
            <div className="mt-2 space-y-2 rounded-lg bg-amber-50 p-3 text-sm">
              <p>Send this link privately to {s.name} only. It works once and expires.</p>
              <input readOnly aria-label="Password link" className="w-full rounded border p-2" value={link.url} onFocus={(e) => e.target.select()} />
              <button className="min-h-11 rounded-lg border bg-white px-4 font-semibold" onClick={() => navigator.clipboard.writeText(link.url).then(() => setNote("Link copied."), () => setNote("Select the link and copy it."))}>Copy link</button>
            </div>
          )}
          <button className={`mt-2 min-h-11 rounded-lg border px-4 font-semibold ${s.active ? "text-red-700" : ""}`} onClick={() => (s.active ? setRevoking(s) : change(s, { active: true }))}>{s.active ? "Revoke access" : "Restore access"}</button>
        </section>
      ))}
      {resetting && <ConfirmModal title="Reset password?" message={`This creates a one-time link for ${resetting.name} to set a new password.`} action="Create link" busy={busy} onCancel={() => setResetting(null)} onConfirm={reset} />}
      {revoking && <ConfirmModal title="Revoke access?" message={`${revoking.name} will no longer be able to see or change staff data.`} action="Revoke" onCancel={() => setRevoking(null)} onConfirm={() => { change(revoking, { active: false }); setRevoking(null); }} />}
    </div>
  );
}
