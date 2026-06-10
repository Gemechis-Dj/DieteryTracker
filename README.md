# DiateryTracker — Day 1 Setup Guide

> Tell us what you ate. We'll tell you what to eat next.

## Deploy in 4 steps (~20 minutes)

---

### Step 1 — Supabase (5 min)

1. Go to [supabase.com](https://supabase.com) → New Project
2. Name it `diaterytracker`, pick a region closest to your users
3. **SQL Editor → New Query** → paste the entire contents of `supabase/schema.sql` → Run
4. **Settings → API** → copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

**Enable Google OAuth:**
- Supabase Dashboard → Authentication → Providers → Google → Enable
- Create Google OAuth credentials at [console.cloud.google.com](https://console.cloud.google.com)
  - Authorized redirect URI: `https://your-project-id.supabase.co/auth/v1/callback`
- Paste Client ID + Secret into Supabase

---

### Step 2 — Local dev (2 min)

```bash
git clone https://github.com/yourusername/diaterytracker
cd diaterytracker
cp .env.local.example .env.local
# Fill in your Supabase URL and anon key
npm install
npm run dev
# → http://localhost:3000
```

---

### Step 3 — Vercel (5 min)

1. Push repo to GitHub
2. Go to [vercel.com](https://vercel.com) → Import Project → select your repo
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL` = your Vercel URL
4. Deploy → get live URL

**Add Vercel URL to Supabase:**
- Supabase → Authentication → URL Configuration
- Site URL: `https://your-app.vercel.app`
- Redirect URLs: `https://your-app.vercel.app/auth/callback`

---

### Step 4 — GitHub Actions (3 min)

Add these secrets to GitHub → Settings → Secrets:
- `VERCEL_TOKEN` — from vercel.com/account/tokens
- `VERCEL_ORG_ID` — from `vercel env pull` output
- `VERCEL_PROJECT_ID` — from `vercel env pull` output

Now every `git push main` auto-deploys.

---

## Project structure

```
app/
  (auth)/login          → Sign In page
  (auth)/signup         → Sign Up page  
  (auth)/forgot-password→ Password reset
  (app)/dashboard       → Main app (Day 4+ adds real data)
  (app)/profile-setup   → 3-step onboarding
  auth/callback         → Supabase OAuth handler
components/auth/        → GoogleIcon
lib/supabase/
  client.ts             → Browser Supabase client
  server.ts             → Server Supabase client
middleware.ts           → Route protection (no auth = /login)
supabase/schema.sql     → Full DB schema + RLS + triggers
```

## What's in Day 2 →

- Full profile editing
- Nutrition goal calculator (TDEE-based auto-fill)
- USDA FoodData Central API integration
