# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server on localhost:3000
npm run build    # Production build
npm run lint     # Next.js ESLint linter
```

There is no test suite configured in this project.

## Environment Setup

Copy `.env.local.example` to `.env.local` and populate:
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon key
- `NEXT_PUBLIC_APP_URL` — App base URL (e.g. `http://localhost:3000`)

The database schema lives in `supabase/schema.sql`. Apply it manually in the Supabase SQL editor.

## Architecture

**Next.js 15 App Router** with two route groups:

- `app/(auth)/` — Public routes: `/login`, `/signup`, `/forgot-password`
- `app/(app)/` — Protected routes: `/dashboard`, `/profile-setup`
- `app/auth/callback/` — Supabase OAuth redirect handler
- `middleware.ts` — Runs on every request; validates session via `supabase.auth.getUser()` (not `getSession()`), redirects unauthenticated users to `/login` and authenticated users away from auth pages

**Supabase clients — use the right one:**
- `lib/supabase/client.ts` → browser/Client Components (`createBrowserClient`)
- `lib/supabase/server.ts` → Server Components and Server Actions (`createServerClient` with cookie handling)

Always prefer `getUser()` over `getSession()` for auth checks — `getUser()` hits the Supabase server and cannot be spoofed via manipulated cookies.

**Database schema** (in `supabase/schema.sql`):
- `profiles` — One row per user (FK to `auth.users`), stores name, age, weight, goal, macro targets, and dietary restrictions array. Auto-created by trigger on user signup.
- `meals` — Meal log entries per user (Day 4 feature, not yet wired to UI). Index on `(user_id, logged_at DESC)`.
- `ai_recommendations` — AI analysis results per user (Day 5 feature). Index on `(user_id, created_at DESC)`.

All tables have RLS enabled. Policies enforce `auth.uid() = user_id`. Never disable RLS or bypass policies.

## Styling

Tailwind CSS with a custom dark theme defined in `tailwind.config.ts`. Key custom tokens:
- Colors prefixed `dt-` (e.g. `dt-accent` = lime `#B4F243`, `dt-coral` = `#FF6B4A`, `dt-cyan` = `#42D9C8`)
- Fonts: Syne (headings), DM Sans (body)

Reusable component classes are defined in `app/globals.css` under `@layer components`: `.btn-primary`, `.btn-secondary`, `.input-field`, `.card`. Use these instead of repeating Tailwind utility strings.

The app is dark-mode only — there is no light mode.

## Key Conventions

- Form state is managed with `useState` in Client Components. There is no form library.
- The profile-setup flow uses a 3-step wizard pattern (step index in local state). The steps are: basics → goals → dietary restrictions.
- The root `app/page.tsx` checks auth + profile completion to decide where to redirect the user on load.
- TypeScript strict mode is on. Avoid `any`.
- Path alias `@/*` maps to the project root.
