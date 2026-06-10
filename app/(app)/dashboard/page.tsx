// ─── DASHBOARD (Shell — Day 4 wires in real data) ────────────────────────────
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/profile-setup");

  return (
    <div className="min-h-screen bg-dt-bg flex items-center justify-center px-4">
      <div className="text-center fade-up max-w-sm">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-dt-accent mb-6">
          <span className="text-dt-bg font-black text-3xl" style={{ fontFamily:"Syne,sans-serif" }}>D</span>
        </div>
        <h1 className="text-3xl font-bold text-dt-text mb-3" style={{ fontFamily:"Syne,sans-serif" }}>
          You're in, {profile.name || "there"} 👋
        </h1>
        <p className="text-dt-muted text-sm leading-relaxed mb-8">
          Auth is live. Profile saved. Day 1 complete.
          <br />
          Day 4 wires in your full meal tracking dashboard.
        </p>
        <div className="bg-dt-s2 border border-dt-border rounded-2xl p-5 text-left space-y-3">
          {[
            { label: "Email",    val: user.email },
            { label: "Goal",     val: profile.goal      || "Not set" },
            { label: "Calories", val: profile.daily_calories ? `${profile.daily_calories} kcal` : "Not set" },
            { label: "Protein",  val: profile.protein_g      ? `${profile.protein_g}g` : "Not set" },
          ].map(({ label, val }) => (
            <div key={label} className="flex justify-between text-sm">
              <span className="text-dt-muted">{label}</span>
              <span className="text-dt-text font-medium">{val}</span>
            </div>
          ))}
        </div>
        <form action="/auth/signout" method="POST" className="mt-6">
          <button className="text-dt-muted hover:text-dt-coral text-sm transition-colors">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
