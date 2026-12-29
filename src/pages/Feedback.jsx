import { useState } from "react";
import { api, SUPABASE_URL } from "../lib/api.jsx";
import { Section, box, btn, primary } from "../components/ui.jsx";

export function Feedback() {
  const [score, setScore] = useState(0);
  const [comment, setComment] = useState("");
  const [note, setNote] = useState("");
  const send = async (e) => {
    e.preventDefault();
    if (!SUPABASE_URL) return setNote("Feedback is not switched on yet. Please call us.");
    try {
      await api("/rest/v1/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ score, comment }) });
      setNote("Thank you. Your feedback was sent.");
    } catch { setNote("Your feedback was not sent. Please try again."); }
  };
  return (
    <Section h1 title="How did we do?">
      <form onSubmit={send} className="max-w-md space-y-4">
        <fieldset><legend className="mb-2">1 is poor, 5 is excellent</legend><div className="flex flex-wrap gap-x-4">{[1, 2, 3, 4, 5].map((n) => <label key={n} className="p-2"><input type="radio" name="score" required checked={score === n} onChange={() => setScore(n)} /> {n}</label>)}</div></fieldset>
        <label className="block text-sm font-semibold">Comment (optional)<textarea className={box + " mt-1 font-normal"} rows={4} value={comment} onChange={(e) => setComment(e.target.value)} /></label>
        <button className={btn} style={primary}>Send feedback</button>
        <p role="status">{note}</p>
      </form>
    </Section>
  );
}
