"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { GoogleIcon } from "@/components/auth/GoogleIcon";

export default function LoginPage() {
  const router   = useRouter();
  const supabase = createClient();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  // ── Email / password login ──────────────────────────────────────────────
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  // ── Google OAuth ────────────────────────────────────────────────────────
  const handleGoogleLogin = async () => {
    setGLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setError(error.message);
      setGLoading(false);
    }
    // On success Supabase redirects — no need to do anything else
  };

  return (
    <div className="min-h-screen bg-dt-bg flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[400px] fade-up">

        {/* ── Logo ── */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-dt-accent mb-5">
            <span className="text-dt-bg font-black text-2xl" style={{ fontFamily:"Syne,sans-serif" }}>D</span>
          </div>
          <h1 className="text-2xl font-bold text-dt-text mb-2" style={{ fontFamily:"Syne,sans-serif" }}>
            Welcome back
          </h1>
          <p className="text-dt-muted text-sm">Sign in to your DiateryTracker account</p>
        </div>

        {/* ── Card ── */}
        <div className="card p-8">

          {error && <div className="error-box mb-6">{error}</div>}

          {/* Google OAuth — primary CTA */}
          <button onClick={handleGoogleLogin} disabled={gLoading} className="btn-ghost mb-6">
            {gLoading ? (
              <span className="text-dt-muted text-sm">Redirecting…</span>
            ) : (
              <>
                <GoogleIcon />
                <span>Continue with Google</span>
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-dt-border" />
            <span className="text-dt-muted text-xs">or continue with email</span>
            <div className="flex-1 h-px bg-dt-border" />
          </div>

          {/* Email / Password form */}
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input
                className="input-field"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="label" style={{ marginBottom: 0 }}>Password</label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-dt-accent hover:text-dt-accent/70 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                className="input-field"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary mt-2">
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>
        </div>

        {/* Footer link */}
        <p className="text-center text-dt-muted text-sm mt-6">
          No account?{" "}
          <Link href="/signup" className="text-dt-accent hover:text-dt-accent/70 font-semibold transition-colors">
            Create one free →
          </Link>
        </p>
      </div>
    </div>
  );
}
