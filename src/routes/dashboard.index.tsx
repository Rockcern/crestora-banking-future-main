import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import {
  Eye, EyeOff, Plus, Send, ArrowUpRight, ArrowDownLeft,
  ShieldCheck, ArrowRight, Banknote, Sparkles, Receipt, PiggyBank, CreditCard, Grid3x3,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession, useProfile, firstName, greeting } from "@/lib/session";
import { money, timeAgo } from "@/lib/format";
import { InboxCard } from "@/components/dashboard/InboxCard";

export const Route = createFileRoute("/dashboard/")({ component: DashboardHome });

interface Account { id: string; currency: string; available_balance: number; pending_balance: number; held_balance: number; }
interface Tx { id: string; type: string; direction: string; amount: number; description: string; status: string; counterparty: string | null; created_at: string; }

function DashboardHome() {
  const [hidden, setHidden] = useState(false);
  const { user } = useSession();
  const { profile } = useProfile(user);
  const [account, setAccount] = useState<Account | null>(null);
  const [txns, setTxns] = useState<Tx[]>([]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: acc } = await supabase.from("accounts").select("*").eq("user_id", user.id).maybeSingle();
      setAccount(acc as any);
      const { data: t } = await supabase.from("transactions").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(8);
      setTxns((t ?? []) as any);
    })();

    const ch = supabase.channel(`user-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "accounts", filter: `user_id=eq.${user.id}` }, (p) => {
        if (p.new) setAccount(p.new as any);
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "transactions", filter: `user_id=eq.${user.id}` }, (p) => {
        setTxns((cur) => [p.new as any, ...cur].slice(0, 8));
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "transactions", filter: `user_id=eq.${user.id}` }, (p) => {
        setTxns((cur) => cur.map((t) => (t.id === (p.new as any).id ? (p.new as any) : t)));
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user?.id]);

  const available = Number(account?.available_balance ?? 0);
  const pending = Number(account?.pending_balance ?? 0);
  const held = Number(account?.held_balance ?? 0);
  const total = available + pending + held;

  return (
    <DashboardShell title="Overview">
      <p className="mb-6 text-sm text-muted-foreground lg:text-base">
        {greeting()}, <span className="font-semibold text-foreground">{firstName(profile?.full_name)}</span> · Welcome back to Crestora.
      </p>

      {/* Balance hero */}
      <div className="relative overflow-hidden rounded-3xl gradient-navy p-5 text-white shadow-navy sm:p-6 lg:p-8">
        <div className="relative grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-white/70">
              Total Balance
              <button onClick={() => setHidden((v) => !v)} className="rounded-full p-1 hover:bg-white/10">
                {hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
            <p className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              {hidden ? "••••••" : money(total)}
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] text-white/75 sm:text-xs">
              <MiniStat k="Available" v={hidden ? "••••" : money(available)} />
              <MiniStat k="Pending" v={hidden ? "••••" : money(pending)} />
              <MiniStat k="Held" v={hidden ? "••••" : money(held)} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/dashboard/deposit" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-navy-deep hover:bg-white/90">
                <Plus className="h-4 w-4" /> Add Money
              </Link>
              <Link to="/dashboard/withdraw" className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15">
                <Send className="h-4 w-4" /> Send Money
              </Link>
            </div>
          </div>
          <div className="hidden shrink-0 self-start rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white/80 sm:flex sm:items-center sm:gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald" /> Vault protected
          </div>
        </div>
      </div>

      {/* My Accounts */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-lg font-semibold text-foreground">My Accounts</h2>
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">USD Account</p>
              <p className="mt-1 truncate font-display text-2xl font-semibold text-foreground">{hidden ? "••••••" : money(available)}</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">Account no. {profile?.account_number ?? "—"}</p>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-soft px-2.5 py-0.5 text-xs font-semibold text-emerald">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald" /> Active
            </span>
          </div>
        </div>
      </section>

      {/* Recent transactions — above quick actions */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-foreground">Recent transactions</h2>
        </div>
        <div className="card-elevated overflow-hidden">
          {txns.length === 0 ? (
            <div className="p-8 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent text-muted-foreground"><Receipt className="h-5 w-5" /></span>
              <p className="mt-3 font-medium text-foreground">No transactions yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Your recent activity will appear here.</p>
            </div>
          ) : (
            <ul className="divide-y divide-hairline">
              {txns.map((t) => {
                const credit = t.direction === "credit";
                return (
                  <li key={t.id} className="flex items-center gap-3 p-4">
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${credit ? "bg-emerald-soft text-emerald" : "bg-accent text-foreground"}`}>
                      {credit ? <ArrowDownLeft className="h-5 w-5" /> : <ArrowUpRight className="h-5 w-5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-foreground">{t.description || t.type}</p>
                      <p className="truncate text-xs text-muted-foreground">{timeAgo(t.created_at)}{t.counterparty ? ` · ${t.counterparty}` : ""}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${credit ? "text-emerald" : "text-foreground"}`}>{credit ? "+" : "−"}{money(t.amount)}</p>
                      <p className={`text-[11px] capitalize ${t.status === "pending" ? "text-orange" : "text-muted-foreground"}`}>{t.status.replace("_", " ")}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <InboxCard />

      {/* Quick actions */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-lg font-semibold text-foreground">Quick actions</h2>
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          <QuickAction to="/dashboard/deposit" icon={ArrowDownLeft} l="Deposit" />
          <QuickAction to="/dashboard/withdraw" icon={ArrowUpRight} l="Send" />
          <QuickAction to="/dashboard/cards" icon={CreditCard} l="Cards" />
          <QuickAction to="/dashboard/services" icon={Grid3x3} l="Services" />
        </div>
      </section>

      {/* Services grid (trimmed) */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-foreground">Services</h2>
          <Link to="/dashboard/services" className="text-xs font-medium text-royal">See all</Link>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          <ServiceTile icon={Banknote} l="Loans" tint="royal" />
          <ServiceTile icon={Sparkles} l="Grants" tint="violet" />
          <ServiceTile icon={Receipt} l="Tax Refund" tint="orange" />
          <ServiceTile icon={PiggyBank} l="Savings" tint="emerald" />
        </div>
      </section>

      {/* Security card */}
      <section className="mt-8">
        <div className="card-elevated relative overflow-hidden p-6">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-deep text-white"><ShieldCheck className="h-5 w-5" /></span>
          <h3 className="mt-4 font-display text-lg font-semibold text-foreground">Your money is safe with us</h3>
          <p className="mt-1 text-sm text-muted-foreground">Regulated partners, biometric login, and real-time fraud monitoring — all included.</p>
          <Link to="/help" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-royal">Learn more <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </DashboardShell>
  );
}

function MiniStat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
      <p className="text-[10px] uppercase tracking-wider text-white/60">{k}</p>
      <p className="truncate text-xs font-semibold text-white">{v}</p>
    </div>
  );
}
function QuickAction({ to, icon: Icon, l }: any) {
  return (
    <Link to={to} className="flex flex-col items-center gap-2 rounded-2xl border border-hairline bg-card p-3 text-xs font-medium text-foreground transition hover:border-navy-deep/40 sm:p-4">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-deep/10 text-navy-deep sm:h-11 sm:w-11"><Icon className="h-5 w-5" /></span>
      {l}
    </Link>
  );
}
function ServiceTile({ icon: Icon, l, tint }: any) {
  const cls: Record<string,string> = { royal:"bg-royal/10 text-royal", emerald:"bg-emerald-soft text-emerald", violet:"bg-violet/10 text-violet", orange:"bg-orange/10 text-orange" };
  return (
    <Link to="/dashboard/services" className="flex flex-col items-center gap-2 rounded-2xl border border-hairline bg-card p-3 text-[11px] font-medium text-foreground hover:border-navy-deep/40 sm:text-xs">
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${cls[tint]}`}><Icon className="h-5 w-5" /></span>
      {l}
    </Link>
  );
}