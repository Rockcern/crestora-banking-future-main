import { createFileRoute } from "@tanstack/react-router";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { Search, MessageCircle, Phone, Mail } from "lucide-react";

export const Route = createFileRoute("/help")({
  head: () => ({ meta: [{ title: "Help Centre — Crestora Bank" }] }),
  component: Help,
});

const topics = [
  { t: "Getting started", items: ["Open an account", "Verify identity", "Fund your account"] },
  { t: "Payments", items: ["Send money", "International transfers", "Recurring payments"] },
  { t: "Cards", items: ["Freeze card", "Card limits", "Replace card"] },
  { t: "Security", items: ["Two-factor auth", "Report fraud", "Trusted devices"] },
  { t: "Loans", items: ["Apply for a loan", "Repayment schedule", "Refinance"] },
  { t: "Business", items: ["Open business account", "Add team members", "Invoicing"] },
];

function Help() {
  return (
    <MarketingLayout>
      <section className="mx-auto max-w-5xl px-5 py-16 text-center lg:px-8 lg:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-royal">Help Centre</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-navy-deep lg:text-5xl">How can we help?</h1>
        <div className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-full border border-hairline bg-white px-5 py-3 shadow-sm">
          <Search className="h-5 w-5 text-muted-foreground" />
          <input placeholder="Search articles, e.g. 'reset password'" className="w-full bg-transparent text-sm outline-none" />
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 pb-16 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((c) => (
            <div key={c.t} className="card-elevated p-6">
              <h3 className="font-display text-lg font-semibold text-navy-deep">{c.t}</h3>
              <ul className="mt-4 space-y-2">
                {c.items.map((i) => <li key={i} className="text-sm text-muted-foreground hover:text-navy-deep"><a href="#">{i}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-3">
          <ContactCard icon={MessageCircle} t="Live chat" d="Average reply in under 2 minutes" />
          <ContactCard icon={Phone} t="Call us" d="+1 (800) 555-0142" />
          <ContactCard icon={Mail} t="Email" d="support@crestora.bank" />
        </div>
      </section>
    </MarketingLayout>
  );
}
function ContactCard({ icon: Icon, t, d }: any) {
  return (
    <div className="card-elevated flex items-center gap-4 p-6">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-navy-deep text-white"><Icon className="h-5 w-5" /></span>
      <div><p className="font-semibold text-navy-deep">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div>
    </div>
  );
}