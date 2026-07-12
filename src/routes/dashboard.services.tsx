import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Banknote, Sparkles, Receipt, PiggyBank } from "lucide-react";

export const Route = createFileRoute("/dashboard/services")({ component: Services });

function Services() {
  const items = [
    { icon: Banknote, l: "Loans", d: "Personal & business loans", tint: "royal" },
    { icon: Sparkles, l: "Grants", d: "Community & business grants", tint: "violet" },
    { icon: Receipt, l: "Tax Refund", d: "Check status & apply", tint: "orange" },
    { icon: PiggyBank, l: "Savings Goals", d: "Auto-save toward what matters", tint: "emerald" },
  ];
  const tintBg: Record<string, string> = { royal: "bg-royal/10 text-royal", emerald: "bg-emerald-soft text-emerald", violet: "bg-violet/10 text-violet", orange: "bg-orange/10 text-orange" };
  return (
    <DashboardShell title="Services">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((s) => (
          <div key={s.l} className="card-elevated p-6">
            <span className={`inline-grid h-11 w-11 place-items-center rounded-xl ${tintBg[s.tint]}`}><s.icon className="h-5 w-5" /></span>
            <p className="mt-4 font-semibold text-foreground">{s.l}</p>
            <p className="mt-1 text-xs text-muted-foreground">{s.d}</p>
            <p className="mt-4 inline-flex rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">Coming soon</p>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}