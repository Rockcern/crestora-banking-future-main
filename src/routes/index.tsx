import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import {
  ShieldCheck, Zap, Headphones, Landmark, ArrowRight, Wallet, PiggyBank, CreditCard,
  Coins, Briefcase, TrendingUp, Fingerprint, Lock, BellRing, Check, Star,
} from "lucide-react";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import { Button } from "@/components/ui/button";
import heroPhone from "@/assets/hero-phone.jpg";
import bankIllustration from "@/assets/bank-illustration.jpg";
import cardHero from "@/assets/card-hero.jpg";
import lifestyleCouple from "@/assets/lifestyle-couple.jpg";
import lifestyleBusiness from "@/assets/lifestyle-business.jpg";
import aboutBank from "@/assets/about-bank.jpg";
import testimonial1 from "@/assets/testimonial-1.jpg";
import testimonial2 from "@/assets/testimonial-2.jpg";
import testimonial3 from "@/assets/testimonial-3.jpg";
import shieldImg from "@/assets/security-shield.jpg";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <MarketingLayout>
      {/* HERO */}
      <section className="relative overflow-hidden gradient-surface">
        <img src={bankIllustration} alt="" aria-hidden className="pointer-events-none absolute -right-24 top-10 hidden w-[720px] opacity-[0.06] lg:block" />
        <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="animate-rise-in">
            <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-white/70 px-3 py-1 text-xs font-medium text-navy-deep">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald" /> Now offering 4.35% APY on savings
            </div>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-navy-deep text-balance-tight sm:text-5xl lg:text-6xl">
              A better way to bank, build, and grow.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Crestora Bank brings secure everyday banking, high-yield savings, effortless payments, premium cards, and wealth tools into one refined mobile experience.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 bg-navy-deep px-6 text-base hover:bg-navy">
                <Link to="/open-account">Open an Account <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 border-navy-deep/20 bg-white px-6 text-base text-navy-deep hover:bg-accent">
                <Link to="/dashboard">Explore Banking</Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <TrustPill icon={ShieldCheck} label="Bank-level security" />
              <TrustPill icon={Headphones} label="24/7 support" />
              <TrustPill icon={Zap} label="Instant transfers" />
              <TrustPill icon={Landmark} label="FDIC-insured partners" />
            </div>
          </div>
          <div className="relative">
            <div className="absolute inset-0 -z-10 rounded-[3rem] bg-gradient-to-br from-white to-accent" />
            <img src={heroPhone} alt="Crestora Bank mobile dashboard" width={1200} height={1400} className="mx-auto w-full max-w-md animate-float-slow drop-shadow-2xl lg:max-w-xl" />
            <div className="absolute left-4 top-14 hidden rounded-2xl border border-hairline bg-white/95 p-3 shadow-xl backdrop-blur sm:flex sm:items-center sm:gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-soft text-emerald"><Check className="h-4 w-4" /></span>
              <div className="text-left">
                <p className="text-xs text-muted-foreground">Rent received</p>
                <p className="text-sm font-semibold text-navy-deep">+$2,400.00</p>
              </div>
            </div>
            <div className="absolute -bottom-4 right-4 hidden rounded-2xl border border-hairline bg-white/95 p-3 shadow-xl backdrop-blur sm:flex sm:items-center sm:gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-navy-deep text-white"><ShieldCheck className="h-4 w-4" /></span>
              <div className="text-left">
                <p className="text-xs text-muted-foreground">Sign-in verified</p>
                <p className="text-sm font-semibold text-navy-deep">Face ID · iPhone 15</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust marquee */}
      <section className="border-y border-hairline bg-white py-6">
        <div className="mx-auto flex max-w-7xl items-center gap-8 overflow-hidden px-5 lg:px-8">
          <span className="hidden shrink-0 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground md:block">Trusted by</span>
          <div className="relative flex flex-1 overflow-hidden">
            <div className="flex min-w-full shrink-0 items-center justify-around gap-12 animate-marquee">
              {["Forbes", "Bloomberg", "The Times", "Reuters", "Wired", "Financial Post", "Wall Street Daily", "Business Insider"].map((b) => (
                <span key={b} className="font-display text-lg font-medium tracking-tight text-navy-deep/50">{b}</span>
              ))}
            </div>
            <div className="flex min-w-full shrink-0 items-center justify-around gap-12 animate-marquee" aria-hidden>
              {["Forbes", "Bloomberg", "The Times", "Reuters", "Wired", "Financial Post", "Wall Street Daily", "Business Insider"].map((b) => (
                <span key={b + "2"} className="font-display text-lg font-medium tracking-tight text-navy-deep/50">{b}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Product cards */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-royal">Everything you need</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-navy-deep sm:text-4xl">One bank. Every part of your financial life.</h2>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">From your first paycheque to your first investment, Crestora is designed to grow with you.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <ProductCard icon={Wallet} title="Everyday Banking" desc="Checking, direct deposit, instant transfers and zero hidden fees." tint="royal" />
          <ProductCard icon={PiggyBank} title="High-Yield Savings" desc="Earn up to 4.35% APY with automatic savings goals and round-ups." tint="emerald" />
          <ProductCard icon={CreditCard} title="Virtual & Physical Cards" desc="Freeze, unfreeze, and set limits in seconds. Metal card on request." tint="navy" />
          <ProductCard icon={Coins} title="Personal Loans" desc="Low fixed rates from 6.9% APR with flexible repayment schedules." tint="violet" />
          <ProductCard icon={Briefcase} title="Business Banking" desc="Multi-user accounts, invoicing, payroll and merchant tools." tint="orange" />
          <ProductCard icon={TrendingUp} title="Wealth & Investments" desc="Managed portfolios, retirement, and advice from human experts." tint="gold" />
        </div>
      </section>

      {/* Lifestyle split */}
      <section className="border-y border-hairline bg-white py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <img src={lifestyleCouple} alt="Couple managing finances together" width={1400} height={1000} loading="lazy" className="h-full w-full rounded-3xl object-cover shadow-lg" />
          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-royal">For families</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-navy-deep sm:text-4xl">Plan the future, together.</h2>
            <p className="mt-4 text-muted-foreground">Joint accounts, shared savings goals, and split bills that just work. Crestora brings clarity to shared money without the awkward conversations.</p>
            <ul className="mt-6 space-y-3">
              {[
                "Joint checking with dual approval on large payments",
                "Shared savings pots for holidays, weddings and homes",
                "Automatic bill splitting with instant reimbursement",
                "Family cards for teens with parental controls",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm text-navy-deep"><Check className="mt-0.5 h-4 w-4 text-emerald" /> {t}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-16 grid max-w-7xl gap-10 px-5 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div className="flex flex-col justify-center lg:order-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-royal">For business</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-navy-deep sm:text-4xl">A full finance stack for growing teams.</h2>
            <p className="mt-4 text-muted-foreground">Business accounts, invoicing, merchant payments and expense controls — with clear reporting your accountant will love.</p>
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <Stat k="1.2M+" v="Businesses served" />
              <Stat k="$48B" v="Processed annually" />
              <Stat k="99.99%" v="Uptime SLA" />
              <Stat k="< 30s" v="Domestic transfers" />
            </div>
          </div>
          <img src={lifestyleBusiness} alt="Business team reviewing finances" width={1400} height={1000} loading="lazy" className="h-full w-full rounded-3xl object-cover shadow-lg lg:order-1" />
        </div>
      </section>

      {/* Card showcase */}
      <section className="relative overflow-hidden bg-navy-deep py-20 text-white lg:py-28">
        <div className="pointer-events-none absolute inset-0 opacity-30">
          <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-royal blur-3xl" />
          <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-violet blur-3xl" />
        </div>
        <div className="relative mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">The Crestora Card</p>
            <h2 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">Metal on the outside. Intelligent on the inside.</h2>
            <p className="mt-4 max-w-lg text-white/70">Spend anywhere in the world with real-time FX, instant merchant categorisation, and cashback on the categories you use most.</p>
            <div className="mt-6 grid max-w-md grid-cols-2 gap-4">
              <PerkPill label="0% FX abroad" />
              <PerkPill label="Up to 2% cashback" />
              <PerkPill label="Freeze in one tap" />
              <PerkPill label="Airport lounges" />
            </div>
            <div className="mt-8">
              <Button asChild className="h-11 bg-white px-6 text-navy-deep hover:bg-white/90">
                <Link to="/open-account">Get your card <ArrowRight className="ml-1 h-4 w-4" /></Link>
              </Button>
            </div>
          </div>
          <img src={cardHero} alt="Crestora premium metal debit card" width={1400} height={900} loading="lazy" className="rounded-3xl shadow-2xl" />
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-royal">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-navy-deep sm:text-4xl">Open a Crestora account in under 5 minutes.</h2>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            { n: "01", t: "Open an account", d: "Tell us who you are and choose the account that fits your life." },
            { n: "02", t: "Verify your identity", d: "Scan your ID and take a quick selfie. Encrypted end-to-end." },
            { n: "03", t: "Fund your account", d: "Move money in from another bank, or receive your first deposit." },
            { n: "04", t: "Start banking", d: "Send, save, and spend from your new Crestora dashboard." },
          ].map((s) => (
            <div key={s.n} className="card-elevated relative p-6">
              <span className="font-display text-4xl font-semibold text-navy-deep/10">{s.n}</span>
              <h3 className="mt-2 font-display text-lg font-semibold text-navy-deep">{s.t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Security */}
      <section className="border-y border-hairline bg-white py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8">
          <div className="relative">
            <img src={shieldImg} alt="Security shield" width={800} height={800} loading="lazy" className="mx-auto w-full max-w-sm rounded-3xl bg-accent/40 p-8" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-royal">Security</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-navy-deep sm:text-4xl">Your money, protected by a vault of intelligence.</h2>
            <p className="mt-4 max-w-xl text-muted-foreground">Every transaction on Crestora is screened by our fraud engine in real-time — combining device intelligence, behavioural analytics, and human review.</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <SecurityPoint icon={Fingerprint} title="Biometric login" desc="Face ID and fingerprint sign-in on every device." />
              <SecurityPoint icon={Lock} title="256-bit encryption" desc="Bank-grade encryption at rest and in transit." />
              <SecurityPoint icon={BellRing} title="Real-time alerts" desc="Instant notifications on every card and account event." />
              <SecurityPoint icon={ShieldCheck} title="Fraud monitoring" desc="24/7 monitoring with zero-liability protection." />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-royal">Customer stories</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-navy-deep sm:text-4xl">Loved by 2 million+ customers.</h2>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="flex text-gold">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
            <span className="text-muted-foreground">4.9 average rating · 128k reviews</span>
          </div>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <Testimonial img={testimonial1} name="Sophie Bertrand" role="Small business owner" quote="Switching to Crestora cut my payment processing time in half. It feels like a bank designed for the way I actually run my business." />
          <Testimonial img={testimonial2} name="Marcus Chen" role="Product lead" quote="The savings tools quietly moved me from breaking even to a six-month emergency fund in under a year." />
          <Testimonial img={testimonial3} name="Amara Okoye" role="Freelance designer" quote="Sending money abroad used to be a nightmare. Crestora made it instant, transparent and honestly kind of fun." />
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden pb-20 lg:pb-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] gradient-navy p-10 text-white lg:p-16">
            <img src={aboutBank} alt="" aria-hidden loading="lazy" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15" />
            <div className="relative max-w-2xl">
              <h2 className="font-display text-3xl font-semibold sm:text-4xl">Banking built around your future.</h2>
              <p className="mt-4 text-white/70">Join millions of people already banking with Crestora. It only takes five minutes.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 bg-white px-6 text-navy-deep hover:bg-white/90">
                  <Link to="/open-account">Open an Account</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 border-white/40 bg-transparent px-6 text-white hover:bg-white/10">
                  <Link to="/help">Talk to us</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}

function TrustPill({ icon: Icon, label }: { icon: any; label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-navy-deep/80">
      <Icon className="h-4 w-4 text-royal" /> {label}
    </div>
  );
}

function ProductCard({ icon: Icon, title, desc, tint }: { icon: any; title: string; desc: string; tint: string }) {
  const tintMap: Record<string, string> = {
    royal: "bg-royal/10 text-royal",
    emerald: "bg-emerald-soft text-emerald",
    navy: "bg-navy-deep/10 text-navy-deep",
    violet: "bg-violet/10 text-violet",
    orange: "bg-orange/10 text-orange",
    gold: "bg-gold/15 text-gold",
  };
  return (
    <div className="group card-elevated p-6 transition-all hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-20px_rgba(7,27,58,.18)]">
      <span className={`inline-grid h-11 w-11 place-items-center rounded-xl ${tintMap[tint]}`}><Icon className="h-5 w-5" /></span>
      <h3 className="mt-5 font-display text-lg font-semibold text-navy-deep">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{desc}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-navy-deep">Learn more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
    </div>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-2xl border border-hairline bg-white p-4">
      <p className="font-display text-2xl font-semibold text-navy-deep">{k}</p>
      <p className="mt-1 text-xs text-muted-foreground">{v}</p>
    </div>
  );
}

function PerkPill({ label }: { label: string }) {
  return <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm">{label}</div>;
}

function SecurityPoint({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div className="flex gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-deep/5 text-navy-deep"><Icon className="h-5 w-5" /></span>
      <div>
        <p className="font-semibold text-navy-deep">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

function Testimonial({ img, name, role, quote }: { img: string; name: string; role: string; quote: string }) {
  return (
    <div className="card-elevated flex h-full flex-col p-6">
      <div className="flex text-gold">{[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
      <p className="mt-4 flex-1 text-navy-deep/90">“{quote}”</p>
      <div className="mt-6 flex items-center gap-3 border-t border-hairline pt-4">
        <img src={img} alt={name} width={80} height={80} loading="lazy" className="h-10 w-10 rounded-full object-cover" />
        <div>
          <p className="text-sm font-semibold text-navy-deep">{name}</p>
          <p className="text-xs text-muted-foreground">{role}</p>
        </div>
      </div>
    </div>
  );
}
