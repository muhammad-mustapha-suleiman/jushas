import { useEffect, useState } from "react";
import { Login } from "./Login.jsx";
import { Team } from "./Team.jsx";
import LOGO from "../assets/logo.jpg";
import { ConfirmModal } from "../components/ConfirmModal.jsx";
import { FaHouse, FaPlus, FaRightFromBracket, FaUserShield } from "react-icons/fa6";
import { SUPABASE_URL, DEMO_ON, api, json, shrink } from "../lib/api.jsx";
import { BADGES, NAME } from "../lib/data.jsx";
import { box, btn, primary, money, Field, Select, card } from "../components/ui.jsx";

const TYPES = ["Detached duplex", "Semi-detached duplex", "Terrace house", "Bungalow", "Apartment", "Villa", "House", "Land", "Office", "Shop", "Warehouse", "Plaza", "Service apartment", "Farmland", "Event hall"];
const STATUS = ["Available", "Reserved", "Under offer", "Sold", "Let", "Unavailable"];
const STEPS = ["Details", "Location", "Price", "Photos"];
const BLANK = { category: "sale", title: "", ptype: "", location: "", price: "", beds: "", baths: "", size: "", status: "Available", description: "" };

export function Admin({ items, setItems }) {
  const [token, setToken] = useState(() => { const t = sessionStorage.getItem("staff") || ""; return t === "demo" && !DEMO_ON ? "" : t; });
  const [me, setMe] = useState(null);
  const [denied, setDenied] = useState("");
  const [tab, setTab] = useState("properties");
  const [step, setStep] = useState(0);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [only, setOnly] = useState("");
  // The database enforces these permissions; this only decides what to show.
  useEffect(() => {
    if (!token) return setMe(null);
    if (demo) return setMe({ is_admin: true, perms: [] });
    const out = (why) => { setDenied(why); keep(""); };
    try {
      const id = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).sub;
      api(`/rest/v1/staff?select=*&user_id=eq.${id}`, { token }).then(([row]) => (row?.active ? setMe(row) : out("This account does not have staff access."))).catch((e) => out(e.message));
    } catch { out("Sign in again."); }
  }, [token, tab]);
  const demo = DEMO_ON && !SUPABASE_URL;
  const keep = (t) => { t ? sessionStorage.setItem("staff", t) : sessionStorage.removeItem("staff"); setToken(t); };
  const [item, setItem] = useState(BLANK);
  const [files, setFiles] = useState([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [renaming, setRenaming] = useState(null);
  const run = async (job) => { setBusy(true); setNote(""); try { await job(); } catch (e) { setNote(e.message); if (e.message === "Sign in again.") keep(""); } setBusy(false); };
  const bind = (s, set, k) => ({ className: box, value: s[k] ?? "", onChange: (e) => set({ ...s, [k]: e.target.value }) });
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
    if (!row) throw new Error("You don't have permission to do that.");
    setItems((all) => (id ? all.map((x) => (x.id === id ? row : x)) : [row, ...all]));
    setItem(BLANK); setFiles([]); form.reset(); setStep(0); setTab("properties"); setNote("Property saved.");
  }); };
  const remove = (p) => run(async () => {
    const gone = demo ? [p] : await api(`/rest/v1/items?id=eq.${p.id}`, { token, method: "DELETE", headers: json });
    if (!gone.length) throw new Error("You don't have permission to do that.");
    setItems((all) => all.filter((x) => x.id !== p.id));
    for (const url of demo ? [] : p.images || []) await api(`/storage/v1/object/photos/${url.split("/").pop()}`, { token, method: "DELETE" }).catch(() => {});
  });
  const rename = (e) => { e.preventDefault(); run(async () => {
    const title = renaming.title.trim();
    if (!title) throw new Error("Enter a title.");
    const rows = demo ? [renaming] : await api(`/rest/v1/items?id=eq.${renaming.id}`, { token, method: "PATCH", headers: json, body: JSON.stringify({ title }) });
    if (!rows.length) throw new Error("You don't have permission to do that.");
    setItems((all) => all.map((x) => (x.id === renaming.id ? { ...x, title } : x)));
    setRenaming(null); setNote("Property renamed.");
  }); };
  const edit = (p) => { setItem(p); setFiles([]); setStep(0); setTab("add"); };
  const next = (e) => { if ([...e.currentTarget.form.querySelectorAll(`[data-step="${step}"] :is(input,select,textarea)`)].every((x) => x.reportValidity())) setStep(step + 1); };
  const input = (k, label, props) => <Field label={label}><input {...props} {...bind(item, setItem, k)} /></Field>;
  if (!token) return <Login demo={demo} message={denied} onToken={(t) => { setDenied(""); keep(t); }} />;
  if (!me) return <p className="p-8" role="status">Checking your access…</p>;
  const can = (p) => me.is_admin || me.perms.includes(p);
  const view = tab === "add" && !can("listings") || tab === "team" && !me.is_admin ? "properties" : tab;
  const nav = [["properties", "Properties", FaHouse], ["add", "Add property", FaPlus], ["team", "Staff access", FaUserShield]]
    .filter(([k]) => ({ properties: true, add: can("listings"), team: me.is_admin }[k]));
  const listed = items.filter((p) => (!only || p.status === only) && `${p.title} ${p.location} ${p.ptype} ${p.id}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#10224D] md:pl-56">
      <header className="sticky top-0 z-20 text-white md:fixed md:inset-y-0 md:left-0 md:w-56" onKeyDown={(e) => e.key === "Escape" && setMenu(false)}>
        <div className="flex items-center justify-between bg-[#10224D] px-4 py-2 md:hidden">
          <img src={LOGO} alt={NAME} className="h-11 rounded-lg bg-white px-2 py-1" />
          <button type="button" className="grid h-11 w-11 place-items-center" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} aria-controls="staff-menu" onClick={() => setMenu(!menu)}>
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={menu ? "M6 6l12 12M18 6L6 18" : "M3 6h18M3 12h18M3 18h18"} /></svg>
          </button>
        </div>
        <nav id="staff-menu" aria-label="Staff" className={`${menu ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1 bg-[#10224D] p-3 shadow-xl md:static md:flex md:h-full md:shadow-none`}>
        <img src={LOGO} alt={NAME} className="mb-4 hidden w-full rounded-xl bg-white p-2 md:block" />
        {nav.map(([k, t, Icon]) => <button key={k} aria-current={view === k ? "page" : undefined} onClick={() => { if (k === "add") { setItem(BLANK); setFiles([]); setStep(0); } setTab(k); setNote(""); setMenu(false); }} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold ${view === k ? "bg-[#D5AA4C] text-[#10224D]" : ""}`}><Icon aria-hidden="true" />{t}</button>)}
        <a href="#/" className="px-3 py-3 text-sm md:mt-auto">View website</a>
        <button onClick={() => keep("")} className="flex min-h-11 items-center gap-3 px-3 text-sm"><FaRightFromBracket aria-hidden="true" />Sign out</button>
        </nav>
      </header>
      <div className="mx-auto max-w-6xl space-y-4 p-4 md:p-6">
        <h1 className="text-3xl">{{ properties: "Properties", add: item.id ? "Edit property" : "Add property", team: "Staff access" }[view]}</h1>
        {demo && <p className="rounded-lg border border-amber-500 bg-amber-50 p-2 text-sm">Preview mode. Changes are lost on reload.</p>}
        <p role="status" className="font-semibold">{note}</p>
        {view === "properties" && <input type="search" aria-label="Search" placeholder="Search title, location, type or ID" className={box} value={search} onChange={(e) => setSearch(e.target.value)} />}
        {view === "team" && me.is_admin && <Team token={token} />}
        {view === "properties" && (<>
          <select aria-label="Filter by availability" className="rounded-lg border bg-white p-2" value={only} onChange={(e) => setOnly(e.target.value)}><option value="">All statuses</option>{[...new Set(items.map((p) => p.status))].map((v) => <option key={v}>{v}</option>)}</select>
          {!listed.length && <p className={card}>No properties match.</p>}
          <div className="cards !gap-4">
            {listed.map((p) => (
              <article key={p.id} className={card + " !p-0 overflow-hidden"}>
                <img src={p.images?.[0]} alt="" className="h-40 w-full object-cover" />
                <div className="space-y-1 p-4">
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold">{p.status} · {BADGES[p.category]}</span>
                  {renaming?.id === p.id ? (
                    <form onSubmit={rename} onKeyDown={(e) => e.key === "Escape" && setRenaming(null)} className="space-y-2">
                      <input autoFocus required aria-label="New title" className={box} value={renaming.title} onChange={(e) => setRenaming({ ...renaming, title: e.target.value })} />
                      <div className="flex gap-2">
                        <button disabled={busy} className="min-h-11 flex-1 rounded-lg bg-[#10224D] font-semibold text-white">{busy ? "Please wait" : "Save name"}</button>
                        <button type="button" className="min-h-11 flex-1 rounded-lg border" onClick={() => setRenaming(null)}>Cancel</button>
                      </div>
                    </form>
                  ) : <h2 className="text-xl">{p.title}</h2>}
                  <p className="text-sm text-slate-600">{p.location} · {p.ptype}</p>
                  <p className="font-bold">{p.price ? money(p.price) : "No price set"}</p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <a className="flex min-h-11 flex-1 items-center justify-center rounded-lg border px-3" href={`#/property/${p.id}`}>View</a>
                    {can("listings") && <button className="min-h-11 flex-1 rounded-lg border px-3" onClick={() => { setNote(""); setRenaming({ id: p.id, title: p.title }); }}>Rename</button>}
                    {can("listings") && <button className="min-h-11 flex-1 rounded-lg border px-3" onClick={() => edit(p)}>Edit</button>}
                    {can("delete") && <button disabled={busy} className="min-h-11 flex-1 rounded-lg border border-red-300 px-3 text-red-700" onClick={() => { setNote(""); setRemoving(p); }}>Delete</button>}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>)}
        {removing && <ConfirmModal title="Delete property?" message={`"${removing.title}" and its photos will be removed. This cannot be undone.`} action="Delete" busy={busy} onCancel={() => setRemoving(null)} onConfirm={async () => { await remove(removing); setRemoving(null); }} />}
        <form onSubmit={save} onKeyDown={(e) => { if (e.key === "Enter" && step < 3 && e.target.tagName === "INPUT") e.preventDefault(); }} className={view === "add" ? card + " max-w-2xl space-y-4" : "hidden"}>
          <ol className="flex flex-wrap gap-2 text-xs font-bold">{STEPS.map((t, i) => <li key={t} aria-current={i === step ? "step" : undefined} className={`min-w-[5rem] flex-1 border-t-4 pt-1 ${i <= step ? "border-[#D5AA4C]" : "border-slate-200 text-slate-500"}`}>{i + 1}. {t}</li>)}</ol>
          <div data-step="0" className={step === 0 ? "space-y-3" : "hidden"}>
            <Select label="Listing category" value={item.category} onChange={(v) => setItem({ ...item, category: v })} options={Object.entries(BADGES)} />
            <Field label="Property type"><select required {...bind(item, setItem, "ptype")}><option value="">Choose a type</option>{[...new Set([...TYPES, item.ptype].filter(Boolean))].map((v) => <option key={v}>{v}</option>)}</select></Field>
            {input("title", "Listing title", { required: view === "add" })}
            <Field label="Description"><textarea rows={4} {...bind(item, setItem, "description")} /></Field>
          </div>
          <div data-step="1" className={step === 1 ? "space-y-3" : "hidden"}>{input("location", "Area, town and state", { required: view === "add" })}</div>
          <div data-step="2" className={step === 2 ? "grid gap-3 sm:grid-cols-2" : "hidden"}>
            {input("price", item.category === "rent" ? "Rent per year (₦)" : "Price (₦)", { type: "number", min: 0 })}
            <Select label="Availability" value={item.status} onChange={(v) => setItem({ ...item, status: v })} options={[...new Set([...STATUS, item.status])].map((v) => [v, v])} />
            {input("beds", "Bedrooms", { type: "number", min: 0 })}
            {input("baths", "Bathrooms", { type: "number", min: 0 })}
            {input("size", "Size with unit, e.g. 600 sqm", {})}
          </div>
          <div data-step="3" className={step === 3 ? "space-y-3" : "hidden"}>
            <Field label={item.id ? "New photos (replace the current ones)" : "Photos"}><input type="file" multiple accept="image/jpeg,image/png,image/webp" required={view === "add" && !item.id} onChange={(e) => setFiles([...e.target.files])} /></Field>
            <div className="grid grid-cols-3 gap-2">{files.map((f, i) => <button type="button" key={f.name + i} onClick={() => setFiles([f, ...files.filter((x) => x !== f)])}><img src={URL.createObjectURL(f)} alt={f.name} className="h-24 w-full rounded-lg object-cover" /><span className="text-xs">{i ? "Make cover" : "Cover photo"}</span></button>)}</div>
          </div>
          <div className="flex justify-between gap-2">
            <button type="button" className={btn + " border"} onClick={() => (step ? setStep(step - 1) : setTab("properties"))}>{step ? "Back" : "Cancel"}</button>
            {step < 3 ? <button key="next" type="button" className={btn} style={primary} onClick={next}>Next</button> : <button key="save" disabled={busy} className={btn} style={primary}>{busy ? "Please wait" : item.id ? "Save changes" : "Publish property"}</button>}
          </div>
        </form>
      </div>
    </div>
  );
}
