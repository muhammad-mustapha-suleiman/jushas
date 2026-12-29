import { useEffect, useRef, useState } from "react";
import { FaLocationDot, FaBuilding, FaNairaSign, FaMagnifyingGlass } from "react-icons/fa6";
import { CATS } from "../lib/data.jsx";

const control = "min-h-12 w-full rounded-full border-0 bg-surface px-4 text-base text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600";

const Row = ({ icon: Icon, label, children }) => (
  <label className="block min-w-0">
    <span className="mb-1.5 flex items-center gap-2 px-1 text-sm font-semibold text-navy"><Icon aria-hidden="true" />{label}</span>
    {children}
  </label>
);

// Full-width category strip. A scroll bar appears only when the tabs don't all fit.
function CategoryTabs({ value, onPick }) {
  const scroller = useRef(null), row = useRef(null);
  const [s, setS] = useState({ over: false, left: 0, size: 1 });
  const measure = () => {
    const el = scroller.current;
    const total = row.current.offsetWidth;
    const over = total > el.clientWidth;
    setS({ over, left: el.scrollLeft / total, size: Math.min(1, el.clientWidth / total) });
  };
  useEffect(() => {
    const watch = new ResizeObserver(measure);
    [scroller, row].forEach((r) => watch.observe(r.current));
    return () => watch.disconnect();
  }, []);
  return (
    <div className="rounded-t-3xl bg-white p-2 pb-1">
      <div ref={scroller} onScroll={measure} role="group" aria-label="Category" className="no-scrollbar overflow-x-auto">
        <div ref={row} className="flex w-max gap-1 p-1">
          {[["", "All"], ...Object.entries(CATS)].map(([k, t]) => (
            <button key={k} type="button" aria-pressed={value === k} onClick={() => onPick(k)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${value === k ? "bg-gold text-navy" : "text-slate-600 hover:bg-surface"}`}>{t}</button>
          ))}
        </div>
      </div>
      {s.over && (
        <div aria-hidden="true" className="mx-3 mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-gold" style={{ width: `${s.size * 100}%`, marginLeft: `${s.left * 100}%` }} />
        </div>
      )}
    </div>
  );
}

export function SearchCard({ f, set, locations, types, count, onSubmit, onClear }) {
  const options = (list, any) => list.map(([v, t]) => <option key={v} value={v}>{v === "" ? any : t}</option>);
  const active = f.category || f.location || f.ptype || f.max;
  return (
    <form role="search" aria-label="Search properties" onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }} className="text-slate-800 drop-shadow-xl">
      <CategoryTabs value={f.category} onPick={set("category")} />
      <div className="rounded-b-3xl bg-white p-4 md:p-5">
      <div className="fields">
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
          <button className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-navy px-6 font-semibold text-white">
            <FaMagnifyingGlass aria-hidden="true" />Search{count ? ` (${count})` : ""}
          </button>
        )}
      </div>
      {active && <button type="button" className="mt-2 min-h-11 text-sm font-semibold underline text-navy" onClick={onClear}>Clear search</button>}
      </div>
    </form>
  );
}
