import { Logo } from "@/components/brand/Logo";
import { Facebook, Instagram, Linkedin, Twitter, Apple, Smartphone } from "lucide-react";

const cols = [
  { title: "Personal", items: ["Everyday Banking", "Savings", "Cards", "Loans", "Wealth"] },
  { title: "Business", items: ["Business Accounts", "Payments", "Payroll", "Merchant Services", "Business Loans"] },
  { title: "Company", items: ["About", "Careers", "Press", "Investor Relations", "Sustainability"] },
  { title: "Support", items: ["Help Centre", "Contact", "Security", "Report Fraud", "System Status"] },
  { title: "Legal", items: ["Terms of Service", "Privacy", "Cookies", "Regulatory", "Disclosures"] },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-hairline bg-navy-deep text-white/80">
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(5,1fr)]">
          <div>
            <Logo variant="light" />
            <p className="mt-4 max-w-xs text-sm text-white/60">
              Crestora Bank is a modern digital bank helping people and businesses save, spend, and grow with confidence.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <button className="inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm hover:bg-white/10">
                <Apple className="h-5 w-5" /> Download on the App Store
              </button>
              <button className="inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm hover:bg-white/10">
                <Smartphone className="h-5 w-5" /> Get it on Google Play
              </button>
            </div>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">{c.title}</div>
              <ul className="mt-4 space-y-2.5">
                {c.items.map((i) => (
                  <li key={i}><a className="text-sm text-white/75 hover:text-white" href="#">{i}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col gap-6 border-t border-white/10 pt-8 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-3xl text-xs leading-relaxed text-white/50">
            Crestora Bank is a demonstration digital banking experience. Deposits held with our partner banks are insured up to applicable limits. Investment products are not FDIC insured and may lose value. Read our disclosures for details.
          </p>
          <div className="flex items-center gap-4 text-white/60">
            <Twitter className="h-4 w-4" /><Facebook className="h-4 w-4" /><Instagram className="h-4 w-4" /><Linkedin className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-2 text-xs text-white/40 lg:flex-row lg:justify-between">
          <span>© {new Date().getFullYear()} Crestora Bank. All rights reserved.</span>
          <span>Member FDIC · Equal Housing Lender</span>
        </div>
      </div>
    </footer>
  );
}