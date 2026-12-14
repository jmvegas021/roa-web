import {
  deleteImage,
  deletePost,
  deletePostImages,
  listImages,
  readPost,
  writeImage,
  writePost,
} from "@/lib/blog-store";
import { PRODUCTION_SITE_URL } from "@/lib/site/siteUrl";
import { PLACE_HEROES } from "./constants";
import {
  assertBlogSlug,
  detectImageExtension,
  extensionForMediaType,
  isSiteImagePath,
  matchingImageFilename,
  publicBlogImagePath,
  sanitizeImageFilename,
} from "./image-paths";
import { resolveUploadBuffer } from "./resolve-upload-buffer";
import { patchFrontmatter } from "./patch-frontmatter";
import { todayCentralIso } from "./publish-markdown";
import { revalidateBlog } from "./revalidate";
import { validatePost } from "./validate-post";

export async function listPostImages(slug: string) {
  const safeSlug = assertBlogSlug(slug);
  return listImages(safeSlug).map((filename) => ({
    filename,
    path: publicBlogImagePath(safeSlug, filename),
  }));
}

export async function uploadBlogImage(input: {
  slug: string;
  data?: string;
  imageUrl?: string;
  file?: { data: string; mimeType?: string; mediaType?: string };
  image?: { data: string; mimeType?: string; mediaType?: string };
  buffer?: Buffer;
  mediaType?: string;
  filename?: string;
  alt?: string;
  setAsHero?: boolean;
}): Promise<{ path: string; sha: string; files: string[]; heroUpdated: boolean }> {
  const slug = assertBlogSlug(input.slug);
  const buffer = await resolveUploadBuffer(input);
  const detected = detectImageExtension(buffer);
  if (input.mediaType) {
    const declared = extensionForMediaType(input.mediaType);
    if (declared !== detected) {
      throw new Error(`mediaType ${input.mediaType} does not match the file bytes (${detected}).`);
    }
  }
  const filename = matchingImageFilename(
    input.filename
      ? sanitizeImageFilename(input.filename)
      : input.setAsHero
        ? `hero.${detected}`
        : `image.${detected}`,
    detected
  );

  const publicPath = publicBlogImagePath(slug, filename);

  let heroMarkdown: string | undefined;
  if (input.setAsHero) {
    if (!input.alt || input.alt.trim().length < 8) {
      throw new Error("setAsHero requires alt text of at least 8 characters describing the photo.");
    }
    const markdown = readPost(slug);
    if (!markdown) {
      throw new Error(
        `No Markdown for ${slug} yet. Publish the post first, or upload without setAsHero and set heroImage to ${publicPath}.`
      );
    }
    heroMarkdown = patchedHeroMarkdown(markdown, slug, publicPath, input.alt.trim());
  }

  const image = writeImage(slug, filename, buffer);
  const files = [image.path];
  if (heroMarkdown !== undefined) files.push(writePost(slug, heroMarkdown).path);
  revalidateBlog(slug);
  return { path: publicPath, sha: image.sha, files, heroUpdated: heroMarkdown !== undefined };
}

export async function setPostHero(input: {
  slug: string;
  path: string;
  alt: string;
}): Promise<{ canonicalUrl: string; path: string; sha: string }> {
  const slug = assertBlogSlug(input.slug);
  const path = input.path.trim();
  if (!isSiteImagePath(path)) {
    throw new Error(
      "Hero path must be an existing /images/neighborhoods/…, /images/blog/… or /blog-media/… asset."
    );
  }
  if (input.alt.trim().length < 8) {
    throw new Error("heroAlt must be at least 8 characters and describe the photo.");
  }
  const markdown = readPost(slug);
  if (!markdown) throw new Error(`No post found for ${slug}.`);
  const next = patchedHeroMarkdown(markdown, slug, path, input.alt.trim());
  const written = writePost(slug, next);
  revalidateBlog(slug);
  return {
    canonicalUrl: `${PRODUCTION_SITE_URL}/blog/${slug}`,
    path,
    sha: written.sha,
  };
}

export async function deleteBlogImage(input: {
  slug: string;
  filename: string;
  confirm: boolean;
}): Promise<{ deleted: string; sha: string; heroFallback?: string }> {
  if (input.confirm !== true) throw new Error("Pass confirm: true to delete an image.");
  const slug = assertBlogSlug(input.slug);
  const filename = sanitizeImageFilename(input.filename);
  const publicPath = publicBlogImagePath(slug, filename);
  const legacyPath = `/images/blog/${slug}/${filename}`;

  let heroFallback: string | undefined;
  let sha = "none";
  const markdown = readPost(slug);
  if (markdown && (markdown.includes(publicPath) || markdown.includes(legacyPath))) {
    const fallback = PLACE_HEROES.salado;
    sha = writePost(
      slug,
      patchedHeroMarkdown(markdown, slug, fallback.image, fallback.alt)
    ).sha;
    heroFallback = fallback.image;
  }

  deleteImage(slug, filename);
  revalidateBlog(slug);
  return { deleted: publicPath, sha, heroFallback };
}

export async function deleteBlogPost(input: {
  slug: string;
  confirm: boolean;
}): Promise<{ slug: string; sha: string; files: string[] }> {
  if (input.confirm !== true) throw new Error("Pass confirm: true to delete a post.");
  const slug = assertBlogSlug(input.slug);
  if (!readPost(slug)) throw new Error(`No post found for ${slug}.`);

  const images = deletePostImages(slug);
  deletePost(slug);
  revalidateBlog(slug);
  return {
    slug,
    sha: "deleted",
    files: [`posts/${slug}.md`, ...images.map((name) => `images/${slug}/${name}`)],
  };
}

function patchedHeroMarkdown(
  markdown: string,
  slug: string,
  heroImage: string,
  heroAlt: string
): string {
  const next = patchFrontmatter(markdown, {
    heroImage,
    heroAlt,
    updatedAt: todayCentralIso(),
  });
  const validated = validatePost(next, {
    mode: "edit",
    existingSlugs: new Set([slug]),
    today: todayCentralIso(),
  });
  if (!validated.ok) {
    throw new Error(validated.errors.join(" "));
  }
  return validated.markdown;
}
