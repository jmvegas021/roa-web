import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const source = readFileSync("components/home/JourneyPaths.tsx", "utf8");

test("homepage journey section uses the three approved paths and existing links", () => {
  assert.match(source, /Buying, selling, or relocating\?/);
  assert.match(
    source,
    /Start with a clear plan, honest numbers, and a local expert who knows Bell County\./
  );
  assert.match(source, /Buy with a plan/);
  assert.match(source, /Sell for top dollar/);
  assert.match(source, /Relocating to Fort Hood or Central Texas/);
  assert.match(source, /href: "\/search"/);
  assert.match(source, /href: "\/#valuation"/);
  assert.match(source, /href: "\/contact"/);
  assert.match(source, /md:grid-cols-3/);

  for (const phrase of [
    "Where are you in the journey?",
    "Acquire with intention",
    "List with discretion",
    "quiet access",
    "public chase",
    "private sale",
    "discretion",
  ]) {
    assert.equal(
      source.toLowerCase().includes(phrase.toLowerCase()),
      false,
      `old wording remains: ${phrase}`
    );
  }
});
