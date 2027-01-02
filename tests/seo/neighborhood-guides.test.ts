import assert from "node:assert/strict";
import { test } from "node:test";
import { NEIGHBORHOOD_GUIDES } from "@/lib/content/neighborhood-guides";
import { NEIGHBORHOODS } from "@/lib/content/neighborhoods";

test("every neighborhood has one unique local guide", () => {
  const guideSlugs = NEIGHBORHOOD_GUIDES.map(({ slug }) => slug).sort();
  const neighborhoodSlugs = NEIGHBORHOODS.map(({ slug }) => slug).sort();

  assert.deepEqual(guideSlugs, neighborhoodSlugs);
  assert.equal(new Set(guideSlugs).size, guideSlugs.length);
});

test("local guides meet minimum copy and metadata requirements", () => {
  for (const guide of NEIGHBORHOOD_GUIDES) {
    const bodyCopy = [
      guide.introduction,
      guide.lifestyle,
      guide.realEstate,
      guide.planning,
    ].join(" ");

    assert.ok(countWords(bodyCopy) >= 150, `${guide.slug} needs more copy`);
    assert.ok(guide.description.length >= 40, `${guide.slug} description short`);
    assert.ok(
      guide.description.length <= 180,
      `${guide.slug} description long`
    );
  }
});

test("Salado, Belton, Temple, and Georgetown guides include buyer and seller FAQs", () => {
  for (const slug of ["salado", "belton", "temple", "georgetown"]) {
    const guide = NEIGHBORHOOD_GUIDES.find((item) => item.slug === slug);
    assert.ok(guide, `${slug} guide missing`);
    const faqs = guide.faqs ?? [];
    assert.ok(faqs.length >= 5 && faqs.length <= 7, `${slug} needs 5 to 7 FAQs`);

    for (const faq of faqs) {
      assert.ok(faq.question.endsWith("?"), `${slug} question should be a question`);
      assert.ok(faq.answer.length >= 80, `${slug} answer too short`);
      const firstSentence = faq.answer.split(/(?<=\.)\s/)[0] ?? "";
      assert.ok(
        firstSentence.length >= 40,
        `${slug} FAQ should open with a direct answer`
      );
    }
  }
});

function countWords(content: string): number {
  return content.trim().split(/\s+/).length;
}
