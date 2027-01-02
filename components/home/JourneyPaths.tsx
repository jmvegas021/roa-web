import Link from "next/link";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import { ButtonLink, SectionHeading } from "@/components/ui/SectionPrimitives";

const PATHS = [
  {
    title: "Buy with a plan",
    description:
      "Homes matched to your budget, commute, and schools, plus honest advice on what each one is really worth.",
    cta: { href: "/search", label: "Search homes" },
  },
  {
    title: "Sell for top dollar",
    description:
      "Pricing built on real market data, a clear prep plan, and steady communication through closing.",
    cta: { href: "/#valuation", label: "Get my home's value" },
    secondary: { href: "/contact", label: "Talk with Kevin" },
  },
  {
    title: "Relocating to Fort Hood or Central Texas",
    description:
      "Buy with confidence from anywhere, with virtual tours, neighborhood guidance, and a plan built around your report date.",
    cta: { href: "/contact", label: "Plan my move" },
  },
] as const;

/** Buyer, seller, and relocation paths — three cards on desktop, stacked on phones. */
export function JourneyPaths() {
  return (
    <section className="bg-stone-950 px-6 py-24 lg:px-10 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <RevealOnScroll>
          <SectionHeading
            title="Buying, selling, or relocating?"
            description="Start with a clear plan, honest numbers, and a local expert who knows Bell County."
          />
        </RevealOnScroll>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {PATHS.map((path, index) => (
            <RevealOnScroll key={path.title} delayMs={index * 80}>
              <article className="flex h-full flex-col border border-stone-800 bg-stone-900/60 p-6 lg:p-8">
                <h3 className="font-display text-2xl leading-snug text-stone-50 sm:text-3xl">
                  {path.title}
                </h3>
                <p className="mt-4 flex-1 text-base leading-[1.7] text-stone-400">
                  {path.description}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <ButtonLink href={path.cta.href}>{path.cta.label}</ButtonLink>
                  {"secondary" in path && path.secondary ? (
                    <Link
                      href={path.secondary.href}
                      className="inline-flex min-h-11 items-center text-xs uppercase tracking-[0.2em] text-stone-300 transition duration-200 hover:text-gold"
                    >
                      {path.secondary.label}
                    </Link>
                  ) : null}
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
