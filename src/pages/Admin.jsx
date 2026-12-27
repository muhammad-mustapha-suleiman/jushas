import { useState } from "react";
import { Insights } from "./Insights.jsx";
import { SUPABASE_URL, api, json, shrink } from "../lib/api.jsx";
import { CATS } from "../lib/data.jsx";
import { box, btn, primary, Field, Select, Section } from "../components/ui.jsx";

const BLANK = { category: "sale", title: "", ptype: "", location: "", price: "", beds: "", baths: "", size: "", status: "Available", description: "" };

export function Admin({ items, setItems }) {
  const [token, setToken] = useState("");
  const [login, setLogin] = useState({ email: "", password: "" });
  const [item, setItem] = useState(BLANK);
  const [files, setFiles] = useState([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(null);
  if (!SUPABASE_URL) return <Section h1 title="Staff area">{import.meta.env.DEV ? <Insights items={items} /> : <p>Unavailable until the database is connected.</p>}</Section>;
  const run = async (job) => { setBusy(true); setNote(""); try { await job(); } catch (e) { setNote(e.message); if (e.message === "Sign in again.") setToken(""); } setBusy(false); };
  const bind = (s, set, k) => ({ className: box, value: s[k] ?? "", onChange: (e) => set({ ...s, [k]: e.target.value }) });
  const signIn = (e) => { e.preventDefault(); run(async () => {
    const d = await api("/auth/v1/token?grant_type=password", { method: "POST", headers: json, body: JSON.stringify(login) });
    setToken(d.access_token);
  }); };
  const save = (e) => { e.preventDefault(); const form = e.target; run(async () => {
    if (files.some((f) => !["image/jpeg", "image/png", "image/webp"].includes(f.type) || f.size > 8e6)) throw new Error("Use JPG, PNG or WebP photos under 8 MB.");
    const images = [];
    for (const f of files) {
      const path = `${crypto.randomUUID()}.jpg`;
      await api(`/storage/v1/object/photos/${path}`, { token, method: "POST", headers: { "Content-Type": "image/jpeg" }, body: await shrink(f) });
      images.push(`${SUPABASE_URL}/storage/v1/object/public/photos/${path}`);
    }
    const { id, created_at, ...data } = item;
    for (const k of ["price", "beds", "baths"]) data[k] = data[k] === "" || data[k] === null ? null : Number(data[k]);
    if (images.length) data.images = images;
    const [row] = await api("/rest/v1/items" + (id ? `?id=eq.${id}` : ""), { token, method: id ? "PATCH" : "POST", headers: json, body: JSON.stringify(data) });
    if (!row) throw new Error("Sign in again.");
    setItems((all) => (id ? all.map((x) => (x.id === id ? row : x)) : [row, ...all]));
    setItem(BLANK); setFiles([]); form.reset(); setNote("Saved.");
  }); };
  const remove = (p) => run(async () => {
    const gone = await api(`/rest/v1/items?id=eq.${p.id}`, { token, method: "DELETE", headers: json });
    if (!gone.length) throw new Error("Sign in again.");
    setItems((all) => all.filter((x) => x.id !== p.id));
    for (const url of p.images || []) await api(`/storage/v1/object/photos/${url.split("/").pop()}`, { token, method: "DELETE" }).catch(() => {});
  });
  return (
    <Section h1 title="Staff area">
      <p role="status">{note}</p>
      {!token ? (
        <form onSubmit={signIn} className="max-w-sm space-y-3">
          <Field label="Email"><input type="email" required {...bind(login, setLogin, "email")} /></Field>
          <Field label="Password"><input type="password" required {...bind(login, setLogin, "password")} /></Field>
          <button disabled={busy} className={btn} style={primary}>Sign in</button>
        </form>
      ) : (
        <div className="space-y-12">
          <Insights token={token} items={items} />
          <div className="grid gap-10 md:grid-cols-2">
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

