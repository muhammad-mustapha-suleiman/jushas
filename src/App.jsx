import { useEffect, useState } from "react";
import HERO from "./assets/hero.jpg";
import LOGO from "./assets/logo.jpg";
import { SUPABASE_URL, api } from "./lib/api.jsx";
import { NAVY, GOLD, WA, ask, NAME, CATS, CATEGORIES, BADGES, SERVICES, STEPS, FAQ, NAV, SAMPLES } from "./lib/data.jsx";
import { heading, box, btn, primary, accent, money, fallback, route, Field, Select, L, Section, Arrow } from "./components/ui.jsx";
import { PropertyCard } from "./components/PropertyCard.jsx";
import { Enquiry } from "./components/Enquiry.jsx";
import { ContactButton } from "./components/ContactButton.jsx";
import { SocialLinks } from "./components/SocialLinks.jsx";
import { FaPhone, FaWhatsapp, FaEnvelope } from "react-icons/fa6";
import { Partners } from "./components/Partners.jsx";
import { SearchCard } from "./components/SearchCard.jsx";
import { Admin } from "./pages/Admin.jsx";

const NOFILTER = { category: "", q: "", location: "", ptype: "", min: "", max: "", beds: "", sort: "new" };

export default function Site() {
  const [path, setPath] = useState(route);
  const [items, setItems] = useState(SUPABASE_URL ? [] : SAMPLES);
  const [load, setLoad] = useState(SUPABASE_URL ? "loading" : "ready");
  const [f, setF] = useState(NOFILTER);
  const [count, setCount] = useState(9);
  const [menu, setMenu] = useState(false);
  const [photo, setPhoto] = useState(0);
  const [page, id] = path.split("/");

  useEffect(() => { if (SUPABASE_URL) api("/rest/v1/items?select=*&order=id.desc").then((d) => { setItems(d); setLoad("ready"); }).catch(() => setLoad("error")); }, []);
  useEffect(() => { const on = () => setPath(route()); window.addEventListener("hashchange", on); return () => window.removeEventListener("hashchange", on); }, []);
  useEffect(() => {
    document.title = `${NAV.find((n) => n[0] === page)?.[1] || "Property"} | ${NAME}`;
    setPhoto(0); setMenu(false); window.scrollTo(0, 0);
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [path]);

  const go = (to) => { setPath(to); setMenu(false); window.location.hash = "/" + to; };
  const set = (k) => (v) => { setF({ ...f, [k]: v }); setCount(9); };
  const uniq = (k) => [["", "Any"], ...[...new Set(items.map((p) => p[k]).filter(Boolean))].map((v) => [v, v])];
  const results = items.filter((p) =>
    (!f.category || p.category === f.category) && (!f.location || p.location === f.location) && (!f.ptype || p.ptype === f.ptype) &&
    (!f.min || (p.price && p.price >= +f.min)) && (!f.max || (p.price && p.price <= +f.max)) && (!f.beds || p.beds >= +f.beds) &&
    `${p.title} ${p.location}`.toLowerCase().includes(f.q.toLowerCase())
  ).sort((a, b) => f.sort === "low" ? (a.price || Infinity) - (b.price || Infinity) : f.sort === "high" ? (b.price || 0) - (a.price || 0) : b.id - a.id);
  const property = items.find((p) => String(p.id) === id);
  const grid = (list) => <div className="cards">{list.map((p) => <PropertyCard key={p.id} p={p} go={go} />)}</div>;
  const status = load === "loading" ? "Loading properties" : load === "error" ? "Properties could not load. Please call us." : "";
  const searchProps = { f, set, locations: uniq("location"), types: uniq("ptype"), count: results.length, onClear: () => setF(NOFILTER) };
  const browse = (category) => { setF({ ...NOFILTER, category }); setCount(9); go("properties"); };
  const tile = "flex flex-col items-start h-full w-full rounded-3xl bg-surface p-6 text-left hover:bg-gold-soft";
  const about = (name, text, action) => <><h3 style={heading}>{name}</h3><span className="mt-1 block text-slate-600">{text}</span><span className="mt-3 block text-sm font-semibold underline underline-offset-4">{action}</span></>;
  const categories = (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <li><a className={tile} href={ask("Hello, I want to sell my property.")} target="_blank" rel="noreferrer">{about("Sell", "Own a property? We help you find a buyer.", "Talk to us on WhatsApp")}</a></li>
      {CATEGORIES.map(([k, name, text]) => <li key={k}><button type="button" className={tile} onClick={() => browse(k)}>{about(name, text, "View listings")}</button></li>)}
    </ul>
  );
  const services = (
    <div className="grid gap-x-10 md:grid-cols-2">
      {SERVICES.map(([t, d]) => <div key={t} className="border-t border-slate-300 py-6"><h3 style={heading}>{t}</h3><p className="mb-3 mt-2 max-w-prose text-slate-600">{d}</p><a className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={ask(`Hello, I need help with ${t.toLowerCase()}.`)} target="_blank" rel="noreferrer"><FaWhatsapp className="mr-2 inline" aria-hidden="true" />Ask about {t.toLowerCase()}</a></div>)}
    </div>
  );
  const process = <ol className="fields !items-start !gap-6">{STEPS.map((s, i) => <li key={s} className="border-t-2 pt-3" style={{ borderColor: GOLD }}><b className="mb-1 block font-display text-2xl">{i + 1}</b>{s}</li>)}</ol>;
  const faq = FAQ.map(([q, a]) => <details key={q} className="max-w-3xl border-b py-4"><summary className="cursor-pointer py-1 text-lg font-semibold">{q}</summary><p className="mt-2 max-w-prose text-slate-600">{a}</p></details>);
  const contact = (
    <div className="grid gap-10 md:grid-cols-2">
      <address className="space-y-6 not-italic">
        <p><a className="flex min-h-12 items-center gap-4" href="tel:+2349128682959"><FaPhone className="shrink-0 text-xl" aria-hidden="true" />Call 0912 868 2959</a></p>
        <p><a className="flex min-h-12 items-center gap-4" href={WA} target="_blank" rel="noreferrer"><FaWhatsapp className="shrink-0 text-xl" aria-hidden="true" />WhatsApp 0813 182 3828</a></p>
        <p><a className="flex min-h-12 items-center gap-4 break-all" href="mailto:jushascompany@gmail.com"><FaEnvelope className="shrink-0 text-xl" aria-hidden="true" />jushascompany@gmail.com</a></p>
        <p className="border-t border-slate-200 pt-6">No. B04, Sadik Plaza, Ring Road Bypass, Rijiyar Zaki, Kano</p>
      </address>
      <Enquiry />
    </div>
  );

  let view;
  if (page === "admin") view = <Admin items={items} setItems={setItems} />;
  else if (page === "properties") view = (
    <Section h1 title="Properties">
      <SearchCard {...searchProps} />
      <div className="fields mt-4">
        <Field label="Search"><input className={box} value={f.q} onChange={(e) => set("q")(e.target.value)} /></Field>
        <Field label="Minimum price (₦)"><input type="number" min="0" className={box} value={f.min} onChange={(e) => set("min")(e.target.value)} /></Field>
        <Select label="Bedrooms" value={f.beds} onChange={set("beds")} options={[["", "Any"], ...[1, 2, 3, 4, 5].map((n) => [n, `${n} or more`])]} />
        <Select label="Sort by" value={f.sort} onChange={set("sort")} options={[["new", "Newest"], ["low", "Lowest price"], ["high", "Highest price"]]} />
      </div>
      <p role="status" className="my-5">{status || `${results.length} found`} <button className="ml-3 underline" onClick={() => setF(NOFILTER)}>Clear filters</button></p>
      {grid(results.slice(0, count))}
      {!status && !results.length && <p>No property matches. Clear the filters or contact us with your requirements.</p>}
      {count < results.length && <button className={btn + " mt-8"} style={primary} onClick={() => setCount(count + 9)}>Load more</button>}
    </Section>
  );
  else if (page === "property") view = !property ? <Section h1 title={status || "Property not found"}><L to="properties" go={go} className="underline">Back to properties</L></Section> : (
    <>
      <Section>
        <L to="properties" go={go} className="underline">Back to results</L>
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <div>
            <img src={property.images?.[photo] || HERO} alt={`${property.title}, photo ${photo + 1}`} onError={fallback} className="aspect-video w-full rounded-2xl object-cover" />
            {property.images?.length > 1 && <div className="mt-3 flex flex-wrap gap-2">{property.images.map((src, i) => <button key={src} aria-label={`Show photo ${i + 1}`} aria-pressed={photo === i} onClick={() => setPhoto(i)}><img src={src} alt="" className="h-16 w-24 rounded-2xl object-cover" /></button>)}</div>}
            <h1 className="mt-6 text-3xl" style={heading}>{property.title}</h1>
            <p className="text-slate-600">{property.location}</p>
            <p className="mt-3 text-2xl font-bold tabular-nums" style={heading}>{money(property.price)}</p>
            <p className="mt-4 max-w-prose whitespace-pre-line">{property.description}</p>
            <dl className="mt-5 grid grid-cols-2 gap-3 border-t pt-4">{[["Category", BADGES[property.category]], ["Type", property.ptype], ["Availability", property.status], ["Bedrooms", property.beds], ["Bathrooms", property.baths], ["Size", property.size]].filter((r) => r[1]).map(([k, v]) => <div key={k}><dt className="text-sm text-slate-600">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
          </div>
          <div><h2 className="mb-4 text-2xl" style={heading}>Request an inspection or ask a question</h2><Enquiry key={property.id} property={property} kind="Inspection request" /></div>
        </div>
      </Section>
      <Section tint title="Related properties">{grid(items.filter((p) => p.category === property.category && p.id !== property.id).slice(0, 3))}</Section>
    </>
  );
  else if (page === "services") view = <Section h1 title="Our Services">{services}</Section>;
  else if (page === "about") view = (
    <>
      <Section h1 title="About J-UsHas Properties"><p className="max-w-prose text-lg">{NAME} (RC {9607846}) is a property services company based in Rijiyar Zaki, Kano. We buy and sell houses, land, shops and stores, and rent out shops and stores. We also build houses, sell building materials and offer interior design, modelling, property consultation and property management. We start by listening to what you need, then discuss the options with you.</p></Section>
      <Section tint title="How we work">{process}</Section>
      <Section title="Questions">{faq}</Section>
      <Section tint title="Our business partners"><Partners /></Section>
    </>
  );
  else if (page === "contact") view = <Section h1 title="Contact us">{contact}</Section>;
  else if (page === "privacy") view = <Section h1 title="Privacy and terms"><p className="max-w-prose text-lg">Draft for company approval. We use the details you send only to respond to your enquiry. Ask us to correct or delete them. Listings are information, not an offer or guarantee; confirm availability, price and documents before paying.</p></Section>;
  else view = (
    <>
      <div className="px-2 pt-2 md:px-4 md:pt-4">
        <div className="relative isolate overflow-hidden rounded-3xl bg-navy text-center text-white">
          <img src={HERO} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-deep/90 via-navy/60 to-navy/10" />
          <div className="wrap pb-[clamp(9rem,7rem+10vw,15rem)] pt-[clamp(3rem,1rem+7vw,6rem)]">
            <h1 className="mx-auto max-w-[13em] text-display">Buy, rent and manage property in Kano</h1>
            <p className="mx-auto mt-4 max-w-[34em] text-lg text-slate-100">Houses, land and shops to buy, sell or rent, with building, interior design, materials and property management.</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <L to="properties" go={go} className="inline-flex min-h-12 items-center gap-3 rounded-full bg-white py-1.5 pl-6 pr-1.5 font-semibold text-navy">Find a property<Arrow className="bg-gold text-navy" /></L>
              <L to="contact" go={go} className={btn + " border border-white/70"}>Talk to us</L>
            </div>
          </div>
        </div>
      </div>
      <div className="wrap relative z-10 -mt-28 !max-w-5xl">
        <SearchCard {...searchProps} onSubmit={() => go("properties")} />
      </div>
      <Section title="What are you looking for?">{categories}</Section>
      <Section title={SUPABASE_URL ? "Latest properties" : "Sample properties"}><p role="status">{status}</p><div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{items.filter((p) => !["Sold", "Let"].includes(p.status)).slice(0, 4).map((p) => <PropertyCard key={p.id} p={p} go={go} />)}</div></Section>
      <Section tint title="Professional services">{services}</Section>
      <Section title="Our business partners"><Partners /></Section>
      <Section tint title="How it works">{process}</Section>
      <Section title="Questions">{faq}</Section>
      <Section tint title="Send an enquiry">{contact}</Section>
    </>
  );

  return (
    <div className="flex min-h-screen flex-col">
      {page !== "admin" && (
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur" onKeyDown={(e) => e.key === "Escape" && setMenu(false)}>
        <div className="wrap flex items-center justify-between gap-4 py-1">
          <L to="" go={go}><img src={LOGO} alt={NAME} className="h-11" /></L>
          <button className="p-3 font-semibold lg:hidden" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={menu ? "M6 6l12 12M18 6L6 18" : "M3 6h18M3 12h18M3 18h18"} /></svg>
          </button>
          <nav aria-label="Main" className={`${menu ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1 border-b bg-white p-4 text-sm font-medium max-lg:max-h-[calc(100dvh-4rem)] max-lg:overflow-y-auto lg:static lg:flex lg:flex-row lg:items-center lg:gap-1 lg:border-0 lg:p-0`}>
            {NAV.map(([to, t]) => <L key={to} to={to} go={go} aria-current={page === to ? "page" : undefined} className={`rounded-full px-3 py-2 ${page === to ? "bg-surface font-semibold text-navy" : "text-slate-600 hover:text-navy"}`}>{t}</L>)}
            <L to="admin" go={go} className="py-2">Staff login</L>
            <L to="contact" go={go} className={btn} style={accent}>Make an enquiry</L>
          </nav>
        </div>
      </header>
      )}
      <main id="main" className="flex-1 focus:outline-none" tabIndex={-1}>{view}</main>
      {page !== "admin" && (
      <footer className="m-2 rounded-3xl px-5 pb-24 pt-12 text-center text-sm text-white md:m-4" style={{ background: NAVY }}>
        <p>{NAME} · RC 9607846</p>
        <SocialLinks className="mt-4 justify-center" />
        <p className="mt-3 flex justify-center gap-6"><L to="privacy" go={go} className="underline">Privacy and terms</L><L to="admin" go={go} className="underline">Staff</L></p>
      </footer>
      )}
      {page !== "admin" && <ContactButton />}
    </div>
  );
}
