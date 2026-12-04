# Project guidance

## Architecture and status

- SpeakMate AI uses Vite, React, TypeScript, TanStack Start/Router, Tailwind and Supabase. Routes live in `src/routes`; `src/routeTree.gen.ts` is generated—do not edit it manually.
- `src/lib/supabase.ts` provides the Supabase client. Auth and onboarding use Supabase; `public.profiles` is defined in `supabase/migrations/20261201000000_profiles.sql`. Blink's separate client is in `src/blink/client.ts`; do not assume the two databases are interchangeable.
- Some learning content and completion indicators are static samples. Gemini and a Supabase Edge Function are not implemented in this repository. Do not describe these as live without verifying them.

## Development

- See README.md for local setup, Supabase configuration, migration review, and the planned Gemini security checklist.
- Use Bun scripts from `package.json`. `bun run lint:css` and `bun run lint` modify CSS through `--fix`.
- Preserve unrelated code and existing environment files. Review existing migrations and production schema before making database changes; never reset a shared database.
- Browser `VITE_` variables are public. Never expose Supabase secret/service-role keys, Gemini keys, or other credentials in client bundles or tracked files. Put any future Gemini key in Supabase Edge Function secrets.
- Future AI functions must verify the user's Supabase JWT, authorize requests, validate inputs, enforce server-side usage limits, limit upstream calls, and avoid leaking sensitive data in responses or logs. CORS alone is not authentication.
