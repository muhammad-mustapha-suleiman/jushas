export default async () => {
  const res = await fetch(
    `${process.env.VITE_SUPABASE_URL}/rest/v1/items?select=id&limit=1`,
    { headers: { apikey: process.env.VITE_SUPABASE_ANON_KEY } }
  );
  if (!res.ok) throw new Error(`Ping failed: ${res.status}`);
};

export const config = { schedule: "0 */8 * * *" };
