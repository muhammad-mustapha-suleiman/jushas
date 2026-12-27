import { FaLocationDot, FaBuilding, FaHouse, FaNairaSign, FaMagnifyingGlass } from "react-icons/fa6";
import { NAVY, CATS } from "../lib/data.jsx";
import { serif } from "./ui.jsx";

const control = "h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-base text-slate-900 focus:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600";

const Row = ({ icon: Icon, label, className = "", children }) => (
  <label className={`block min-w-0 ${className}`}>
    <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold" style={{ color: NAVY }}><Icon aria-hidden="true" />{label}</span>
    {children}
  </label>
);

export function SearchCard({ f, set, locations, types, count, onSubmit, onClear }) {
  const options = (list, any) => list.map(([v, t]) => <option key={v} value={v}>{v === "" ? any : t}</option>);
  const active = f.category || f.location || f.ptype || f.max;
  return (
    <form role="search" aria-label="Search properties" onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }} className="rounded-3xl border border-slate-100 bg-white p-4 text-slate-800 shadow-xl md:p-6">
      <span className="mb-4 block h-1 w-14 rounded-full" style={{ background: NAVY }} />
      <h2 className="text-3xl" style={serif}>Search properties</h2>
      <p className="mb-4 mt-1 text-slate-600">Find your dream home with ease.</p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:items-end">
        <Row icon={FaHouse} label="Category">
          <select className={control} value={f.category} onChange={(e) => set("category")(e.target.value)}>{options([["", ""], ...Object.entries(CATS)], "All")}</select>
        </Row>
        <Row icon={FaLocationDot} label="Location">
          <select className={control} value={f.location} onChange={(e) => set("location")(e.target.value)}>{options(locations, "Any location")}</select>
        </Row>
        <Row icon={FaBuilding} label="Property type">
          <select className={control} value={f.ptype} onChange={(e) => set("ptype")(e.target.value)}>{options(types, "Any type")}</select>
        </Row>
        <Row icon={FaNairaSign} label="Maximum price (₦)">
          <input className={control} inputMode="numeric" placeholder="Enter amount" value={f.max ? Number(f.max).toLocaleString("en-NG") : ""} onChange={(e) => set("max")(e.target.value.replace(/\D/g, "").slice(0, 13))} />
        </Row>
        {onSubmit && (
          <button className="col-span-2 flex h-12 items-center justify-center gap-2 rounded-xl px-6 font-semibold text-white md:col-span-4" style={{ background: NAVY }}>
            <FaMagnifyingGlass aria-hidden="true" />Search properties{count ? ` (${count})` : ""}
          </button>
        )}
      </div>
      {active && <button type="button" className="mt-2 min-h-11 text-sm font-semibold underline" style={{ color: NAVY }} onClick={onClear}>Clear search</button>}
    </form>
  );
}
