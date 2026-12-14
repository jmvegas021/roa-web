import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, beforeEach, test } from "node:test";
import { GET as mediaGet } from "@/app/blog-media/[slug]/[file]/route";
import { deleteBlogPost, uploadBlogImage } from "@/lib/blog-agent/manage-media";
import { publishValidatedMarkdown, todayCentralIso } from "@/lib/blog-agent/publish-markdown";
import { loadPostBySlug, loadPublishedPosts } from "@/lib/blog/load-posts";
import {
  deleteImage,
  ensureSeeded,
  readCluster,
  readImage,
  readPost,
  resolveBlogDataDir,
  writeImage,
  writePost,
} from "@/lib/blog-store";

const roots: string[] = [];
const originalDir = process.env.BLOG_DATA_DIR;

function freshDir(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "blog-store-"));
  roots.push(root);
  return path.join(root, "store");
}

beforeEach(() => {
  process.env.BLOG_DATA_DIR = freshDir();
});

after(() => {
  if (originalDir === undefined) delete process.env.BLOG_DATA_DIR;
  else process.env.BLOG_DATA_DIR = originalDir;
  for (const root of roots) fs.rmSync(root, { recursive: true, force: true });
});

const WEBP = Buffer.concat([
  Buffer.from("RIFF"),
  Buffer.from([0x24, 0, 0, 0]),
  Buffer.from("WEBP"),
  Buffer.alloc(32, 7),
]);

function samplePost(slug: string, extra = ""): string {
  const paragraph = Array.from(
    { length: 18 },
    () => "Belton and Salado sit on the same corridor and ask different things of a buyer."
  ).join(" ");
  return `---
title: "Living near Lake Belton in Bell County"
description: "A calm guide to Lake Belton homes for buyers comparing Belton neighborhoods and Central Texas lake living."
slug: ${slug}
publishedAt: "2026-09-08"
${extra}author: Kevin Shoun
tags:
  - belton
  - buyers
category: neighborhoods
featured: false
priority: 5
heroImage: /images/neighborhoods/belton.webp
heroAlt: Lake Belton shoreline and established streets in Belton, Texas
keywords:
  - Lake Belton homes
  - Belton TX lake living
  - buying on Lake Belton
  - Bell County waterfront
---

Lake Belton is the geographic fact that organizes much of daily life in [Belton](/neighborhoods/belton). Buyers who want water close at hand should start with the lake.

## Who the lake is for

${paragraph}

## Streets versus the water

${paragraph}

## How to compare a listing

Walk the [listings](/listings) with elevation and access in mind, then decide whether [Temple](/neighborhoods/temple) employment still fits.

## What to inspect before an offer

${paragraph}

## Frequently asked questions

### Is every Belton address a lake address?

No. Lake proximity is a specific street question.

### Does lake living change insurance questions?

It can. Elevation and flood information all belong in diligence.

### Who should start in Belton instead of Salado?

Buyers who want a wider housing range and lake recreation usually begin in Belton.

## A private next step

When the street and the water agree, [request a consult](/contact). Representation here is matching the property to the week you will actually live.
`;
}

test("blog-store: traversal rejected", () => {
  const dir = process.env.BLOG_DATA_DIR!;
  const badSlugs = ["..", "../x", "a/b", "a\\b", ".hidden", "Upper", "has space", "%2e%2e", ""];
  for (const slug of badSlugs) {
    assert.throws(() => readPost(slug), Error, `readPost(${slug})`);
    assert.throws(() => writePost(slug, "x"), Error, `writePost(${slug})`);
  }
  const badFiles = ["..", "../x.webp", "a/b.webp", "a\\b.webp", ".hidden.webp", "x.gif", "x.svg", "X.WEBP", "%2e%2e.webp"];
  for (const file of badFiles) {
    assert.throws(() => readImage("good-slug", file), Error, `readImage(${file})`);
    assert.throws(() => writeImage("good-slug", file, WEBP), Error, `writeImage(${file})`);
    assert.throws(() => deleteImage("good-slug", file), Error, `deleteImage(${file})`);
  }
  const outside = path.join(path.dirname(dir), "escaped.md");
  assert.equal(fs.existsSync(outside), false);
});

test("blog-store: write read roundtrip", async () => {
  const slug = "roundtrip-post-one";
  const published = await publishValidatedMarkdown({
    markdown: samplePost(slug),
    mode: "create",
    revalidate: () => {},
  });
  assert.equal(published.ok, true, published.ok ? "" : published.errors.join("; "));
  const dir = resolveBlogDataDir();
  assert.ok(fs.existsSync(path.join(dir, "posts", `${slug}.md`)));
  assert.equal(loadPostBySlug(slug)?.slug, slug);
  assert.ok(loadPublishedPosts().some((post) => post.slug === slug));

  const edited = samplePost(slug, `updatedAt: "${todayCentralIso()}"\n`).replace(
    "Lake Belton is the geographic fact",
    "EDITED Lake Belton is the geographic fact"
  );
  const second = await publishValidatedMarkdown({
    markdown: edited,
    mode: "edit",
    revalidate: () => {},
  });
  assert.equal(second.ok, true, second.ok ? "" : second.errors.join("; "));
  assert.match(loadPostBySlug(slug)?.body ?? "", /EDITED/);

  await uploadBlogImage({ slug, filename: "hero.webp", buffer: WEBP });
  assert.deepEqual(readImage(slug, "hero.webp"), WEBP);
  const removed = await deleteBlogPost({ slug, confirm: true });
  assert.ok(removed.files.includes(`images/${slug}/hero.webp`));
  assert.equal(loadPostBySlug(slug), null);
  assert.equal(readImage(slug, "hero.webp"), null);
});

test("blog-store: seed fallback", () => {
  const dir = resolveBlogDataDir();
  assert.equal(fs.existsSync(dir), false);
  assert.ok(loadPostBySlug("buying-in-salado-vs-belton"));
  assert.ok(fs.existsSync(path.join(dir, "posts", "buying-in-salado-vs-belton.md")));
  assert.ok(readImage("buying-in-salado-vs-belton", "hero.webp"));
  assert.ok(readCluster()?.includes("topics"));
  assert.equal(
    fs.readdirSync(path.dirname(dir)).some((name) => name.includes(".seeding-")),
    false
  );
});

test("blog-store: seed does not overwrite", () => {
  const dir = resolveBlogDataDir();
  fs.mkdirSync(path.join(dir, "posts"), { recursive: true });
  fs.writeFileSync(path.join(dir, "marker.txt"), "keep");
  ensureSeeded();
  assert.equal(fs.readFileSync(path.join(dir, "marker.txt"), "utf8"), "keep");
  assert.equal(readPost("buying-in-salado-vs-belton"), null);
});

test("blog-store: media route content-type", async () => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, ...Buffer.alloc(32, 1)]);
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, ...Buffer.alloc(32, 2)]);
  writeImage("media-post", "a.webp", WEBP);
  writeImage("media-post", "b.jpg", jpeg);
  writeImage("media-post", "c.jpeg", jpeg);
  writeImage("media-post", "d.png", png);
  const cases: [string, string, Buffer][] = [
    ["a.webp", "image/webp", WEBP],
    ["b.jpg", "image/jpeg", jpeg],
    ["c.jpeg", "image/jpeg", jpeg],
    ["d.png", "image/png", png],
  ];
  for (const [file, type, bytes] of cases) {
    const response = await mediaGet(new Request(`http://x/blog-media/media-post/${file}`), {
      params: Promise.resolve({ slug: "media-post", file }),
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), type);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), bytes);
  }
  const missing = await mediaGet(new Request("http://x/blog-media/media-post/zzz.webp"), {
    params: Promise.resolve({ slug: "media-post", file: "zzz.webp" }),
  });
  assert.equal(missing.status, 404);
});

test("blog-store: media route rejects traversal", async () => {
  fs.mkdirSync(path.dirname(resolveBlogDataDir()), { recursive: true });
  fs.writeFileSync(path.join(path.dirname(resolveBlogDataDir()), "secret.png"), "nope");
  const attempts: [string, string][] = [
    ["..", "secret.png"],
    ["media-post", "../../secret.png"],
    ["media-post", "%2e%2e%2fsecret.png"],
    ["media-post", "..\\secret.png"],
    ["media-post", ".hidden.png"],
    ["Media-Post", "a.webp"],
    ["media post", "a.webp"],
    ["media-post", "a.svg"],
    ["media-post", "a.gif"],
  ];
  for (const [slug, file] of attempts) {
    const response = await mediaGet(new Request("http://x/blog-media/x/y"), {
      params: Promise.resolve({ slug, file }),
    });
    assert.ok([400, 404].includes(response.status), `${slug}/${file} -> ${response.status}`);
  }
});

test("blog-store: publish triggers revalidation", async () => {
  const slug = "revalidate-post-one";
  const seen: string[] = [];
  const result = await publishValidatedMarkdown({
    markdown: samplePost(slug),
    mode: "create",
    revalidate: (route) => {
      seen.push(route);
    },
  });
  assert.equal(result.ok, true, result.ok ? "" : result.errors.join("; "));
  assert.ok(seen.includes("/blog"));
  assert.ok(seen.includes(`/blog/${slug}`));
});
