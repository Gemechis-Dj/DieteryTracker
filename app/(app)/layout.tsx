// ─── PROTECTED LAYOUT ────────────────────────────────────────────────────────
// All routes under (app)/ require an authenticated session.
// Middleware already handles redirect — this is a safety net + layout wrapper.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-dt-bg">
      {children}
    </div>
  );
}
