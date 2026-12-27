import { useEffect, useState } from "react";
import HERO from "./assets/hero.jpg";
import LOGO from "./assets/logo.jpg";
import { Feedback } from "./pages/Feedback.jsx";
import { SUPABASE_URL, api } from "./lib/api.jsx";
import { NAVY, GOLD, WA, ask, NAME, CATS, SERVICES, STEPS, FAQ, NAV, SAMPLES } from "./lib/data.jsx";
import { serif, box, btn, primary, accent, money, fallback, route, Field, Select, L, Section } from "./components/ui.jsx";
import { PropertyCard } from "./components/PropertyCard.jsx";
import { Enquiry } from "./components/Enquiry.jsx";
import { ContactButton } from "./components/ContactButton.jsx";
import { SocialLinks } from "./components/SocialLinks.jsx";
import { FaPhone, FaWhatsapp, FaEnvelope } from "react-icons/fa6";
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
  const grid = (list) => <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PropertyCard key={p.id} p={p} go={go} />)}</div>;
  const status = load === "loading" ? "Loading properties" : load === "error" ? "Properties could not load. Please call us." : "";
  const search = (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <Select label="Category" value={f.category} onChange={set("category")} options={[["", "All"], ...Object.entries(CATS)]} />
      <Select label="Location" value={f.location} onChange={set("location")} options={uniq("location")} />
      <Select label="Property type" value={f.ptype} onChange={set("ptype")} options={uniq("ptype")} />
      <Field label="Maximum price (₦)"><input type="number" min="0" className={box} value={f.max} onChange={(e) => set("max")(e.target.value)} /></Field>
    </div>
  );
  const services = (
    <div className="grid gap-x-10 md:grid-cols-2">
      {SERVICES.map(([t, d]) => <div key={t} className="border-t border-slate-300 py-5"><h3 className="text-xl" style={serif}>{t}</h3><p className="my-2">{d}</p><a className="font-semibold underline" href={ask(`Hello, I need help with ${t.toLowerCase()}.`)} target="_blank" rel="noreferrer"><FaWhatsapp className="mr-2 inline" aria-hidden="true" />Ask about {t.toLowerCase()}</a></div>)}
    </div>
  );
  const process = <ol className="grid gap-4 md:grid-cols-5">{STEPS.map((s, i) => <li key={s} className="border-t-2 pt-3" style={{ borderColor: GOLD }}><b className="block">{i + 1}</b>{s}</li>)}</ol>;
  const faq = FAQ.map(([q, a]) => <details key={q} className="border-b py-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2">{a}</p></details>);
  const contact = (
    <div className="grid gap-10 md:grid-cols-2">
      <address className="space-y-3 not-italic">
        <p><a className="underline" href="tel:+2349128682959"><FaPhone className="mr-2 inline" aria-hidden="true" />Call 0912 868 2959</a></p>
        <p><a className="underline" href={WA} target="_blank" rel="noreferrer"><FaWhatsapp className="mr-2 inline" aria-hidden="true" />WhatsApp 0813 182 3828</a></p>
        <p><a className="break-all underline" href="mailto:jushascompany@gmail.com"><FaEnvelope className="mr-2 inline" aria-hidden="true" />jushascompany@gmail.com</a></p>
        <SocialLinks className="mt-4 justify-start" />
        <p>No. B04, Sadik Plaza, Ring Road Bypass, Rijiyar Zaki, Kano</p>
      </address>
      <Enquiry />
    </div>
  );

  let view;
  if (page === "admin") view = <Admin items={items} setItems={setItems} />;
  else if (page === "properties") view = (
    <Section h1 title="Properties">
      {search}
      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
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
        <div className="mt-5 grid gap-10 lg:grid-cols-2">
          <div>
            <img src={property.images?.[photo] || HERO} alt={`${property.title}, photo ${photo + 1}`} onError={fallback} className="aspect-video w-full rounded-lg object-cover" />
            {property.images?.length > 1 && <div className="mt-3 flex flex-wrap gap-2">{property.images.map((src, i) => <button key={src} aria-label={`Show photo ${i + 1}`} aria-pressed={photo === i} onClick={() => setPhoto(i)}><img src={src} alt="" className="h-16 w-24 rounded object-cover" /></button>)}</div>}
            <p className="mt-6 text-3xl" style={serif}>{money(property.price)}</p>
            <h1 className="text-2xl font-semibold">{property.title}</h1>
            <p>{property.location}</p>
            <p className="mt-3 whitespace-pre-line">{property.description}</p>
            <dl className="mt-5 grid grid-cols-2 gap-3 border-t pt-4">{[["Category", CATS[property.category]], ["Type", property.ptype], ["Availability", property.status], ["Bedrooms", property.beds], ["Bathrooms", property.baths], ["Size", property.size]].filter((r) => r[1]).map(([k, v]) => <div key={k}><dt className="text-sm text-slate-600">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
          </div>
          <div><h2 className="mb-4 text-2xl" style={serif}>Request an inspection or ask a question</h2><Enquiry key={property.id} property={property} kind="Inspection request" /></div>
        </div>
      </Section>
      <Section tint title="Related properties">{grid(items.filter((p) => p.category === property.category && p.id !== property.id).slice(0, 3))}</Section>
    </>
  );
  else if (page === "services") view = <Section h1 title="Our Services">{services}</Section>;
  else if (page === "about") view = (
    <>
      <Section h1 title="About J'USHAS"><p className="max-w-2xl">{NAME} (RC {9607846}) is a property services company based in Rijiyar Zaki, Kano. We help with sales, rentals, land, commercial property and professional property services. We start by listening to what you need, then discuss the options with you.</p></Section>
      <Section tint title="How we work">{process}</Section>
      <Section title="Questions">{faq}</Section>
    </>
  );
  else if (page === "feedback") view = <Feedback />;
  else if (page === "contact") view = <Section h1 title="Contact us">{contact}</Section>;
  else if (page === "privacy") view = <Section h1 title="Privacy and terms"><p className="max-w-2xl">Draft for company approval. We use the details you send only to respond to your enquiry. Ask us to correct or delete them. Listings are information, not an offer or guarantee; confirm availability, price and documents before paying.</p></Section>;
  else view = (
    <>
      <div className="relative text-white" style={{ background: NAVY }}>
        <img src={HERO} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ background: "rgba(12,30,74,.78)" }} />
        <div className="relative mx-auto max-w-6xl px-5 py-20 md:py-32">
          <h1 className="max-w-3xl text-4xl md:text-6xl" style={{ ...serif, color: "#fff" }}>Buy, rent and manage property in Kano</h1>
          <p className="mt-4 max-w-xl text-lg">Homes, land and commercial property, with management and documentation support for owners and buyers.</p>
          <div className="mt-8 flex flex-wrap gap-3"><L to="properties" go={go} className={btn} style={accent}>Find a property</L><L to="contact" go={go} className={btn + " border border-white"}>Talk to us</L></div>
        </div>
      </div>
      <Section tint title="Search properties">{search}<L to="properties" go={go} className={btn + " mt-4"} style={primary}>Show {results.length} results</L></Section>
      <Section title={SUPABASE_URL ? "Latest properties" : "Sample properties"}><p role="status">{status}</p>{grid(items.filter((p) => !["Sold", "Let"].includes(p.status)).slice(0, 3))}</Section>
      <Section tint title="Professional services">{services}</Section>
      <Section title="How it works">{process}</Section>
      <Section tint title="Questions">{faq}</Section>
      <Section title="Send an enquiry">{contact}</Section>
    </>
  );

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-800" style={{ fontFamily: "'Source Sans 3', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Marcellus&family=Source+Sans+3:wght@400;600;700&display=swap'); a:focus-visible, button:focus-visible, summary:focus-visible { outline: 3px solid #2563eb; outline-offset: 2px; }`}</style>
      <header className="sticky top-0 z-30 border-b bg-white" onKeyDown={(e) => e.key === "Escape" && setMenu(false)}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1">
          <L to="" go={go}><img src={LOGO} alt={NAME} className="h-11" /></L>
          <button className="p-3 font-semibold lg:hidden" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d={menu ? "M6 6l12 12M18 6L6 18" : "M3 6h18M3 12h18M3 18h18"} /></svg>
          </button>
          <nav aria-label="Main" className={`${menu ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1 border-b bg-white p-4 lg:static lg:flex lg:flex-row lg:items-center lg:gap-6 lg:border-0 lg:p-0`}>
            {NAV.map(([to, t]) => <L key={to} to={to} go={go} aria-current={page === to ? "page" : undefined} className={`py-2 ${page === to ? "font-bold underline" : ""}`}>{t}</L>)}
            <L to="admin" go={go} className="py-2">Staff login</L>
            <L to="contact" go={go} className={btn} style={primary}>Make an enquiry</L>
          </nav>
        </div>
      </header>
      <main id="main" className="flex-1" tabIndex={-1}>{view}</main>
      <footer className="px-5 pt-10 pb-24 text-center text-white" style={{ background: NAVY }}>
        <p>{NAME} · RC 9607846</p>
        <SocialLinks className="mt-4 justify-center" />
        <p className="mt-3 flex justify-center gap-6"><L to="privacy" go={go} className="underline">Privacy and terms</L><L to="admin" go={go} className="underline">Staff</L></p>
      </footer>
      {page !== "admin" && <ContactButton />}
    </div>
  );
}
