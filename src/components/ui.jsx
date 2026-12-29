import HERO from "../assets/hero.jpg";
import { NAVY } from "../lib/data.jsx";

export const heading = { color: NAVY };
export const box = "w-full min-h-12 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus-visible:ring-2 focus-visible:ring-blue-600";
export const btn = "inline-flex min-h-12 items-center justify-center rounded-full px-6 py-2 text-center font-semibold focus-visible:ring-2 focus-visible:ring-blue-600";
export const primary = { background: NAVY, color: "#fff" }, accent = { background: "#E5AC24", color: NAVY };
export const money = (p) => (p ? "₦" + Number(p).toLocaleString("en-NG") : "Price on request");
export const fallback = (e) => { e.currentTarget.onerror = null; e.currentTarget.src = HERO; };
export const route = () => window.location.hash.replace(/^#\/?/, "");

export const Field = ({ label, children }) => <label className="block text-sm font-semibold">{label}<span className="mt-1 block font-normal">{children}</span></label>;
export const Select = ({ label, value, onChange, options }) => <Field label={label}><select className={box} value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Field>;
export const Arrow = ({ className = "bg-navy text-white" }) => <span aria-hidden="true" className={"grid h-9 w-9 shrink-0 place-items-center rounded-full " + className}><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>;
export const L = ({ to, go, children, ...p }) => <a href={"#/" + to} onClick={(e) => { e.preventDefault(); go(to); }} {...p}>{children}</a>;
export const Section = ({ title, children, tint, h1 }) => {
  const H = h1 ? "h1" : "h2";
  return <section className={tint ? "bg-surface" : ""}><div className="wrap section-y">{title && <H className="mb-8" style={heading}>{title}</H>}{children}</div></section>;
};
export const card = "rounded-2xl border border-slate-200 bg-white p-4 shadow-float";
