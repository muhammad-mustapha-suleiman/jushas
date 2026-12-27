import { useState } from "react";
import { Insights } from "./Insights.jsx";
import { SUPABASE_URL, api, json, shrink } from "../lib/api.jsx";
import { CATS } from "../lib/data.jsx";
import { box, btn, primary, Field, Select, Section } from "../components/ui.jsx";

const BLANK = { category: "sale", title: "", ptype: "", location: "", price: "", beds: "", baths: "", size: "", status: "Available", description: "" };

export function Admin({ items, setItems }) {
  const [token, setToken] = useState(() => { const t = sessionStorage.getItem("staff") || ""; return t === "demo" && !import.meta.env.DEV ? "" : t; });
  const [tab, setTab] = useState("listings");
  const demo = import.meta.env.DEV && !SUPABASE_URL;
  const keep = (t) => { t ? sessionStorage.setItem("staff", t) : sessionStorage.removeItem("staff"); setToken(t); };
  const [login, setLogin] = useState({ email: "", password: "" });
  const [item, setItem] = useState(BLANK);
  const [files, setFiles] = useState([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(null);
  const run = async (job) => { setBusy(true); setNote(""); try { await job(); } catch (e) { setNote(e.message); if (e.message === "Sign in again.") keep(""); } setBusy(false); };
  const bind = (s, set, k) => ({ className: box, value: s[k] ?? "", onChange: (e) => set({ ...s, [k]: e.target.value }) });
  const signIn = (e) => { e.preventDefault(); run(async () => {
    if (!SUPABASE_URL) throw new Error("Staff sign-in is not switched on yet. Connect Supabase first.");
    const d = await api("/auth/v1/token?grant_type=password", { method: "POST", headers: json, body: JSON.stringify(login) });
    keep(d.access_token);
  }); };
  const save = (e) => { e.preventDefault(); const form = e.target; run(async () => {
    if (files.some((f) => !["image/jpeg", "image/png", "image/webp"].includes(f.type) || f.size > 8e6)) throw new Error("Use JPG, PNG or WebP photos under 8 MB.");
    const images = demo ? files.map((f) => URL.createObjectURL(f)) : [];
    for (const f of demo ? [] : files) {
      const path = `${crypto.randomUUID()}.jpg`;
      await api(`/storage/v1/object/photos/${path}`, { token, method: "POST", headers: { "Content-Type": "image/jpeg" }, body: await shrink(f) });
      images.push(`${SUPABASE_URL}/storage/v1/object/public/photos/${path}`);
    }
    const { id, created_at, ...data } = item;
    for (const k of ["price", "beds", "baths"]) data[k] = data[k] === "" || data[k] === null ? null : Number(data[k]);
    if (images.length) data.images = images;
    const [row] = demo ? [{ ...data, id: id || Date.now(), images: data.images || [] }] : await api("/rest/v1/items" + (id ? `?id=eq.${id}` : ""), { token, method: id ? "PATCH" : "POST", headers: json, body: JSON.stringify(data) });
    if (!row) throw new Error("Sign in again.");
    setItems((all) => (id ? all.map((x) => (x.id === id ? row : x)) : [row, ...all]));
    setItem(BLANK); setFiles([]); form.reset(); setNote("Saved.");
  }); };
  const remove = (p) => run(async () => {
    const gone = demo ? [p] : await api(`/rest/v1/items?id=eq.${p.id}`, { token, method: "DELETE", headers: json });
    if (!gone.length) throw new Error("Sign in again.");
    setItems((all) => all.filter((x) => x.id !== p.id));
    for (const url of demo ? [] : p.images || []) await api(`/storage/v1/object/photos/${url.split("/").pop()}`, { token, method: "DELETE" }).catch(() => {});
  });
  return (
    <Section h1 title="Staff area">
      <p role="status">{note}</p>
      {!token ? (
        <form onSubmit={signIn} className="max-w-sm space-y-3">
          <Field label="Email"><input type="email" required {...bind(login, setLogin, "email")} /></Field>
          <Field label="Password"><input type="password" required {...bind(login, setLogin, "password")} /></Field>
          <button disabled={busy} className={btn} style={primary}>Sign in</button>
          {demo && <button type="button" className="block underline" onClick={() => keep("demo")}>Preview without sign-in (your computer only)</button>}
        </form>
      ) : (
        <div className="space-y-12">
          <div className="flex flex-wrap gap-2">
            {[["listings", "Add or remove properties"], ["insights", "Dashboard"]].map(([k, t]) => <button key={k} aria-pressed={tab === k} className={btn + " border"} style={tab === k ? primary : undefined} onClick={() => setTab(k)}>{t}</button>)}
            <button className="ml-auto p-2 underline" onClick={() => keep("")}>Sign out</button>
          </div>
          {demo && <p className="border border-amber-500 p-3">Preview mode: changes are lost when you reload.</p>}
          {tab === "insights" && <Insights token={token} items={items} />}
          <div className={tab === "listings" ? "grid gap-10 md:grid-cols-2" : "hidden"}>
          <form onSubmit={save} className="space-y-3">
            <Select label="Category" value={item.category} onChange={(v) => setItem({ ...item, category: v })} options={Object.entries(CATS)} />
            <Select label="Availability" value={item.status} onChange={(v) => setItem({ ...item, status: v })} options={["Available", "Under offer", "Sold", "Let"].map((v) => [v, v])} />
            {[["title", "Title"], ["ptype", "Property type"], ["location", "Location"], ["price", "Price in naira"], ["beds", "Bedrooms"], ["baths", "Bathrooms"], ["size", "Size"]].map(([k, t]) => (
              <Field key={k} label={t}><input type={["price", "beds", "baths"].includes(k) ? "number" : "text"} min="0" required={["title", "ptype", "location"].includes(k)} {...bind(item, setItem, k)} /></Field>
            ))}
            <Field label="Description"><textarea rows={4} {...bind(item, setItem, "description")} /></Field>
            <Field label={item.id ? "New photos (replace the current ones)" : "Photos"}><input type="file" multiple required={!item.id} accept="image/jpeg,image/png,image/webp" onChange={(e) => setFiles([...e.target.files])} /></Field>
            <button disabled={busy} className={btn} style={primary}>{busy ? "Please wait" : item.id ? "Save changes" : "Add property"}</button>
            {item.id && <button type="button" className={btn} onClick={() => setItem(BLANK)}>Cancel</button>}
          </form>
          <div>
            {items.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-2 border-b py-2">
                <p className="flex-1">{p.title} · {p.status}</p>
                <button className="p-2 underline" onClick={() => setItem(p)}>Edit</button>
                <button disabled={busy} className="p-2 text-red-700 underline" onClick={() => (removing === p.id ? remove(p) : setRemoving(p.id))}>{removing === p.id ? "Confirm delete" : "Delete"}</button>
              </div>
            ))}
          </div>
        </div>
        </div>
      )}
    </Section>
  );
}

