import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";

const links = [
  { label: "Personal", to: "/" as const },
  { label: "Business", to: "/business" as const },
  { label: "Wealth", to: "/wealth" as const },
  { label: "About", to: "/about" as const },
  { label: "Help Centre", to: "/help" as const },
];

export function MarketingNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 w-full border-b border-hairline/70 bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <Link key={l.label} to={l.to} className="text-sm font-medium text-navy/70 transition-colors hover:text-navy-deep">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <Button asChild variant="ghost" className="text-navy-deep hover:bg-accent">
            <Link to="/login">Log in</Link>
          </Button>
          <Button asChild className="bg-navy-deep text-white hover:bg-navy">
            <Link to="/open-account">Open an Account</Link>
          </Button>
        </div>
        <button onClick={() => setOpen((v) => !v)} className="rounded-md p-2 text-navy-deep lg:hidden" aria-label="Menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <div className="border-t border-hairline bg-white lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-3">
            {links.map((l) => (
              <Link key={l.label} to={l.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-navy-deep hover:bg-accent">
                {l.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button asChild variant="outline"><Link to="/login">Log in</Link></Button>
              <Button asChild className="bg-navy-deep text-white hover:bg-navy"><Link to="/open-account">Open Account</Link></Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}