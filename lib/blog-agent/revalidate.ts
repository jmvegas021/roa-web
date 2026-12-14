import { revalidatePath } from "next/cache";

export type Revalidator = (path: string) => void;

export function blogRevalidationPaths(slug: string): string[] {
  return ["/blog", `/blog/${slug}`, "/blog/rss.xml", "/blog/feed.json", "/sitemap.xml"];
}

/**
 * Refreshes cached pages after a store write. Outside a Next request context
 * (scripts, tests) revalidatePath throws; that is not a failed write.
 */
export function revalidateBlog(
  slug: string,
  revalidate: Revalidator = (path) => revalidatePath(path)
): void {
  for (const path of blogRevalidationPaths(slug)) {
    try {
      revalidate(path);
    } catch {
      // No request context: nothing cached to refresh.
    }
  }
}
