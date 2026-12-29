import { useEffect, useState } from "react";
import { api, json, SUPABASE_URL, DEMO_ON } from "../lib/api.jsx";

export const STAGES = ["New", "Contacted", "Qualified", "Inspection", "Negotiation", "Won", "Lost"];
export const card = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm";
const DAY = 864e5;
const late = (q) => q.stage === "New" && Date.now() - new Date(q.created_at) > DAY;
export const enquiriesFor = (leads, p) => leads.filter((q) => q.property?.endsWith(`(ref ${p.id})`)).length;
const DEMO = Array.from({ length: 48 }, (_, i) => ({ id: i + 1, name: `Example client ${i + 1}`, contact: "No number", message: "", property: i % 3 ? "" : `Family duplex (ref ${1 + (i % 4)})`, kind: ["Property rental", "Property rental", "Property purchase", "Land", "Inspection request"][i % 5], stage: STAGES[(i * 3) % 7], created_at: new Date(Date.now() - ((i * i) % 170 + 0.2) * DAY).toISOString() }));

// The database returns at most 1000 rows per request, so read page by page.
async function readAll(path, token) {
  let rows = [];
  for (let offset = 0; ; offset += 1000) {
    const page = await api(`${path}&limit=1000&offset=${offset}`, { token });
    rows = rows.concat(page);
    if (page.length < 1000) return rows;
  }
}

export function useLeads(token) {
  const [leads, setLeads] = useState(SUPABASE_URL ? [] : DEMO_ON ? DEMO : []);
  const [scores, setScores] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!SUPABASE_URL || !token) return;
    readAll("/rest/v1/enquiries?select=*&order=id.desc", token).then(setLeads).catch((e) => setError(e.message));
    readAll("/rest/v1/feedback?select=score,created_at&order=id.desc", token).then(setScores).catch((e) => setError(e.message));
  }, [token]);
  const move = async (q, stage) => {
    try {
      if (SUPABASE_URL) await api(`/rest/v1/enquiries?id=eq.${q.id}`, { token, method: "PATCH", headers: json, body: JSON.stringify({ stage }) });
      setLeads((all) => all.map((x) => (x.id === q.id ? { ...x, stage } : x)));
      setError("");
    } catch (e) { setError(e.message); }
  };
  return { leads, scores, error, move };
}

const Bars = ({ title, rows }) => (
  <section className={card}>
    <h2 className="mb-3 text-xl">{title}</h2>
    {!rows.some((r) => r[1]) && <p className="text-sm text-slate-600">No data in this period.</p>}
    {rows.map(([k, n]) => (
      <div key={k} className="mb-2 text-sm">
        <div className="flex justify-between gap-3"><span>{k}</span><b>{n}</b></div>
        <div className="h-2 rounded bg-slate-100"><div className="h-2 rounded bg-[#10224D]" style={{ width: `${(n / Math.max(1, ...rows.map((r) => r[1]))) * 100}%` }} /></div>
      </div>
    ))}
  </section>
);

function Trend({ leads }) {
  const months = [5, 4, 3, 2, 1, 0].map((back) => {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - back);
    const m = leads.filter((q) => new Date(q.created_at).getMonth() === d.getMonth() && new Date(q.created_at).getFullYear() === d.getFullYear());
    return [d.toLocaleString("en", { month: "short" }), m.length, m.filter((q) => q.stage === "Won").length];
  });
  const max = Math.max(1, ...months.map((m) => m[1]));
  return (
    <section className={card + " lg:col-span-2"}>
      <h2 className="text-xl">Enquiries and wins, last 6 months</h2>
      <p className="text-sm text-slate-600"><span className="text-[#10224D]">■</span> Enquiries <span className="ml-3 text-[#B8860B]">■</span> Of those, now won</p>
      <div className="mt-3 flex h-44 items-end gap-3">
        {months.map(([label, all, won]) => (
          <div key={label} className="flex h-full flex-1 flex-col justify-end text-center text-xs" role="img" aria-label={`${label}: ${all} enquiries, ${won} won`}>
            <b>{all}</b>
            <div className="flex items-end justify-center gap-1" style={{ height: `${(all / max) * 75}%` }}>
              <div className="h-full w-1/3 rounded-t bg-[#10224D]" />
              <div className="w-1/3 rounded-t bg-[#D5AA4C]" style={{ height: `${all ? (won / all) * 100 : 0}%` }} />
            </div>
            <span className="mt-1">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Dashboard({ leads, scores, items, openFollowups }) {
  const [days, setDays] = useState(30);
  const between = (rows, from, to) => rows.filter((r) => { const age = (Date.now() - new Date(r.created_at)) / DAY; return age >= from && age < to; });
  const now = between(leads, 0, days), before = between(leads, days, days * 2);
  const won = (r) => r.filter((q) => q.stage === "Won").length;
  const closed = now.filter((q) => q.stage === "Won" || q.stage === "Lost").length;
  const overdue = leads.filter(late).length;
  const rated = between(scores, 0, days);
  const change = (a, b) => (b ? `${a >= b ? "▲" : "▼"} ${Math.abs(Math.round(((a - b) / b) * 100))}% vs previous ${days} days` : "No earlier data to compare");
  const live = items.filter((p) => !["Sold", "Let", "Unavailable"].includes(p.status)).length;
  const kinds = Object.entries(now.reduce((a, q) => ({ ...a, [q.kind]: (a[q.kind] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const top = items.map((p) => [p.title, enquiriesFor(now, p)]).filter((r) => r[1]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const kpis = [
    ["Enquiries", now.length, change(now.length, before.length)],
    ["Won", won(now), closed ? `${won(now)} of ${closed} closed enquiries` : "No closed enquiries yet"],
    ["Overdue replies", overdue, "New for over 24 hours, any period"],
    ["Active listings", live, rated.length ? `Client rating ${(rated.reduce((a, s) => a + s.score, 0) / rated.length).toFixed(1)}/5 (${rated.length})` : "No client ratings yet"],
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">Counts website form enquiries only, not phone calls or direct WhatsApp chats.</p>
        <button type="button" className="rounded-lg border bg-white p-2 text-sm font-semibold" onClick={(e) => { const b = e.currentTarget; navigator.clipboard.writeText(`${location.origin}${location.pathname}#/feedback`).then(() => { b.textContent = "Link copied"; }, () => { b.textContent = "Copy failed: use /#/feedback"; }); }}>Copy client rating link</button><select aria-label="Period" className="rounded-lg border bg-white p-2" value={days} onChange={(e) => setDays(+e.target.value)}>{[7, 30, 90].map((d) => <option key={d} value={d}>Last {d} days</option>)}</select></div>
      <div className="fields !items-stretch">
        {kpis.map(([k, v, note], i) => <div key={k} className={card + (i === 2 && v ? " !border-red-300" : "")}><p className="text-sm font-semibold text-slate-600">{k}</p><p className="text-3xl font-bold tabular-nums">{v}</p><p className="text-xs text-slate-600">{note}</p></div>)}
      </div>
      {overdue > 0 && <button onClick={openFollowups} className="w-full rounded-2xl bg-[#10224D] p-4 text-left text-white"><b className="text-[#D5AA4C]">Needs attention:</b> {overdue} {overdue === 1 ? "enquiry is" : "enquiries are"} waiting for a first reply. Open follow-ups →</button>}
      <div className="grid gap-4 lg:grid-cols-3">
        <Trend leads={leads} />
        <Bars title="Pipeline by current stage" rows={STAGES.map((s) => [s, now.filter((q) => q.stage === s).length])} />
        <Bars title="What clients ask for" rows={kinds} />
        <Bars title="Most enquired properties" rows={top} />
      </div>
    </div>
  );
}

export function FollowUps({ leads, move, search, canMove }) {
  const [stage, setStage] = useState("");
  const rows = leads.filter((q) => (!stage || q.stage === stage) && `${q.name} ${q.contact} ${q.property} ${q.kind}`.toLowerCase().includes(search)).sort((a, b) => late(b) - late(a));
  const csv = () => {
    const cols = ["created_at", "name", "contact", "kind", "property", "message", "stage"];
    const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([[cols, ...rows.map((r) => cols.map((c) => r[c]))].map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    a.download = "enquiries.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap justify-between gap-2">
        <select aria-label="Filter by stage" className="rounded-lg border bg-white p-2" value={stage} onChange={(e) => setStage(e.target.value)}><option value="">All stages</option>{STAGES.map((s) => <option key={s}>{s}</option>)}</select>
        <button className="min-h-11 rounded-lg border bg-white px-4 font-semibold" onClick={csv}>Download CSV</button>
      </div>
      {!rows.length && <p className={card}>No enquiries match.</p>}
      {rows.map((q) => (
        <div key={q.id} className={card + " flex flex-wrap items-center justify-between gap-3"}>
          <div className="min-w-0">
            <p className="font-bold">{q.name} {late(q) && <span className="ml-1 rounded-full bg-red-100 px-2 text-xs text-red-800">Overdue</span>}</p>
            <p className="text-sm text-slate-600">{q.kind} · {new Date(q.created_at).toLocaleDateString("en-NG")}</p>
            <p className="break-words text-sm">{q.property} {q.message}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a className="rounded-lg border px-4 py-2 font-semibold" href={`tel:${q.contact.replace(/[^\d+]/g, "")}`}>{q.contact}</a>
            <select disabled={!canMove} aria-label={`Stage for ${q.name}`} className="rounded-lg border p-2" value={q.stage} onChange={(e) => move(q, e.target.value)}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select>
          </div>
        </div>
      ))}
    </div>
  );
}
