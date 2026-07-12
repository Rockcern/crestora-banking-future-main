import { createFileRoute } from "@tanstack/react-router";
import { MarketingLayout } from "@/components/marketing/MarketingLayout";
import aboutBank from "@/assets/about-bank.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Crestora Bank" },
      { name: "description", content: "Crestora Bank is a modern digital bank helping people and businesses save, spend, and grow." },
      { property: "og:title", content: "About — Crestora Bank" },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: About,
});

function About() {
  return (
    <MarketingLayout>
      <section className="mx-auto max-w-5xl px-5 py-20 lg:px-8 lg:py-28">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-royal">About Crestora</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-navy-deep lg:text-5xl">A bank rebuilt for the way you actually live.</h1>
        <p className="mt-6 max-w-3xl text-lg text-muted-foreground">Founded in 2015 by a team of engineers, designers, and career bankers, Crestora exists to make banking feel like it should — clear, calm, and completely on your side.</p>
        <img src={aboutBank} alt="Crestora bank headquarters" width={1600} height={1000} loading="lazy" className="mt-10 w-full rounded-3xl object-cover" />

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {[
            { k: "$48B", v: "Processed annually" },
            { k: "2.1M", v: "Customers worldwide" },
            { k: "42", v: "Countries supported" },
          ].map((s) => (
            <div key={s.k} className="card-elevated p-6">
              <p className="font-display text-3xl font-semibold text-navy-deep">{s.k}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s.v}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-semibold text-navy-deep">Our values</h2>
            <ul className="mt-4 space-y-3 text-navy-deep/80">
              <li>Clarity over cleverness. If it isn't simple, we go back to the drawing board.</li>
              <li>Security is a promise, not a feature. It comes before everything else.</li>
              <li>Your money is yours. We work for you, not the other way around.</li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-navy-deep">Leadership</h2>
            <p className="mt-4 text-navy-deep/80">Our team blends 30+ years of banking with a decade of building world-class consumer products at leading technology companies.</p>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}