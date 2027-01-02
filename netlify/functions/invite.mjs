// Runs on Netlify's servers, so the service role key never reaches the browser.
const PERMS = ["listings", "delete"];
const reply = (status, message) => Response.json({ message }, { status });

export default async (req) => {
  const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: anon, SUPABASE_SERVICE_ROLE_KEY: service, URL: site } = process.env;
  if (req.method !== "POST") return reply(405, "Not allowed.");
  if (!url || !anon || !service) return reply(500, "Invitations are not set up on the server.");
  const who = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anon, Authorization: req.headers.get("authorization") || "" } });
  if (!who.ok) return reply(401, "Sign in again.");
  const { id } = await who.json();
  const head = { apikey: service, ...(service.startsWith("eyJ") && { Authorization: `Bearer ${service}` }), "Content-Type": "application/json" };
  const admin = await fetch(`${url}/rest/v1/staff?user_id=eq.${id}&is_admin=is.true&active=is.true&select=user_id`, { headers: head });
  if (!admin.ok || !(await admin.json()).length) return reply(403, "Only the administrator can invite staff.");
  const { email, name, perms = [], reset } = await req.json();
  if (reset) {
    // A one-time link for the admin to hand over. No email is sent.
    const found = await fetch(`${url}/rest/v1/staff?user_id=eq.${encodeURIComponent(reset)}&is_admin=is.false&active=is.true&select=email`, { headers: head });
    const [person] = found.ok ? await found.json() : [];
    if (!person) return reply(404, "No active staff member found.");
    const made = await fetch(`${url}/auth/v1/admin/generate_link`, { method: "POST", headers: head, body: JSON.stringify({ type: "recovery", email: person.email, redirect_to: `${site}/` }) });
    const out = await made.json();
    return made.ok && out.action_link ? Response.json({ link: out.action_link }) : reply(400, out.msg || "The link was not created.");
  }
  const sent = await fetch(`${url}/auth/v1/invite?redirect_to=${encodeURIComponent(site + "/")}`, { method: "POST", headers: head, body: JSON.stringify({ email }) });
  const user = await sent.json();
  if (!sent.ok) return reply(400, user.msg || user.message || "The invitation was not sent.");
  const row = await fetch(`${url}/rest/v1/staff`, { method: "POST", headers: head, body: JSON.stringify({ user_id: user.id, email, name, perms: perms.filter((p) => PERMS.includes(p)) }) });
  return row.ok ? reply(200, "Invitation sent.") : reply(500, "Invited, but access was not saved. Delete the user in Supabase and try again.");
};
