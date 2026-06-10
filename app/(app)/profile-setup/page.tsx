"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const GOALS = [
  { id: "muscle_gain",    label: "Build Muscle",       emoji: "💪" },
  { id: "weight_loss",    label: "Lose Weight",         emoji: "🔥" },
  { id: "maintenance",    label: "Maintain Weight",     emoji: "⚖️"  },
  { id: "performance",    label: "Athletic Performance", emoji: "🏃" },
];

const RESTRICTIONS = [
  "Vegetarian", "Vegan", "Gluten-free", "Dairy-free",
  "Halal", "Kosher", "No pork", "No shellfish", "Keto", "Low sodium",
];

export default function ProfileSetupPage() {
  const router   = useRouter();
  const supabase = createClient();

  const [step,         setStep]         = useState(1); // 1 = basics, 2 = goals, 3 = restrictions
  const [name,         setName]         = useState("");
  const [age,          setAge]          = useState("");
  const [weightLbs,    setWeightLbs]    = useState("");
  const [goal,         setGoal]         = useState("");
  const [dailyCals,    setDailyCals]    = useState("2000");
  const [proteinG,     setProteinG]     = useState("150");
  const [carbsG,       setCarbsG]       = useState("200");
  const [fatG,         setFatG]         = useState("65");
  const [restrictions, setRestrictions] = useState<string[]>([]);
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState<string | null>(null);

  const toggleRestriction = (r: string) =>
    setRestrictions(prev =>
      prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]
    );

  const handleSave = async () => {
    setLoading(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }

    const { error } = await supabase.from("profiles").upsert({
      id:               user.id,
      name:             name.trim(),
      age:              parseInt(age),
      weight_lbs:       parseFloat(weightLbs),
      goal,
      daily_calories:   parseInt(dailyCals),
      protein_g:        parseInt(proteinG),
      carbs_g:          parseInt(carbsG),
      fat_g:            parseInt(fatG),
      restrictions,
      updated_at:       new Date().toISOString(),
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  };

  // ── Step indicator ──────────────────────────────────────────────────────
  const Step = ({ n, label }: { n: number; label: string }) => (
    <div className="flex items-center gap-2">
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
        step >= n ? "bg-dt-accent text-dt-bg" : "bg-dt-s3 text-dt-muted"
      }`}>{n}</div>
      <span className={`text-xs font-medium hidden sm:block ${step >= n ? "text-dt-text" : "text-dt-muted"}`}>
        {label}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-dt-bg flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-[440px] fade-up">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-dt-text mb-2" style={{ fontFamily:"Syne,sans-serif" }}>
            Set up your profile
          </h1>
          <p className="text-dt-muted text-sm">Takes 60 seconds. Makes every AI recommendation accurate.</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <Step n={1} label="Basics" />
          <div className="flex-1 h-px bg-dt-border max-w-[40px]" />
          <Step n={2} label="Goals" />
          <div className="flex-1 h-px bg-dt-border max-w-[40px]" />
          <Step n={3} label="Dietary" />
        </div>

        <div className="card p-8">
          {error && <div className="error-box mb-6">{error}</div>}

          {/* ── Step 1: Basics ── */}
          {step === 1 && (
            <div className="space-y-4 fade-up">
              <h2 className="text-lg font-bold text-dt-text" style={{ fontFamily:"Syne,sans-serif" }}>
                About you
              </h2>
              <div>
                <label className="label">Your name</label>
                <input className="input-field" placeholder="Geme" value={name}
                  onChange={e => setName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Age</label>
                  <input className="input-field" type="number" placeholder="28"
                    value={age} onChange={e => setAge(e.target.value)} min="13" max="100" />
                </div>
                <div>
                  <label className="label">Weight (lbs)</label>
                  <input className="input-field" type="number" placeholder="185"
                    value={weightLbs} onChange={e => setWeightLbs(e.target.value)} min="50" max="600" />
                </div>
              </div>
              <button
                onClick={() => setStep(2)}
                disabled={!name || !age || !weightLbs}
                className="btn-primary mt-2"
              >
                Continue →
              </button>
            </div>
          )}

          {/* ── Step 2: Goals ── */}
          {step === 2 && (
            <div className="space-y-5 fade-up">
              <h2 className="text-lg font-bold text-dt-text" style={{ fontFamily:"Syne,sans-serif" }}>
                Your nutrition goal
              </h2>

              <div className="grid grid-cols-2 gap-2">
                {GOALS.map(g => (
                  <button
                    key={g.id}
                    onClick={() => setGoal(g.id)}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      goal === g.id
                        ? "border-dt-accent bg-dt-accent/10 text-dt-accent"
                        : "border-dt-border bg-dt-s3 text-dt-muted hover:border-dt-accent/30"
                    }`}
                  >
                    <div className="text-2xl mb-2">{g.emoji}</div>
                    <div className="text-xs font-semibold">{g.label}</div>
                  </button>
                ))}
              </div>

              <div>
                <label className="label">Daily calorie target</label>
                <input className="input-field" type="number" value={dailyCals}
                  onChange={e => setDailyCals(e.target.value)} min="1000" max="6000" />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { label:"Protein (g)", val:proteinG, set:setProteinG },
                  { label:"Carbs (g)",   val:carbsG,   set:setCarbsG   },
                  { label:"Fat (g)",     val:fatG,      set:setFatG     },
                ].map(({ label, val, set }) => (
                  <div key={label}>
                    <label className="label">{label}</label>
                    <input className="input-field" type="number" value={val}
                      onChange={e => set(e.target.value)} min="0" max="1000" />
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(1)}
                  className="flex-1 bg-dt-s3 border border-dt-border text-dt-muted rounded-2xl py-3 text-sm font-medium transition-all hover:border-dt-border/70">
                  ← Back
                </button>
                <button onClick={() => setStep(3)} disabled={!goal}
                  className="flex-1 btn-primary" style={{ width:"auto" }}>
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* ── Step 3: Dietary restrictions ── */}
          {step === 3 && (
            <div className="space-y-5 fade-up">
              <div>
                <h2 className="text-lg font-bold text-dt-text mb-1" style={{ fontFamily:"Syne,sans-serif" }}>
                  Dietary restrictions
                </h2>
                <p className="text-dt-muted text-xs">Optional — select all that apply.</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {RESTRICTIONS.map(r => (
                  <button
                    key={r}
                    onClick={() => toggleRestriction(r)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                      restrictions.includes(r)
                        ? "border-dt-accent bg-dt-accent/10 text-dt-accent"
                        : "border-dt-border bg-dt-s3 text-dt-muted hover:border-dt-accent/30"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(2)}
                  className="flex-1 bg-dt-s3 border border-dt-border text-dt-muted rounded-2xl py-3 text-sm font-medium transition-all">
                  ← Back
                </button>
                <button onClick={handleSave} disabled={loading}
                  className="flex-1 btn-primary" style={{ width:"auto" }}>
                  {loading ? "Saving…" : "Start Tracking →"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
