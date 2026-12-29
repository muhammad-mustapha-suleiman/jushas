import { useEffect, useRef } from "react";

export function ConfirmModal({ title, message, action, busy, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} aria-labelledby="confirm-title" onCancel={(e) => { e.preventDefault(); if (!busy) onCancel(); }} className="w-[min(24rem,calc(100%-2rem))] rounded-2xl p-6 text-[#10224D] shadow-2xl backdrop:bg-black/50">
      <h2 id="confirm-title" className="text-xl font-bold">{title}</h2>
      <p className="my-3 text-slate-700">{message}</p>
      <div className="flex justify-end gap-2">
        <button type="button" autoFocus disabled={busy} className="min-h-11 rounded-lg border px-4 font-semibold" onClick={onCancel}>Cancel</button>
        <button type="button" disabled={busy} className="min-h-11 rounded-lg bg-red-700 px-4 font-semibold text-white" onClick={onConfirm}>{busy ? "Please wait" : action}</button>
      </div>
    </dialog>
  );
}
