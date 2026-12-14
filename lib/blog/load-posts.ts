import matter from "gray-matter";
import { listPostSlugs, readPost } from "@/lib/blog-store";
import { buildExcerpt } from "./excerpt";
import { parseFrontmatter } from "./frontmatter";
import { sortByPublishedDesc } from "./sort-posts";
import type { BlogPost, BlogPostSummary } from "./types";

function readPostFile(slug: string): BlogPost | null {
  const raw = readPost(slug);
  if (raw === null) return null;
  const { data, content } = matter(raw);
  const frontmatter = parseFrontmatter(data, slug);
  if (!frontmatter) return null;

  const body = content.trim();
  return {
    ...frontmatter,
    body,
    excerpt: buildExcerpt(body),
  };
}

export function loadPublishedPosts(): BlogPost[] {
  const posts = listPostSlugs()
    .map(readPostFile)
    .filter((post): post is BlogPost => post !== null);
  return sortByPublishedDesc(posts);
}

export function loadPostBySlug(slug: string): BlogPost | null {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  return readPostFile(slug);
}

export function toPostSummary(post: BlogPost): BlogPostSummary {
  return {
    title: post.title,
    description: post.description,
    slug: post.slug,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    author: post.author,
    tags: post.tags,
    category: post.category,
    featured: post.featured,
    priority: post.priority,
    heroImage: post.heroImage,
    heroAlt: post.heroAlt,
    keywords: post.keywords,
    excerpt: post.excerpt,
  };
}

export function loadPostSummaries(): BlogPostSummary[] {
  return loadPublishedPosts().map(toPostSummary);
}
