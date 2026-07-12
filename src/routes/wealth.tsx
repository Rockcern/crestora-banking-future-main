import { createFileRoute, Link } from "@tanstack/react-router";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/wealth")({
  head: () => ({ meta: [{ title: "Wealth — Crestora Bank" }] }),
  component: Wealth,
});
function Wealth() {
  return (
    <MarketingLayout>
      <section className="mx-auto max-w-5xl px-5 py-20 lg:px-8 lg:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-royal">Crestora Wealth</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-navy-deep lg:text-5xl">A private banker in your pocket.</h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground">Managed portfolios, tax-smart retirement, and personal advice from certified experts. Starting at $10,000.</p>
        <div className="mt-8"><Button asChild className="bg-navy-deep text-white hover:bg-navy"><Link to="/open-account">Get started</Link></Button></div>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {[
            { t: "Managed portfolios", d: "Diversified ETF strategies rebalanced automatically." },
            { t: "Retirement", d: "IRA, Roth and 401(k) rollover — tax optimised." },
            { t: "Human advice", d: "Talk to a certified financial planner anytime." },
          ].map((s) => (
            <div key={s.t} className="card-elevated p-6">
              <h3 className="font-display text-lg font-semibold text-navy-deep">{s.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>
    </MarketingLayout>
  );
}