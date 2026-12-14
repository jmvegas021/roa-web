import { loadPostSummaries } from "@/lib/blog/load-posts";
import { listPostSlugs, writeCluster, writePost } from "@/lib/blog-store";
import { PRODUCTION_SITE_URL } from "@/lib/site/siteUrl";
import {
  appendFollowUps,
  loadClusterFile,
  markTopicPublished,
  serializeClusterFile,
} from "./cluster-store";
import { patchFrontmatter } from "./patch-frontmatter";
import { revalidateBlog, type Revalidator } from "./revalidate";
import { selectNextTopic } from "./select-topic";
import type { PublishMode } from "./types";
import { validatePost } from "./validate-post";

export interface PublishMarkdownInput {
  markdown: string;
  mode: PublishMode;
  followUps?: string[];
  topicId?: string;
  /** Name of the publish key that authorized this write. Never the secret. */
  publishedBy?: string;
  /** Overrides next/cache revalidatePath (tests). */
  revalidate?: Revalidator;
}

export interface PublishMarkdownResult {
  canonicalUrl: string;
  slug: string;
  title: string;
  sha: string;
  files: string[];
}

export function todayCentralIso(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
  }).format(now);
}

export async function publishValidatedMarkdown(
  input: PublishMarkdownInput
): Promise<
  | { ok: true; result: PublishMarkdownResult }
  | { ok: false; status: number; errors: string[] }
> {
  const existingSlugs = new Set(listPostSlugs());

  const validated = validatePost(input.markdown, {
    mode: input.mode,
    existingSlugs,
    today: todayCentralIso(),
  });
  if (!validated.ok) return { ok: false, status: 422, errors: validated.errors };

  const markdown = input.publishedBy
    ? patchFrontmatter(validated.markdown, { publishedBy: input.publishedBy })
    : validated.markdown;

  const cluster = loadClusterFile();
  const topicId =
    input.topicId ??
    cluster.topics.find(
      (topic) =>
        topic.status === "queued" &&
        topic.title.toLowerCase() === validated.title.toLowerCase()
    )?.id;
  let nextCluster = cluster;
  if (topicId) nextCluster = markTopicPublished(nextCluster, topicId, validated.slug);
  if (input.followUps?.length) {
    nextCluster = appendFollowUps(nextCluster, input.followUps);
  }

  const written = writePost(validated.slug, markdown);
  const files = [written.path];
  if (JSON.stringify(nextCluster) !== JSON.stringify(cluster)) {
    files.push(writeCluster(serializeClusterFile(nextCluster)).path);
  }
  revalidateBlog(validated.slug, input.revalidate);

  return {
    ok: true,
    result: {
      canonicalUrl: `${PRODUCTION_SITE_URL}/blog/${validated.slug}`,
      slug: validated.slug,
      title: validated.title,
      sha: written.sha,
      files,
    },
  };
}

export async function suggestedTopicPayload() {
  const posts = loadPostSummaries();
  const topic = selectNextTopic(posts, loadClusterFile().topics);
  return {
    suggested: topic,
    liveCount: posts.length,
    posts: posts.map((post) => ({
      slug: post.slug,
      title: post.title,
      url: `${PRODUCTION_SITE_URL}/blog/${post.slug}`,
      category: post.category,
      publishedAt: post.publishedAt,
    })),
  };
}
