
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "";
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
export async function api(path, { token, headers, ...options } = {}) {
  const res = await fetch(SUPABASE_URL + path, { ...options, headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token || SUPABASE_KEY}`, ...headers } });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(res.status === 401 ? "Sign in again." : res.status === 403 ? "You don't have permission to do that." : data?.message || data?.error_description || data?.msg || "Request failed.");
  return data;
}
export const json = { "Content-Type": "application/json", Prefer: "return=representation" };

// Shrinks phone photos before upload.
export async function shrink(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement("canvas"), { width: img.width * k, height: img.height * k });
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return new Promise((done) => c.toBlob(done, "image/jpeg", 0.82));
}


// Demo mode: on your computer, or on a deployed site with VITE_DEMO=true. It stays off once Supabase is connected.
export const DEMO_ON = import.meta.env.DEV || import.meta.env.VITE_DEMO === "true";
