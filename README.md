# SpeakMate AI

A React and TypeScript English-learning app built with Vite, TanStack Start/Router and Tailwind CSS. Supabase handles the implemented authentication and onboarding profile flows.

## Current status

- Email/password signup, login, password recovery, Google OAuth and onboarding profile reads/writes are wired to Supabase, but require a configured project and should be tested in the target environment.
- `supabase/migrations/20261201000000_profiles.sql` defines the profile table and owner-only RLS policies. Its application to any particular Supabase project has not been verified.
- Lessons include static sample content and completion figures, not saved learning activity. Do not assume dashboard or progress figures are live data without checking their implementation.
- **Gemini integration is pending:** there is no Supabase Edge Function or Gemini client in this repository. The security design below is a proposed implementation, not a deployed feature.

## Local setup

Prerequisites: Bun, a compatible Node.js runtime for Vite, and a Supabase project. Supabase CLI and Docker are optional for a local Supabase stack.

```sh
bun install
# If .env.local does not already exist:
cp -n .env.example .env.local
# Fill in .env.local with your own public Supabase project values.
bun run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:3000`). Restart the dev server after changing environment variables. Public pages can render without Supabase configuration, but authenticated requests fail until the URL and key are supplied.

```sh
bun run build       # production build and static output finalization
bun run preview     # preview the build
bun run lint:types  # TypeScript
bun run lint:js     # ESLint
bun run lint:css    # Stylelint; automatically modifies CSS via --fix
bun run lint        # runs all three; also modifies CSS
```

## Supabase setup

1. Create a Supabase project. Copy its project URL and **publishable** key (or legacy anon key) into `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`. These are browser-visible, not secrets. Never use a service-role or secret key in a `VITE_` variable.
2. Enable email authentication and configure the site URL and allowed redirect URLs in Supabase Auth for each environment. Include `http://localhost:3000/reset-password` and `http://localhost:3000/login?oauth=google`, as well as the equivalent URLs for each deployed origin. Signup confirmation uses the configured Supabase site URL. Restrict production redirect URLs to trusted origins.
3. For Google sign-in, configure the Google provider in Supabase Auth with Google OAuth credentials and configure Google's authorized callback URL as shown in the Supabase dashboard. Google redirects to Supabase; Supabase then redirects to the app's `/login?oauth=google` URL. Verify both local and deployed flows.
4. Apply the profile migration as described below. Verify email confirmation, sign-in, recovery and onboarding with a real test account and verify a second account cannot read or modify the first account's profile.

The Supabase client is in `src/lib/supabase.ts`; onboarding saves to `public.profiles` with the authenticated user's ID. The separate Blink client in `src/blink/client.ts` uses optional `VITE_BLINK_PROJECT_ID` and `VITE_BLINK_PUBLISHABLE_KEY`; do not confuse Blink's database with the Supabase database.

## Migrations

The repository contains one Supabase SQL migration: `supabase/migrations/20261201000000_profiles.sql`. Review it against any existing `public.profiles` table first: `CREATE TABLE IF NOT EXISTS` does not reconcile an incompatible existing schema, and the migration replaces policies of the same names. Back up existing data before changing a shared project.

For a new remote project, either run the reviewed SQL in the Supabase SQL editor, or initialize/link the Supabase CLI for this repository and use `supabase db push` after reviewing its proposed changes. This repository does not currently contain a Supabase CLI `config.toml`; `supabase init` is needed before CLI workflows. For a local stack, initialize the CLI, run `supabase start`, then use `supabase db reset` to apply local migrations. **Reset destroys local database data.** Obtain the local API URL and public key from the CLI output and configure `.env.local` accordingly. Never reset a remote or shared database as a setup shortcut.

## Planned secure Gemini Edge Function

This section is a design and deployment checklist, not an existing implementation. Do not call Gemini directly from the browser or commit its API key.

- Implement a Supabase Edge Function under `supabase/functions/` and authenticate every request using a verified Supabase user JWT; derive the user identity from the verified token, never a request body. Keep gateway JWT verification enabled and perform appropriate authorization in the function. Handle CORS preflight separately; CORS is not authorization.
- Validate and cap request size and content, choose server-controlled model/configuration, set upstream timeouts, enforce per-user rate/usage limits server-side, and return sanitized errors. Do not log prompts, tokens, or credentials unnecessarily. Add tests for unauthenticated requests, authorization, limits, and upstream failure.
- Store `GEMINI_API_KEY` only in Supabase Edge Function secrets using the Supabase dashboard or a securely managed secrets file with the CLI. Never put it in `.env.example`, a `VITE_` variable, browser code, or source control. Do not expose the Supabase service-role key to clients.
- Once implemented and tested locally, deploy with the Supabase CLI (`supabase functions deploy <function-name>`), then invoke from the client with the user's session. Verify deployment, authentication, abuse protection, billing and error handling before marking the feature complete.

No function, migration, secret, or remote configuration is deployed by this documentation.
