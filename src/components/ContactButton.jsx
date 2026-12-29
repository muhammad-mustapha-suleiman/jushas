import { useState } from "react";
import { FaPhone, FaWhatsapp } from "react-icons/fa6";
import { NAVY, WA } from "../lib/data.jsx";

const icon = { className: "h-[1.625rem] w-[1.625rem]", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
const layer = "absolute transition duration-200 motion-reduce:transition-none";

export function ContactButton() {
  const [open, setOpen] = useState(false);
  const option = "rounded-full border bg-white px-5 py-3 font-semibold shadow-lg";
  return (
    <div className="fixed right-4 z-40 flex flex-col items-end gap-3" style={{ bottom: "calc(4.125rem + env(safe-area-inset-bottom, 0px))" }} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div id="contact-options" className={`flex flex-col items-end gap-2 transition-all duration-200 motion-reduce:transition-none ${open ? "visible translate-y-0 opacity-100" : "invisible translate-y-3 opacity-0"}`}>
        <a className={option} style={{ color: NAVY }} href="tel:+2349128682959" onClick={() => setOpen(false)}><FaPhone className="mr-2 inline" aria-hidden="true" />Call us</a>
        <a className={option} style={{ color: NAVY }} href={WA} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}><FaWhatsapp className="mr-2 inline" aria-hidden="true" />WhatsApp</a>
      </div>
      <button type="button" className="relative grid h-14 w-14 place-items-center rounded-full border border-white text-white shadow-lg" style={{ background: NAVY }} aria-label={open ? "Close contact options" : "Contact us"} aria-expanded={open} aria-controls="contact-options" onClick={() => setOpen(!open)}>
        <svg {...icon} className={`${icon.className} ${layer} ${open ? "rotate-90 scale-50 opacity-0" : ""}`}><path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM17 19c0 2-2 2-5 2" /></svg>
        <svg {...icon} className={`${icon.className} ${layer} ${open ? "" : "-rotate-90 scale-50 opacity-0"}`}><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  );
}
