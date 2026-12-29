import { useState } from "react";
import HERO from "../assets/hero.jpg";
import { BADGES } from "../lib/data.jsx";
import { heading, money, fallback, L, Arrow } from "./ui.jsx";

export function PropertyCard({ p, go }) {
  return (
    <article className="flex flex-col rounded-3xl bg-white p-2 ring-1 ring-slate-200">
      <div className="relative">
        <img src={p.images?.[0] || HERO} alt={p.title} loading="lazy" onError={fallback} className="aspect-[4/3] w-full rounded-2xl object-cover" />
        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-navy">{BADGES[p.category]}</span>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <h3 style={heading}>{p.title}</h3>
        <p className="text-slate-600">{p.location} · {p.ptype}</p>
        <p className="mb-4 mt-2 text-sm text-slate-600">{[p.status, p.beds && `${p.beds} beds`, p.baths && `${p.baths} baths`, p.size].filter(Boolean).join(" · ")}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
          <p className="text-xl font-semibold tabular-nums" style={heading}>{money(p.price)}</p>
          <L to={`property/${p.id}`} go={go} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface py-1 pl-4 pr-1 text-sm font-semibold text-navy">View details<Arrow /></L>
        </div>
      </div>
    </article>
  );
}

