import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import {
  GOOGLE_REVIEWS_CTA,
  GOOGLE_REVIEWS_HEADLINE,
  GOOGLE_REVIEWS_URL,
  TESTIMONIALS,
} from "@/lib/content/testimonials";

export function Testimonials() {
  return (
    <section className="bg-stone-950 px-6 py-24 lg:px-10 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <RevealOnScroll>
          <p className="text-xs uppercase tracking-[0.24em] text-gold">
            Google reviews
          </p>
          <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-display text-[clamp(4.5rem,12vw,7.5rem)] leading-none text-stone-50">
                5.0
              </p>
              <p
                className="mt-3 text-2xl tracking-[0.18em] text-gold"
                aria-label="5 stars"
              >
                ★★★★★
              </p>
              <p className="mt-3 text-sm text-stone-400">Google</p>
              <h2 className="font-display mt-6 max-w-xl text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] text-stone-50 text-balance">
                {GOOGLE_REVIEWS_HEADLINE}
              </h2>
            </div>
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center border border-gold px-6 py-3 text-center text-xs uppercase tracking-[0.18em] text-gold transition duration-200 hover:bg-gold hover:text-stone-950"
            >
              {GOOGLE_REVIEWS_CTA}
            </a>
          </div>
        </RevealOnScroll>

        <div className="mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 md:grid md:grid-cols-2 md:overflow-visible md:pb-0 xl:grid-cols-3">
          {TESTIMONIALS.map((item, index) => (
            <RevealOnScroll
              key={item.name}
              delayMs={index * 70}
              className="w-[min(100%,20.5rem)] shrink-0 snap-start md:w-auto"
            >
              <blockquote className="flex h-full flex-col border border-stone-800 bg-stone-900/60 p-6">
                <p
                  className="text-sm tracking-[0.16em] text-gold"
                  aria-label={`${item.rating} stars`}
                >
                  ★★★★★
                </p>
                <p className="font-display mt-4 text-xl leading-snug text-stone-50 md:text-2xl">
                  “
                  <HighlightedQuote
                    quote={item.quote}
                    highlight={item.highlight}
                  />
                  ”
                </p>
                <footer className="mt-6 text-sm text-stone-400">
                  <cite className="not-italic text-stone-50">{item.name}</cite>
                  {item.tag ? (
                    <span className="mt-1 block text-gold">{item.tag}</span>
                  ) : null}
                  <span className="mt-1 block">{item.source}</span>
                </footer>
              </blockquote>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

function HighlightedQuote({
  quote,
  highlight,
}: {
  quote: string;
  highlight: string;
}) {
  const index = quote.indexOf(highlight);
  if (index === -1) return quote;

  return (
    <>
      {quote.slice(0, index)}
      <span className="text-gold">{highlight}</span>
      {quote.slice(index + highlight.length)}
    </>
  );
}
