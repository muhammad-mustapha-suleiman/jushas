# J'USHAS Properties

Run: `npm install`, then `npm run dev`. Build: `npm run build` (deploy `dist/`).

## Go live
1. Create a Supabase project, run `supabase/schema.sql`, then `supabase/002_grants_and_stages.sql`.
2. In Authentication, **turn off public sign-ups** (any signed-in user counts as staff), then add staff users.
3. Copy `.env.example` to `.env` and fill in the URL and anon key. Never use the service role key.

## Pages
- `/#/admin`: staff dashboard and listings.
- `/#/feedback`: send this link to clients after an inspection or deal. Ratings are anonymous and not verified.

## Before launch
Replace sample listings, approve the privacy text, and add spam protection to the public forms.
