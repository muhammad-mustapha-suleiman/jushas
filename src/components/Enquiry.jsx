import { useState } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { ask, SERVICES } from "../lib/data.jsx";
import { box, btn, primary, Field, Select } from "./ui.jsx";

export function Enquiry({ property, kind = "General enquiry" }) {
  const [f, setF] = useState({ name: "", contact: "", kind, message: "" });
  const [state, setState] = useState({ text: "" });
  const bind = (k) => ({ className: box, required: true, value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const send = (e) => {
    e.preventDefault();
    if (!f.name.trim() || f.contact.trim().length < 7 || !f.message.trim()) return setState({ text: "Enter your name, a phone number or email, and a message." });
    const ref = property ? `${property.title} (ref ${property.id})` : "";
    const link = ask(`${f.kind}\nName: ${f.name}\nContact: ${f.contact}\n${ref}\n${f.message}`);
    setState({ text: "Not sent yet. Open WhatsApp and press send there.", link });
  };
  return (
    <form onSubmit={send} className="space-y-3">
      <Field label="Name"><input {...bind("name")} /></Field>
      <Field label="Phone or email"><input {...bind("contact")} /></Field>
      <Select label="Enquiry type" value={f.kind} onChange={(v) => setF({ ...f, kind: v })} options={["General enquiry", "Property purchase", "Property rental", "Land", "Inspection request", ...SERVICES.map((s) => s[0])].map((v) => [v, v])} />
      <Field label="Message"><textarea rows={4} {...bind("message")} /></Field>
      <button className={btn + " w-full"} style={primary}>Prepare WhatsApp message</button>
      <p role="status">{state.text} {state.link && <a className="font-semibold underline" href={state.link} target="_blank" rel="noreferrer"><FaWhatsapp className="mr-2 inline" aria-hidden="true" />Open WhatsApp</a>}</p>
    </form>
  );
}

