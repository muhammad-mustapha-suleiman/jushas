import { useEffect, useState } from "react";
import { api, json, SUPABASE_URL } from "../lib/api.jsx";

const STAGES = ["New", "Contacted", "Inspection", "Won", "Lost"];
const ago = (h) => new Date(Date.now() - h * 36e5).toISOString();
const DEMO = [["Inspection request", "New", 30], ["Property rental", "Contacted", 50], ["Land", "Won", 200], ["Property purchase", "Inspection", 90], ["Property rental", "New", 3]]
  .map(([kind, stage, h], id) => ({ id, kind, stage, created_at: ago(h), name: `Example client ${id + 1}`, contact: "No number", message: "", property: "" }));
const tally = (rows, key) => Object.entries(rows.reduce((a, r) => (r[key] ? { ...a, [r[key]]: (a[r[key]] || 0) + 1 } : a), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
const late = (q) => q.stage === "New" && Date.now() - new Date(q.created_at) > 864e5;

function csv(rows) {
  const cols = ["created_at", "name", "contact", "kind", "property", "message", "stage"];
  // Leading =+-@ is neutralised so a spreadsheet will not run it as a formula.
  const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([[cols, ...rows.map((r) => cols.map((c) => r[c]))].map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  a.download = "enquiries.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}

const Bars = ({ title, data }) => (
  <div>
    <h3 className="mb-2 font-semibold">{title}</h3>
    {!data.length && <p className="text-slate-600">Nothing to show yet.</p>}
    {data.map(([k, n]) => (
      <div key={k} className="mb-2 text-sm">
        <div className="flex justify-between gap-3"><span>{k}</span><b>{n}</b></div>
        <div className="h-2 bg-slate-200"><div className="h-2 bg-[#0C1E4A]" style={{ width: `${(n / data[0][1]) * 100}%` }} /></div>
      </div>
    ))}
  </div>
);

export function Insights({ token, items }) {
  const [leads, setLeads] = useState(SUPABASE_URL ? [] : DEMO);
  const [scores, setScores] = useState([]);
  const [days, setDays] = useState(30);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (!SUPABASE_URL) return;
    api("/rest/v1/enquiries?select=*&order=id.desc&limit=1000", { token }).then(setLeads).catch((e) => setNote(e.message));
    api("/rest/v1/feedback?select=score,created_at&order=id.desc&limit=1000", { token }).then(setScores).catch((e) => setNote(e.message));
  }, [token]);
  const move = async (q, stage) => {
    try {
      if (SUPABASE_URL) await api(`/rest/v1/enquiries?id=eq.${q.id}`, { token, method: "PATCH", headers: json, body: JSON.stringify({ stage }) });
      setLeads((all) => all.map((x) => (x.id === q.id ? { ...x, stage } : x)));
    } catch (e) { setNote(e.message); }
  };
  const since = ago(days * 24);
  const recent = leads.filter((q) => new Date(q.created_at) >= new Date(since));
  const rated = scores.filter((s) => new Date(s.created_at) >= new Date(since));
  const done = recent.filter((q) => ["Won", "Lost"].includes(q.stage));
  const kpis = [
    ["Enquiries", recent.length],
    ["Waiting over 24 hours", leads.filter(late).length],
    ["Closed deals won", done.length ? `${Math.round((done.filter((q) => q.stage === "Won").length / done.length) * 100)}%` : "No data"],
    ["Client rating out of 5", rated.length ? `${(rated.reduce((a, s) => a + s.score, 0) / rated.length).toFixed(1)} (${rated.length})` : "No data"],
  ];
  return (
    <div className="space-y-8">
      {!SUPABASE_URL && <p className="border border-amber-500 p-3">Example data, shown only in development.</p>}
      <p role="status">{note}</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label>Period <select className="ml-2 border p-2" value={days} onChange={(e) => setDays(+e.target.value)}>{[7, 30, 90, 365].map((d) => <option key={d} value={d}>Last {d} days</option>)}</select></label>
        <button className="border px-4 py-2 font-semibold" onClick={() => csv(recent)}>Download CSV</button>
      </div>
      <dl className="grid grid-cols-2 gap-px bg-slate-200 lg:grid-cols-4">
        {kpis.map(([k, v]) => <div key={k} className="bg-white p-4"><dt className="text-sm text-slate-600">{k}</dt><dd className="text-3xl text-[#0C1E4A]">{v}</dd></div>)}
      </dl>
      <div className="grid gap-8 md:grid-cols-3">
        <Bars title="What clients ask for" data={tally(recent, "kind")} />
        <Bars title="Most enquired properties" data={tally(recent, "property")} />
        <Bars title="Listings by availability" data={tally(items, "status")} />
      </div>
      <div>
        <h2 className="mb-2 text-2xl text-[#0C1E4A]">Follow-ups</h2>
        {!recent.length && <p>No enquiries in this period.</p>}
        {[...recent].sort((a, b) => late(b) - late(a)).map((q) => (
          <div key={q.id} className="flex flex-wrap items-center justify-between gap-2 border-b py-3">
            <p><b>{q.name}</b>, {q.contact}{late(q) && <span className="ml-2 font-semibold text-red-700">Overdue</span>}<br />{q.kind}. {q.property} {q.message}</p>
            <select aria-label={`Stage for ${q.name}`} className="border p-2" value={q.stage} onChange={(e) => move(q, e.target.value)}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select>
          </div>
        ))}
      </div>
    </div>
  );
}
