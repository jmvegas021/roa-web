import type { Metadata } from "next";
import { SectionHeading, ButtonLink } from "@/components/ui/SectionPrimitives";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { BioParagraphs } from "@/components/agents/BioParagraphs";
import { KEVIN_BIO, KEVIN_BIO_SHORT, SITE } from "@/lib/content/team";

export const metadata: Metadata = {
  title: "About Kevin Shoun & Realty of America",
  description: KEVIN_BIO_SHORT,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="pt-32 lg:pt-36">
      <section className="px-6 pb-24 lg:px-10 lg:pb-32">
        <div className="mx-auto max-w-3xl">
          <Breadcrumbs
            items={[{ name: "About", path: "/about" }]}
            className="mb-8"
          />
          <SectionHeading
            as="h1"
            eyebrow={SITE.brand}
            title="Kevin Shoun"
          />
          <BioParagraphs
            bio={KEVIN_BIO}
            className="prose-luxury mt-14 space-y-6 text-base"
          />
          <p className="prose-luxury mt-6 text-base">
            As part of {SITE.brand}, our office combines national brokerage
            strength with a boutique client experience: fewer concurrent
            priorities, more presence at every milestone.
          </p>
          <div className="mt-14 flex flex-wrap gap-4">
            <ButtonLink href="/agents/kevin-shoun">Meet Kevin</ButtonLink>
            <ButtonLink href="/contact" variant="ghost">
              Private consult
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
