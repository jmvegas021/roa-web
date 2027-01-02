import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { TESTIMONIALS } from "@/lib/content/testimonials";
import {
  KEVIN_BIO,
  KEVIN_BIO_PARAGRAPHS,
  KEVIN_BIO_SHORT,
  SITE,
  TEAM,
} from "@/lib/content/team";
import {
  buildKevinPersonSchema,
  buildOrganizationSchema,
  buildWebSiteSchema,
} from "@/lib/seo/structuredData";

const PLACEHOLDER_NAMES = ["A. & R. Morrison", "Elena Vargas", "David Chen"];

test("homepage testimonials are real named Google reviews", () => {
  assert.ok(TESTIMONIALS.length >= 3 && TESTIMONIALS.length <= 6);
  for (const item of TESTIMONIALS) {
    assert.equal(item.source, "Google review");
    assert.equal(item.rating, 5);
    assert.ok(item.name.length > 0);
    assert.ok(item.quote.includes(item.highlight), `${item.name} highlight missing`);
    assert.ok(!PLACEHOLDER_NAMES.includes(item.name));
  }

  const karen = TESTIMONIALS.find((item) => item.name === "Karen Kinyua");
  assert.equal(karen?.tag, undefined);
});

test("placeholder testimonial names are gone from the repo content", () => {
  const files = [
    "lib/content/neighborhoods.ts",
    "lib/content/testimonials.ts",
    "components/home/Testimonials.tsx",
  ];
  for (const file of files) {
    const content = readFileSync(file, "utf8");
    for (const name of PLACEHOLDER_NAMES) {
      assert.equal(content.includes(name), false, `${file} still has ${name}`);
    }
  }
});

test("marketing brand and contact details stay consistent", () => {
  assert.equal(SITE.office, "Kevin Shoun | Your Realtor");
  assert.equal(SITE.brand, "Realty of America");
  assert.equal(SITE.phone, "(254) 441-5690");
  assert.equal(SITE.email, "kevin@theshoungroup.com");
  assert.equal(SITE.address, "560 N Main St Suite 10A, Salado, TX 76571");
});

test("approved Kevin bio is stored as three paragraphs", () => {
  assert.equal(KEVIN_BIO_PARAGRAPHS.length, 3);
  assert.equal(TEAM[0]?.bio, KEVIN_BIO);
  assert.equal(KEVIN_BIO_SHORT, KEVIN_BIO_PARAGRAPHS[0]);
  assert.match(KEVIN_BIO, /Fort Hood area/);
  assert.equal(KEVIN_BIO.includes("Precision is the advantage"), false);
});

test("RealEstateAgent JSON-LD uses the marketing name and office address", () => {
  const organization = buildOrganizationSchema();
  const person = buildKevinPersonSchema();
  const website = buildWebSiteSchema();

  assert.equal(organization.name, "Kevin Shoun | Your Realtor");
  assert.equal(organization.legalName, "Realty of America");
  assert.equal(organization.telephone, SITE.phone);
  assert.equal(organization.email, SITE.email);
  assert.equal(organization.address.streetAddress, SITE.streetAddress);
  assert.equal(organization.address.postalCode, "76571");
  assert.equal(person.name, "Kevin Shoun");
  assert.equal(person.description, KEVIN_BIO);
  assert.equal(website.name, "Kevin Shoun | Your Realtor");
  assert.equal(
    JSON.stringify(organization).includes("Office of Kevin Shoun"),
    false
  );
});
