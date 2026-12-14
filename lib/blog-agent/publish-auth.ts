import { createHash, timingSafeEqual } from "node:crypto";

export const LEGACY_KEY_NAME = "default";
const KEY_NAME_PATTERN = /^[a-z0-9-]{1,32}$/;
const MIN_KEY_SECRET_LENGTH = 32;

export interface PublishKey {
  name: string;
  secret: string;
}

/**
 * Keys come from BLOG_PUBLISH_KEYS="name:secret,name2:secret2". Entries with a
 * bad name or a secret under 32 characters are ignored. BLOG_PUBLISH_SECRET
 * alone is still accepted as the key named "default".
 */
export function getPublishKeys(): PublishKey[] {
  const keys: PublishKey[] = [];
  for (const entry of (process.env.BLOG_PUBLISH_KEYS ?? "").split(",")) {
    const trimmed = entry.trim();
    const colon = trimmed.indexOf(":");
    if (colon < 1) continue;
    const name = trimmed.slice(0, colon).trim();
    const secret = trimmed.slice(colon + 1).trim();
    if (!KEY_NAME_PATTERN.test(name) || secret.length < MIN_KEY_SECRET_LENGTH) continue;
    if (keys.some((key) => key.name === name)) continue;
    keys.push({ name, secret });
  }
  const legacy = process.env.BLOG_PUBLISH_SECRET?.trim();
  if (legacy && !keys.some((key) => key.name === LEGACY_KEY_NAME)) {
    keys.push({ name: LEGACY_KEY_NAME, secret: legacy });
  }
  return keys;
}

export function isPublishConfigured(): boolean {
  return getPublishKeys().length > 0;
}

/** Secret used to sign image upload tickets: the first configured key. */
export function getPublishSecret(): string | undefined {
  return getPublishKeys()[0]?.secret;
}

export function extractPublishToken(request: Request): string {
  const header = request.headers.get("authorization") ?? "";
  if (header.toLowerCase().startsWith("bearer ")) {
    return header.slice(7).trim();
  }
  const apiKey = request.headers.get("x-api-key")?.trim();
  if (apiKey) return apiKey;
  try {
    return new URL(request.url).searchParams.get("key")?.trim() ?? "";
  } catch {
    return "";
  }
}

/** Returns the name of the key that authorizes the request, or null. */
export function authenticatePublishRequest(request: Request): string | null {
  const keys = getPublishKeys();
  if (keys.length === 0) return null;
  const token = extractPublishToken(request);
  if (!token) return null;
  let matched: string | null = null;
  for (const key of keys) {
    if (safeEqual(token, key.secret) && matched === null) matched = key.name;
  }
  return matched;
}

export function isAuthorizedPublishRequest(request: Request): boolean {
  return authenticatePublishRequest(request) !== null;
}

export function unauthorizedResponse(): Response {
  return jsonResponse({ error: "Unauthorized." }, 401);
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...corsHeaders(),
    },
  });
}

export function corsHeaders(): Record<string, string> {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, PUT, OPTIONS",
    "access-control-allow-headers":
      "authorization, content-type, accept, mcp-session-id, x-api-key",
  };
}

function safeEqual(left: string, right: string): boolean {
  const leftDigest = createHash("sha256").update(left).digest();
  const rightDigest = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftDigest, rightDigest);
}
