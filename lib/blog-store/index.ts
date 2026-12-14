import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { assertBlogSlug, sanitizeImageFilename } from "@/lib/blog-agent/image-paths";

/**
 * Server-local blog store. Layout under the data dir:
 *   posts/<slug>.md
 *   images/<slug>/<file>
 *   cluster.json
 *
 * All operations are synchronous, so a read-modify-write issued from one
 * request handler cannot interleave with another in the same Node process.
 * Writes go to a temp file and are renamed into place, so readers never see
 * a half-written file.
 */

const DEFAULT_DATA_DIR = path.join("data", "blog-store");
const IMAGE_FILE_PATTERN = /\.(webp|jpg|jpeg|png)$/;

export function resolveBlogDataDir(): string {
  const configured = process.env.BLOG_DATA_DIR?.trim();
  return path.resolve(configured || path.join(process.cwd(), DEFAULT_DATA_DIR));
}

export function contentHash(data: string | Buffer): string {
  return createHash("sha256").update(data).digest("hex").slice(0, 12);
}

function seedSources() {
  const root = process.cwd();
  return {
    posts: path.join(root, "content", "blog"),
    images: path.join(root, "public", "images", "blog"),
    cluster: path.join(root, "content", "editorial", "cluster.json"),
  };
}

function isEmptyOrMissing(dir: string): boolean {
  try {
    return fs.readdirSync(dir).length === 0;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return true;
    throw error;
  }
}

function copyTree(from: string, to: string, filter: (name: string) => boolean) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (!filter(entry.name)) continue;
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name);
    if (entry.isDirectory()) copyTree(source, target, filter);
    else if (entry.isFile()) fs.copyFileSync(source, target);
  }
}

function populateSeed(target: string) {
  const sources = seedSources();
  copyTree(sources.posts, path.join(target, "posts"), (name) => name.endsWith(".md"));
  copyTree(sources.images, path.join(target, "images"), () => true);
  if (fs.existsSync(sources.cluster)) {
    fs.mkdirSync(target, { recursive: true });
    fs.copyFileSync(sources.cluster, path.join(target, "cluster.json"));
  }
}

/** Seeds an empty or missing data dir from the repo. Never touches a non-empty dir. */
export function ensureSeeded(): string {
  const dir = resolveBlogDataDir();
  if (!isEmptyOrMissing(dir)) return dir;

  const staging = `${dir}.seeding-${process.pid}-${randomBytes(4).toString("hex")}`;
  fs.mkdirSync(path.dirname(dir), { recursive: true });
  try {
    populateSeed(staging);
    fs.mkdirSync(staging, { recursive: true });
    if (!isEmptyOrMissing(dir)) return dir;
    try {
      if (fs.existsSync(dir)) fs.rmdirSync(dir);
      fs.renameSync(staging, dir);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === "ENOTEMPTY" || code === "EEXIST") return dir;
      // The dir may be a mount point that cannot be replaced. Seed in place.
      if (isEmptyOrMissing(dir)) {
        populateSeed(dir);
        fs.mkdirSync(dir, { recursive: true });
      }
    }
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
  return dir;
}

function within(dir: string, ...parts: string[]): string {
  const resolved = path.resolve(dir, ...parts);
  if (resolved !== dir && !resolved.startsWith(dir + path.sep)) {
    throw new Error("Path escapes the blog data directory.");
  }
  return resolved;
}

function strictSlug(slug: string): string {
  if (typeof slug !== "string" || slug !== slug.trim()) {
    throw new Error("Slug must be lowercase hyphenated.");
  }
  return assertBlogSlug(slug);
}

function strictFilename(filename: string): string {
  if (typeof filename !== "string") throw new Error("Invalid image filename.");
  const clean = sanitizeImageFilename(filename);
  if (clean !== filename) throw new Error("Invalid image filename.");
  return clean;
}

function readIfExists(file: string): Buffer | null {
  try {
    return fs.readFileSync(file);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT" || code === "EISDIR" || code === "ENOTDIR") return null;
    throw error;
  }
}

function atomicWrite(file: string, data: string | Buffer) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp-${process.pid}-${randomBytes(4).toString("hex")}`;
  try {
    fs.writeFileSync(tmp, data);
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

function removeIfExists(file: string): boolean {
  if (!fs.existsSync(file)) return false;
  fs.rmSync(file, { force: true });
  return true;
}

export function listPostSlugs(): string[] {
  const dir = ensureSeeded();
  const postsDir = within(dir, "posts");
  if (!fs.existsSync(postsDir)) return [];
  return fs
    .readdirSync(postsDir)
    .filter((name) => name.endsWith(".md") && !name.startsWith("_"))
    .map((name) => name.replace(/\.md$/, ""));
}

export function readPost(slug: string): string | null {
  const safe = strictSlug(slug);
  const buffer = readIfExists(within(ensureSeeded(), "posts", `${safe}.md`));
  return buffer ? buffer.toString("utf8") : null;
}

export function writePost(slug: string, markdown: string): { sha: string; path: string } {
  const safe = strictSlug(slug);
  const file = within(ensureSeeded(), "posts", `${safe}.md`);
  atomicWrite(file, markdown);
  return { sha: contentHash(markdown), path: `posts/${safe}.md` };
}

export function deletePost(slug: string): boolean {
  const safe = strictSlug(slug);
  return removeIfExists(within(ensureSeeded(), "posts", `${safe}.md`));
}

export function listImages(slug: string): string[] {
  const safe = strictSlug(slug);
  const imageDir = within(ensureSeeded(), "images", safe);
  if (!fs.existsSync(imageDir)) return [];
  return fs.readdirSync(imageDir).filter((name) => IMAGE_FILE_PATTERN.test(name));
}

export function readImage(slug: string, filename: string): Buffer | null {
  const safe = strictSlug(slug);
  const file = strictFilename(filename);
  return readIfExists(within(ensureSeeded(), "images", safe, file));
}

export function writeImage(
  slug: string,
  filename: string,
  data: Buffer
): { sha: string; path: string } {
  const safe = strictSlug(slug);
  const file = strictFilename(filename);
  atomicWrite(within(ensureSeeded(), "images", safe, file), data);
  return { sha: contentHash(data), path: `images/${safe}/${file}` };
}

export function deleteImage(slug: string, filename: string): boolean {
  const safe = strictSlug(slug);
  const file = strictFilename(filename);
  return removeIfExists(within(ensureSeeded(), "images", safe, file));
}

/** Removes every image of a post. Returns the filenames that were deleted. */
export function deletePostImages(slug: string): string[] {
  const safe = strictSlug(slug);
  const names = listImages(safe);
  const imageDir = within(ensureSeeded(), "images", safe);
  fs.rmSync(imageDir, { recursive: true, force: true });
  return names;
}

export function readCluster(): string | null {
  const buffer = readIfExists(within(ensureSeeded(), "cluster.json"));
  return buffer ? buffer.toString("utf8") : null;
}

export function writeCluster(json: string): { sha: string; path: string } {
  atomicWrite(within(ensureSeeded(), "cluster.json"), json);
  return { sha: contentHash(json), path: "cluster.json" };
}
