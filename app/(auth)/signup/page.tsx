"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { GoogleIcon } from "@/components/auth/GoogleIcon";

// Visual password strength indicator
function StrengthBar({ password }: { password: string }) {
  const score =
    (password.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(password) ? 1 : 0) +
    (/[0-9]/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = ["", "#FF6B4A", "#FFD666", "#42D9C8", "#B4F243"];

  if (!password) return null;
  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map(i => (
          <div
            key={i}
            className="flex-1 h-1 rounded-full transition-all duration-300"
            style={{ background: i <= score ? colors[score] : "#1E2B1E" }}
          />
        ))}
      </div>
      <p className="text-xs" style={{ color: colors[score] }}>{labels[score]}</p>
    </div>
  );
}

export default function SignupPage() {
  const router   = useRouter();
  const supabase = createClient();

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [error,    setError]    = useState<string | null>(null);
  const [success,  setSuccess]  = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    // Supabase sends a confirmation email
    setSuccess(true);
    setLoading(false);
  };

  const handleGoogleSignup = async () => {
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
  };

  if (success) {
    return (
      <div className="min-h-screen bg-dt-bg flex items-center justify-center px-4">
        <div className="w-full max-w-[400px] text-center fade-up">
          <div className="text-5xl mb-6">📬</div>
          <h2 className="text-2xl font-bold text-dt-text mb-3" style={{ fontFamily:"Syne,sans-serif" }}>
            Check your email
          </h2>
          <p className="text-dt-muted text-sm leading-relaxed mb-8">
            We sent a confirmation link to <span className="text-dt-text font-medium">{email}</span>.
            Click it to activate your account — then start logging.
          </p>
          <Link href="/login" className="text-dt-accent hover:text-dt-accent/70 text-sm font-semibold">
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dt-bg flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[400px] fade-up">

        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-dt-accent mb-5">
            <span className="text-dt-bg font-black text-2xl" style={{ fontFamily:"Syne,sans-serif" }}>D</span>
          </div>
          <h1 className="text-2xl font-bold text-dt-text mb-2" style={{ fontFamily:"Syne,sans-serif" }}>
            Create your account
          </h1>
          <p className="text-dt-muted text-sm">Free. No credit card. Start logging in 60 seconds.</p>
        </div>

        <div className="card p-8">
          {error && <div className="error-box mb-6">{error}</div>}

          {/* Google — primary CTA */}
          <button onClick={handleGoogleSignup} disabled={gLoading} className="btn-ghost mb-6">
            {gLoading ? (
              <span className="text-dt-muted text-sm">Redirecting…</span>
            ) : (
              <>
                <GoogleIcon />
                <span>Sign up with Google</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-dt-border" />
            <span className="text-dt-muted text-xs">or use email</span>
            <div className="flex-1 h-px bg-dt-border" />
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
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
              <label className="label">Password</label>
              <input
                className="input-field"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                required
                autoComplete="new-password"
                minLength={8}
              />
              <StrengthBar password={password} />
            </div>

            <button type="submit" disabled={loading} className="btn-primary mt-2">
              {loading ? "Creating account…" : "Create Free Account"}
            </button>
          </form>

          <p className="text-dt-muted text-xs text-center mt-5 leading-relaxed">
            By signing up you agree to our{" "}
            <span className="text-dt-accent">Terms</span> and{" "}
            <span className="text-dt-accent">Privacy Policy</span>.
          </p>
        </div>

        <p className="text-center text-dt-muted text-sm mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-dt-accent hover:text-dt-accent/70 font-semibold transition-colors">
            Sign in →
          </Link>
        </p>
      </div>
    </div>
  );
}
