import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { ShieldCheck } from "lucide-react";
import bankIllustration from "@/assets/bank-illustration.jpg";

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <div className="flex flex-col bg-white">
        <header className="flex items-center justify-between px-6 py-5 lg:px-10">
          <Logo />
          <Link to="/" className="text-sm text-muted-foreground hover:text-navy-deep">← Back to site</Link>
        </header>
        <div className="flex flex-1 items-center justify-center px-5 py-10 lg:px-10">
          <div className="w-full max-w-md">
            <h1 className="font-display text-3xl font-semibold text-navy-deep">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-6 text-sm">{footer}</div>}
            <p className="mt-10 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-emerald" /> Your data is protected with 256-bit encryption.
            </p>
          </div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden gradient-navy text-white lg:block">
        <img src={bankIllustration} alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <blockquote className="max-w-md">
            <p className="font-display text-2xl leading-snug">“Crestora is the calmest, clearest banking app I've used. It just gets out of my way.”</p>
            <footer className="mt-6 text-sm text-white/70">Sophie B. · Crestora customer since 2021</footer>
          </blockquote>
          <div className="grid grid-cols-3 gap-4 text-xs text-white/60">
            <div><p className="font-display text-2xl text-white">4.9★</p>App Store rating</div>
            <div><p className="font-display text-2xl text-white">2.1M</p>Customers</div>
            <div><p className="font-display text-2xl text-white">$48B</p>Processed / yr</div>
          </div>
        </div>
      </div>
    </div>
  );
}