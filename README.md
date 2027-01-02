# J-UsHas Properties

Run: `npm install`, then `npm run dev`. Build: `npm run build` (deploy `dist/`).

## Go live
1. Create a Supabase project, run `supabase/schema.sql`, then `supabase/002_grants_and_stages.sql`.
2. Run `supabase/003_staff_access.sql`. In Authentication, turn off public sign-ups.
3. In Authentication > Users, create the administrator, then run the commented line at the end of `003_staff_access.sql` with that email.
4. In Authentication > URL Configuration, set the Site URL to your Netlify address and add it (with `/`) to Redirect URLs.
5. In Netlify, add `SUPABASE_SERVICE_ROLE_KEY` as a secret. Never put it in a `VITE_` variable.
6. Copy `.env.example` to `.env` and fill in the URL and publishable key.

## Pages
- `/#/admin`: staff can add, edit, rename and delete properties. The administrator also manages staff access.
- The enquiry form opens WhatsApp with the message filled in. Nothing is stored.

## Before launch
Add your listings, approve the privacy text, and add spam protection to the public forms.
