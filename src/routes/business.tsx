import { createFileRoute, Link } from "@tanstack/react-router";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { Button } from "@/components/ui/button";
import { Briefcase, Users, Receipt, TrendingUp, ArrowRight } from "lucide-react";
import lifestyleBusiness from "@/assets/lifestyle-business.jpg";

export const Route = createFileRoute("/business")({
  head: () => ({ meta: [{ title: "Business Banking — Crestora Bank" }] }),
  component: BusinessPage,
});

function BusinessPage() {
  return (
    <MarketingLayout>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-royal">Crestora for Business</p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-navy-deep lg:text-5xl">Banking made for how your business runs.</h1>
          <p className="mt-5 max-w-lg text-muted-foreground">Multi-user accounts, invoicing, payroll and merchant tools — all in one clean workspace.</p>
          <div className="mt-8 flex gap-3">
            <Button asChild className="bg-navy-deep text-white hover:bg-navy"><Link to="/open-account">Open a business account <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
            <Button asChild variant="outline"><Link to="/help">Talk to sales</Link></Button>
          </div>
        </div>
        <img src={lifestyleBusiness} alt="" width={1400} height={1000} className="rounded-3xl shadow-lg" />
      </section>
      <section className="mx-auto grid max-w-7xl gap-5 px-5 pb-24 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {[
          { icon: Briefcase, t: "Business accounts", d: "Free multi-currency accounts with instant setup." },
          { icon: Users, t: "Team access", d: "Role-based permissions with granular controls." },
          { icon: Receipt, t: "Invoicing", d: "Send branded invoices and accept card payments." },
          { icon: TrendingUp, t: "Working capital", d: "Fast, transparent loans from $5k to $500k." },
        ].map(({ icon: Icon, t, d }) => (
          <div key={t} className="card-elevated p-6">
            <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-royal/10 text-royal"><Icon className="h-5 w-5" /></span>
            <h3 className="mt-4 font-display text-lg font-semibold text-navy-deep">{t}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>
    </MarketingLayout>
  );
}