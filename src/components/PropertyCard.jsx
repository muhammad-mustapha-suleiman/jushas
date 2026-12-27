import { useState } from "react";
import HERO from "../assets/hero.jpg";
import { CATS } from "../lib/data.jsx";
import { serif, btn, primary, money, fallback, L } from "./ui.jsx";

export function PropertyCard({ p, go }) {
  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <img src={p.images?.[0] || HERO} alt={p.title} loading="lazy" onError={fallback} className="aspect-video w-full object-cover" />
      <div className="p-5">
        <p className="text-2xl" style={serif}>{money(p.price)}</p>
        <h3 className="text-lg font-semibold">{p.title}</h3>
        <p className="text-slate-600">{p.location} · {p.ptype}</p>
        <p className="text-sm text-slate-600">{[CATS[p.category], p.status, p.beds && `${p.beds} beds`, p.baths && `${p.baths} baths`, p.size].filter(Boolean).join(" · ")}</p>
        <L to={`property/${p.id}`} go={go} className={btn + " mt-4 w-full"} style={primary}>View details</L>
      </div>
    </article>
  );
}

