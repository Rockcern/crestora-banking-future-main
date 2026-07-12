import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";
import {
  LayoutDashboard, ArrowLeftRight, CreditCard, Grid3x3, User, Bell, Menu, X,
  Home as HomeIcon, Search, LogOut, Settings, ShieldCheck, Moon, Sun, PlusCircle,
} from "lucide-react";
import { LogoMark, Logo } from "@/components/brand/Logo";
import { useTheme } from "@/lib/theme";
import { supabase } from "@/integrations/supabase/client";
import { firstName, useProfile, useSession } from "@/lib/session";

const nav = [
  { label: "Overview", to: "/dashboard" as const, icon: LayoutDashboard },
  { label: "Deposit", to: "/dashboard/deposit" as const, icon: PlusCircle },
  { label: "Withdraw", to: "/dashboard/withdraw" as const, icon: ArrowLeftRight },
  { label: "Cards", to: "/dashboard/cards" as const, icon: CreditCard },
  { label: "Services", to: "/dashboard/services" as const, icon: Grid3x3 },
  { label: "Profile", to: "/dashboard/profile" as const, icon: User },
];

const bottomNav = [
  { label: "Home", to: "/dashboard" as const, icon: HomeIcon },
  { label: "Deposit", to: "/dashboard/deposit" as const, icon: PlusCircle },
  { label: "Send", to: "/dashboard/withdraw" as const, icon: ArrowLeftRight },
  { label: "Cards", to: "/dashboard/cards" as const, icon: CreditCard },
  { label: "Profile", to: "/dashboard/profile" as const, icon: User },
];

export function DashboardShell({ children, title }: { children: ReactNode; title?: string }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const { user, loading } = useSession();
  const { profile } = useProfile(user);

  useEffect(() => { if (!loading && !user) navigate({ to: "/login" }); }, [loading, user, navigate]);

  const initials = (profile?.full_name || user?.email || "U")
    .split(/\s+/).slice(0,2).map(s => s[0]?.toUpperCase() ?? "").join("");

  const isActive = (to: string) => (to === "/dashboard" ? pathname === to : pathname.startsWith(to));

  async function signOut() { await supabase.auth.signOut(); navigate({ to: "/login" }); }

  return (
    <div className="min-h-screen bg-surface text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-hairline bg-white lg:flex">
        {/* white sidebar overrides in dark mode via bg-card */}
        <style>{`.dark aside{background:var(--card)!important;}`}</style>
        <div className="flex h-16 items-center px-6"><Logo /></div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {nav.map((n) => (
            <Link
              key={n.label}
              to={n.to}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive(n.to) ? "bg-navy-deep text-white shadow-sm" : "text-foreground/70 hover:bg-accent hover:text-foreground"
              }`}
            >
              <n.icon className="h-[18px] w-[18px]" /> {n.label}
            </Link>
          ))}
          <div className="my-4 h-px bg-hairline" />
          <button onClick={toggle} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground/70 hover:bg-accent">
            {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          <Link to="/dashboard/profile" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground/70 hover:bg-accent">
            <Settings className="h-[18px] w-[18px]" /> Settings
          </Link>
          <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground/70 hover:bg-accent">
            <LogOut className="h-[18px] w-[18px]" /> Sign out
          </button>
        </nav>
        <div className="m-3 rounded-2xl bg-navy-deep p-4 text-white">
          <div className="flex items-center gap-2 text-xs text-white/70">
            <ShieldCheck className="h-4 w-4" /> Protected by Crestora Vault
          </div>
          <p className="mt-2 text-xs text-white/60">256-bit encryption, biometric login, 24/7 fraud monitoring.</p>
        </div>
      </aside>

      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-hairline bg-card/90 px-4 backdrop-blur lg:hidden">
        <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-navy-deep"><Menu className="h-5 w-5" /></button>
        <LogoMark className="h-7 w-7" />
        <div className="flex items-center gap-1">
          <button onClick={toggle} className="rounded-lg p-2 text-navy-deep">{theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
          <button className="relative rounded-lg p-2 text-navy-deep">
            <Bell className="h-5 w-5" />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-deep/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-card p-4">
            <div className="mb-4 flex items-center justify-between">
              <Logo />
              <button onClick={() => setMobileOpen(false)} className="rounded-lg p-2"><X className="h-5 w-5" /></button>
            </div>
            <nav className="space-y-1">
              {nav.map((n) => (
                <Link key={n.label} to={n.to} onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${isActive(n.to) ? "bg-navy-deep text-white" : "text-foreground/70 hover:bg-accent"}`}>
                  <n.icon className="h-[18px] w-[18px]" /> {n.label}
                </Link>
              ))}
              <button onClick={() => { toggle(); setMobileOpen(false); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground/70 hover:bg-accent">
                {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />} Toggle theme
              </button>
              <button onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-foreground/70 hover:bg-accent">
                <LogOut className="h-[18px] w-[18px]" /> Sign out
              </button>
            </nav>
          </div>
        </div>
      )}

      <main className="lg:pl-64">
        <div className="sticky top-0 z-20 hidden h-16 items-center justify-between gap-4 border-b border-hairline bg-surface/80 px-8 backdrop-blur lg:flex">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Crestora</p>
            <h1 className="truncate font-display text-lg font-semibold text-foreground">{title ?? "Overview"}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <div className="relative hidden xl:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input placeholder="Search transactions…" className="h-10 w-72 rounded-full border border-hairline bg-card pl-10 pr-4 text-sm outline-none focus:border-royal" />
            </div>
            <button onClick={toggle} className="rounded-full border border-hairline bg-card p-2.5">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button className="rounded-full border border-hairline bg-card p-2.5">
              <Bell className="h-4 w-4 text-foreground" />
            </button>
            <Link to="/dashboard/profile" className="flex items-center gap-3 rounded-full border border-hairline bg-card pl-1 pr-4 py-1">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-navy-deep text-xs font-semibold text-white">{initials || "U"}</span>
              <span className="max-w-[140px] truncate text-sm font-medium text-foreground">{firstName(profile?.full_name)}</span>
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-6xl px-4 py-5 pb-28 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">{children}</div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {bottomNav.map((n) => {
            const active = isActive(n.to);
            return (
              <Link key={n.label} to={n.to} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${active ? "text-navy-deep" : "text-muted-foreground"}`}>
                <n.icon className={`h-5 w-5 ${active ? "text-royal" : ""}`} />
                {n.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}