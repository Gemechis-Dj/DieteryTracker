-- ═══════════════════════════════════════════════════════════════════════════
-- DIATERYTRACKER — DATABASE SCHEMA  (Day 1 tables)
-- Run: Supabase Dashboard → SQL Editor → New Query → Run
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── PROFILES ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.profiles (
  id               UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name             TEXT,
  age              INTEGER     CHECK (age BETWEEN 13 AND 120),
  weight_lbs       NUMERIC(6,2),
  goal             TEXT        CHECK (goal IN ('muscle_gain','weight_loss','maintenance','performance')),
  daily_calories   INTEGER     DEFAULT 2000,
  protein_g        INTEGER     DEFAULT 150,
  carbs_g          INTEGER     DEFAULT 200,
  fat_g            INTEGER     DEFAULT 65,
  restrictions     TEXT[]      DEFAULT '{}',
  created_at       TIMESTAMPTZ DEFAULT NOW(),
  updated_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ─── MEALS ─────────────────────────────────────────────────────────────────
-- Day 4 wires this up. Schema created now so queries don't fail.
CREATE TABLE IF NOT EXISTS public.meals (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name         TEXT        NOT NULL,
  calories     INTEGER     NOT NULL CHECK (calories >= 0),
  protein_g    NUMERIC(6,1) DEFAULT 0,
  carbs_g      NUMERIC(6,1) DEFAULT 0,
  fat_g        NUMERIC(6,1) DEFAULT 0,
  logged_at    TIMESTAMPTZ  DEFAULT NOW(),
  created_at   TIMESTAMPTZ  DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS meals_user_logged_idx ON public.meals (user_id, logged_at DESC);

-- ─── AI RECOMMENDATIONS ────────────────────────────────────────────────────
-- Day 5 activates this. Schema ready now.
CREATE TABLE IF NOT EXISTS public.ai_recommendations (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  analysis    TEXT,
  meals_json  JSONB,
  recs_json   JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS ai_recs_user_idx ON public.ai_recommendations (user_id, created_at DESC);


-- ═══════════════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY (RLS)
-- Without this, authenticated user A can read user B's meals. Never skip this.
-- ═══════════════════════════════════════════════════════════════════════════
ALTER TABLE public.profiles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_recommendations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Own profile"          ON public.profiles           FOR ALL USING (auth.uid() = id);
CREATE POLICY "Own meals"            ON public.meals              FOR ALL USING (auth.uid() = user_id);
ALTER TABLE public.ai_recommendations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own recommendations"  ON public.ai_recommendations FOR ALL USING (auth.uid() = user_id);


-- ═══════════════════════════════════════════════════════════════════════════
-- TRIGGER: Auto-update updated_at on profiles
-- ═══════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_updated_at ON public.profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();


-- ═══════════════════════════════════════════════════════════════════════════
-- TRIGGER: Auto-create blank profile row when a new user signs up
-- Prevents the profile-setup redirect loop for Google OAuth users
-- ═══════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
