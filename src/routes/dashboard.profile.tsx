import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import { Shield, LogOut, AlertTriangle, User, Moon, Sun } from "lucide-react";
import { useSession, useProfile, firstName } from "@/lib/session";
import { useTheme } from "@/lib/theme";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/dashboard/profile")({ component: Profile });

function Profile() {
  const navigate = useNavigate();
  const { user } = useSession();
  const { profile } = useProfile(user);
  const { theme, toggle } = useTheme();

  async function signOut() { await supabase.auth.signOut(); navigate({ to: "/login" }); }

  const initials = (profile?.full_name ?? user?.email ?? "U")
    .split(/\s+/).slice(0,2).map(s => s[0]?.toUpperCase() ?? "").join("");

  return (
    <DashboardShell title="Profile & Settings">
      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <div className="card-elevated p-6 text-center">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-navy-deep font-display text-2xl font-semibold text-white">{initials || "U"}</span>
          <h2 className="mt-4 font-display text-xl font-semibold text-foreground">{profile?.full_name ?? firstName(user?.email) ?? "Your profile"}</h2>
          <p className="mt-1 truncate text-sm text-muted-foreground">{profile?.email ?? user?.email}</p>
          <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-soft px-2.5 py-0.5 text-xs font-semibold text-emerald">
            <Shield className="h-3 w-3" /> {profile?.kyc_status === "verified" ? "Verified" : "Pending verification"}
          </span>
        </div>

        <div className="space-y-5">
          <div className="card-elevated overflow-hidden">
            <div className="flex items-center gap-2 border-b border-hairline p-5">
              <User className="h-5 w-5 text-navy-deep" />
              <h3 className="font-display text-lg font-semibold text-foreground">Personal details</h3>
            </div>
            <div className="divide-y divide-hairline">
              <Row k="Full name" v={profile?.full_name} />
              <Row k="Email" v={profile?.email ?? user?.email} />
              <Row k="Phone" v={profile?.phone} />
              <Row k="Date of birth" v={profile?.date_of_birth} />
              <Row k="Address" v={profile?.address} />
              <Row k="Country" v={profile?.country} />
              <Row k="Account number" v={profile?.account_number} />
              <Row k="Occupation" v={profile?.occupation} />
              <Row k="Source of funds" v={profile?.source_of_funds} />
            </div>
          </div>

          <div className="card-elevated p-5">
            <h3 className="font-display text-lg font-semibold text-foreground">Appearance</h3>
            <button onClick={toggle} className="mt-3 flex w-full items-center justify-between rounded-xl border border-hairline bg-card p-4 text-left">
              <span className="flex items-center gap-3 text-sm text-foreground">
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {theme === "dark" ? "Light mode" : "Dark mode"}
              </span>
              <span className="text-xs text-muted-foreground">Tap to switch</span>
            </button>
          </div>

          <div className="card-elevated p-6">
            <h3 className="font-display text-lg font-semibold text-foreground">Danger zone</h3>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <button onClick={signOut} className="flex items-center justify-center gap-2 rounded-xl border border-hairline bg-card py-2.5 text-sm font-medium text-foreground hover:bg-accent">
                <LogOut className="h-4 w-4" /> Log out
              </button>
              <button className="flex items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-card py-2.5 text-sm font-medium text-destructive hover:bg-destructive/5">
                <AlertTriangle className="h-4 w-4" /> Close account
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

function Row({ k, v }: { k: string; v: any }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] items-center gap-3 px-5 py-3.5 text-sm">
      <span className="text-muted-foreground">{k}</span>
      <span className="truncate text-right font-medium text-foreground">{v || "—"}</span>
    </div>
  );
}