import { Link } from "@tanstack/react-router";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="crestGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0B2450" />
          <stop offset="100%" stopColor="#1B3F86" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="36" height="36" rx="6" transform="rotate(45 24 24)" fill="url(#crestGrad)" />
      <rect x="8" y="8" width="32" height="32" rx="5" transform="rotate(45 24 24)" fill="none" stroke="#D4AF6A" strokeWidth="0.9" />
      {/* column motif */}
      <g stroke="#F5F1E8" strokeWidth="1.4" strokeLinecap="round">
        <path d="M18 30V19" />
        <path d="M24 30V19" />
        <path d="M30 30V19" />
      </g>
      <path d="M15 18h18" stroke="#F5F1E8" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M17 31h14" stroke="#F5F1E8" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ to = "/", variant = "dark" }: { to?: string; variant?: "dark" | "light" }) {
  const color = variant === "light" ? "text-white" : "text-navy-deep";
  return (
    <Link to={to} className={`inline-flex items-center gap-2.5 ${color}`}>
      <LogoMark className="h-8 w-8" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[17px] font-semibold tracking-tight">Crestora</span>
        <span className={`text-[10px] uppercase tracking-[0.22em] ${variant === "light" ? "text-white/60" : "text-muted-foreground"}`}>Bank</span>
      </span>
    </Link>
  );
}