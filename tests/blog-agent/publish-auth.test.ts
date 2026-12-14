import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  authenticatePublishRequest,
  extractPublishToken,
  isAuthorizedPublishRequest,
  isPublishConfigured,
} from "@/lib/blog-agent/publish-auth";
import { publishValidatedMarkdown, todayCentralIso } from "@/lib/blog-agent/publish-markdown";
import { loadPostBySlug } from "@/lib/blog/load-posts";

test("extractPublishToken reads Bearer, x-api-key, and URL key", () => {
  assert.equal(
    extractPublishToken(
      new Request("https://www.kevinshoun.com/api/blog/mcp", {
        headers: { authorization: "Bearer secret-one" },
      })
    ),
    "secret-one"
  );
  assert.equal(
    extractPublishToken(
      new Request("https://www.kevinshoun.com/api/blog/mcp", {
        headers: { "x-api-key": "secret-two" },
      })
    ),
    "secret-two"
  );
  assert.equal(
    extractPublishToken(
      new Request("https://www.kevinshoun.com/api/blog/mcp?key=secret-three")
    ),
    "secret-three"
  );
  assert.equal(
    extractPublishToken(new Request("https://www.kevinshoun.com/api/blog/mcp")),
    ""
  );
});

const KEY_A = "a".repeat(40);
const KEY_B = "b".repeat(40);

function withEnv(values: Record<string, string | undefined>, run: () => void) {
  const saved: Record<string, string | undefined> = {};
  for (const name of Object.keys(values)) {
    saved[name] = process.env[name];
    if (values[name] === undefined) delete process.env[name];
    else process.env[name] = values[name];
  }
  try {
    run();
  } finally {
    for (const name of Object.keys(saved)) {
      if (saved[name] === undefined) delete process.env[name];
      else process.env[name] = saved[name];
    }
  }
}

function bearer(token: string): Request {
  return new Request("https://www.kevinshoun.com/api/blog/publish", {
    headers: { authorization: `Bearer ${token}` },
  });
}

test("publish-auth: multiple keys accepted", () => {
  withEnv(
    { BLOG_PUBLISH_KEYS: `kevin:${KEY_A},asst:${KEY_B}`, BLOG_PUBLISH_SECRET: undefined },
    () => {
      assert.equal(authenticatePublishRequest(bearer(KEY_A)), "kevin");
      assert.equal(authenticatePublishRequest(bearer(KEY_B)), "asst");
      assert.equal(
        authenticatePublishRequest(
          new Request(`https://www.kevinshoun.com/api/blog/mcp?key=${KEY_B}`)
        ),
        "asst"
      );
      assert.equal(isAuthorizedPublishRequest(bearer(KEY_A)), true);
    }
  );
});

test("publish-auth: unknown key rejected", () => {
  withEnv({ BLOG_PUBLISH_KEYS: `kevin:${KEY_A},short:tooshort`, BLOG_PUBLISH_SECRET: undefined }, () => {
    assert.equal(authenticatePublishRequest(bearer(KEY_B)), null);
    assert.equal(authenticatePublishRequest(bearer("tooshort")), null);
    assert.equal(authenticatePublishRequest(bearer("")), null);
    assert.equal(isPublishConfigured(), true);
  });
  withEnv({ BLOG_PUBLISH_KEYS: `asst:${KEY_B}`, BLOG_PUBLISH_SECRET: undefined }, () => {
    assert.equal(authenticatePublishRequest(bearer(KEY_A)), null);
  });
  withEnv({ BLOG_PUBLISH_KEYS: undefined, BLOG_PUBLISH_SECRET: undefined }, () => {
    assert.equal(isPublishConfigured(), false);
    assert.equal(authenticatePublishRequest(bearer(KEY_A)), null);
  });
});

test("publish-auth: legacy secret works", () => {
  withEnv({ BLOG_PUBLISH_KEYS: undefined, BLOG_PUBLISH_SECRET: "legacy-secret" }, () => {
    assert.equal(isPublishConfigured(), true);
    assert.equal(authenticatePublishRequest(bearer("legacy-secret")), "default");
    assert.equal(authenticatePublishRequest(bearer("other")), null);
  });
});

test("publish-auth: publishedBy recorded", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "publish-auth-"));
  const saved = process.env.BLOG_DATA_DIR;
  process.env.BLOG_DATA_DIR = path.join(dir, "store");
  try {
    const markdown = fs
      .readFileSync(path.join(process.cwd(), "content/blog/buying-in-salado-vs-belton.md"), "utf8")
      .replace(/^updatedAt: .*\n/m, "")
      .replace(/^(publishedAt: .*)$/m, `$1\nupdatedAt: "${todayCentralIso()}"`);
    const result = await publishValidatedMarkdown({
      markdown,
      mode: "edit",
      publishedBy: "asst",
      revalidate: () => {},
    });
    assert.equal(result.ok, true, result.ok ? "" : result.errors.join("; "));
    const stored = fs.readFileSync(path.join(dir, "store/posts/buying-in-salado-vs-belton.md"), "utf8");
    assert.match(stored, /publishedBy: asst/);
    assert.doesNotMatch(stored, new RegExp(KEY_A));
    assert.equal(loadPostBySlug("buying-in-salado-vs-belton")?.publishedBy, "asst");
  } finally {
    if (saved === undefined) delete process.env.BLOG_DATA_DIR;
    else process.env.BLOG_DATA_DIR = saved;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
