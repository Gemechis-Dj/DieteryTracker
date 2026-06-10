"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const [email,   setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [sent,    setSent]    = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-dt-bg flex items-center justify-center px-4">
        <div className="w-full max-w-[400px] text-center fade-up">
          <div className="text-5xl mb-6">🔑</div>
          <h2 className="text-2xl font-bold text-dt-text mb-3" style={{ fontFamily:"Syne,sans-serif" }}>
            Reset link sent
          </h2>
          <p className="text-dt-muted text-sm leading-relaxed mb-8">
            Check <span className="text-dt-text font-medium">{email}</span> for a password reset link.
            It expires in 1 hour.
          </p>
          <Link href="/login" className="text-dt-accent hover:text-dt-accent/70 text-sm font-semibold">
            ← Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dt-bg flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[400px] fade-up">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-dt-accent mb-5">
            <span className="text-dt-bg font-black text-2xl" style={{ fontFamily:"Syne,sans-serif" }}>D</span>
          </div>
          <h1 className="text-2xl font-bold text-dt-text mb-2" style={{ fontFamily:"Syne,sans-serif" }}>
            Reset password
          </h1>
          <p className="text-dt-muted text-sm">Enter your email and we'll send a reset link.</p>
        </div>

        <div className="card p-8">
          {error && <div className="error-box mb-6">{error}</div>}

          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="label">Email address</label>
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
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Sending…" : "Send Reset Link"}
            </button>
          </form>
        </div>

        <p className="text-center text-dt-muted text-sm mt-6">
          Remember it?{" "}
          <Link href="/login" className="text-dt-accent hover:text-dt-accent/70 font-semibold transition-colors">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
