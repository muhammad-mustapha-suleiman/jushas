import { useState } from "react";
import HERO from "../assets/hero.jpg";
import { BADGES } from "../lib/data.jsx";
import { heading, btn, primary, money, fallback, L } from "./ui.jsx";

export function PropertyCard({ p, go }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
      <img src={p.images?.[0] || HERO} alt={p.title} loading="lazy" onError={fallback} className="aspect-video w-full object-cover" />
      <div className="flex flex-1 flex-col p-5">
        <h3 style={heading}>{p.title}</h3>
        <p className="text-slate-600">{p.location} · {p.ptype}</p>
        <p className="my-3 text-xl font-bold tabular-nums" style={heading}>{money(p.price)}</p>
        <p className="mb-4 text-sm text-slate-600">{[BADGES[p.category], p.status, p.beds && `${p.beds} beds`, p.baths && `${p.baths} baths`, p.size].filter(Boolean).join(" · ")}</p>
        <L to={`property/${p.id}`} go={go} className={btn + " mt-auto w-full"} style={primary}>View details</L>
      </div>
    </article>
  );
}

