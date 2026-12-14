import {
  appendFollowUps,
  loadClusterFile,
  markTopicPublished,
  serializeClusterFile,
} from "../../lib/blog-agent/cluster-store";
import { writeCluster, writePost } from "../../lib/blog-store";
import { hasRecentPublish, selectNextTopic } from "../../lib/blog-agent/select-topic";
import { loadPostSummaries } from "../../lib/blog/load-posts";
import { validatePost } from "../../lib/blog-agent/validate-post";
import { generatePost } from "./generate-post";

async function main() {
  const dryRun = process.env.DRY_RUN === "1";
  const posts = loadPostSummaries();

  if (!process.env.FORCE_TOPIC && hasRecentPublish(posts)) {
    console.log("Skipping: a post was published within the cooldown window.");
    return;
  }

  const cluster = loadClusterFile();
  const forced = process.env.FORCE_TOPIC?.trim();
  const topic = forced
    ? cluster.topics.find((item) => item.id === forced || item.title === forced) ??
      null
    : selectNextTopic(posts, cluster.topics);

  if (!topic) {
    console.log("Skipping: no queued cluster topic.");
    return;
  }

  console.log(`Drafting: ${topic.title} (${topic.id})`);
  const existingSlugs = new Set(posts.map((post) => post.slug));
  let draft = await generatePost(topic);
  let validated = validatePost(draft.markdown, { mode: "create", existingSlugs });

  if (!validated.ok) {
    console.warn("First draft failed gates:", validated.errors);
    draft = await generatePost(topic, {
      revisionErrors: validated.errors,
      previousMarkdown: draft.markdown,
    });
    validated = validatePost(draft.markdown, { mode: "create", existingSlugs });
  }

  if (!validated.ok) {
    console.error("Revision still failed:", validated.errors);
    process.exit(1);
  }

  const nextCluster = appendFollowUps(
    markTopicPublished(cluster, topic.id, validated.slug),
    draft.followUps
  );

  if (dryRun) {
    console.log(`DRY_RUN canonical would be /blog/${validated.slug}`);
    console.log(validated.markdown);
    console.log("Follow-ups:", draft.followUps);
    return;
  }

  const post = writePost(validated.slug, validated.markdown);
  const cluster2 = writeCluster(serializeClusterFile(nextCluster));
  console.log(`Wrote ${post.path} in the blog store`);
  console.log(`Updated ${cluster2.path} in the blog store`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
