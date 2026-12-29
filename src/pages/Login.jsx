import { useState } from "react";
import { api, json, SUPABASE_URL } from "../lib/api.jsx";
import LOGO from "../assets/logo.jpg";
import HERO from "../assets/hero.jpg";

// An invitation email or an admin's password link returns here with a token after the #.
const link = new URLSearchParams(window.location.hash.slice(1));
const invite = link.get("access_token");
const linkError = link.get("error_description");
if (invite || linkError) window.history.replaceState(null, "", "#/admin");

const field = "mt-1 min-h-12 w-full rounded-xl border border-slate-300 px-3 text-base";

export function Login({ onToken, demo, message }) {
  const mode = invite ? "new" : "in";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [note, setNote] = useState(linkError || "");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setNote("");
    if (!SUPABASE_URL) return setNote("Staff sign-in is not switched on yet.");
    setBusy(true);
    const send = (path, body, more) => api(path, { method: "POST", headers: json, body: JSON.stringify(body), ...more });
    try {
      if (mode === "in") onToken((await send("/auth/v1/token?grant_type=password", { email, password })).access_token);
      if (mode === "new") { await send("/auth/v1/user", { password }, { method: "PUT", token: invite }); onToken(invite); }
    } catch (err) { setNote(err.message); }
    setBusy(false);
  };
  return (
    <div className="grid min-h-screen bg-[#10224D] md:grid-cols-2 md:bg-white">
      <div className="relative hidden md:block">
        <img src={HERO} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10224D] to-[#10224D]/40" />
        <p className="absolute bottom-12 left-10 right-10 font-display text-3xl font-semibold text-white">Your listings and clients, in one place.</p>
      </div>
      <div className="flex items-center justify-center p-4">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-6 text-[#10224D] shadow-2xl md:shadow-none">
          <img src={LOGO} alt="J'USHAS Property Services" className="mx-auto h-20" />
          <div className="text-center">
            <h1 className="text-2xl">{{ in: "Staff sign in", new: "Set your password" }[mode]}</h1>
            <p className="text-sm text-slate-600">Access is by invitation only.</p>
          </div>
          {mode !== "new" && <label className="block text-sm font-semibold">Email<input type="email" autoComplete="username" required className={field} value={email} onChange={(e) => setEmail(e.target.value)} /></label>}
          {<label className="block text-sm font-semibold">{mode === "new" ? "New password, 8 characters or more" : "Password"}<input type={show ? "text" : "password"} autoComplete={mode === "new" ? "new-password" : "current-password"} minLength={mode === "new" ? 8 : undefined} required className={field} value={password} onChange={(e) => setPassword(e.target.value)} /></label>}
          {<label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />Show password</label>}
          <p role="alert" className="text-sm font-semibold text-red-700">{note || message}</p>
          <button disabled={busy} className="min-h-12 w-full rounded-xl bg-[#10224D] font-semibold text-white">{busy ? "Please wait" : { in: "Sign in", new: "Save and continue" }[mode]}</button>
          {demo && <button type="button" className="min-h-11 w-full rounded-xl border border-dashed text-sm" onClick={() => onToken("demo")}>View demo (made-up data)</button>}
          <a href="#/" className="block text-center text-sm">← Back to website</a>
        </form>
      </div>
    </div>
  );
}
