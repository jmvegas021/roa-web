import { handleMcpRequest, isPublicMcpRequest, jsonRpcId, mcpToolNameFromBody } from "@/lib/blog-agent/mcp-server";
import { MCP_TOOLS } from "@/lib/blog-agent/mcp-tools";
import {
  authenticatePublishRequest,
  corsHeaders,
  isPublishConfigured,
  jsonResponse,
} from "@/lib/blog-agent/publish-auth";
import { clientKey, isRateLimited } from "@/lib/blog-agent/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

export function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export function GET() {
  if (!isPublishConfigured()) {
    return jsonResponse({ error: "BLOG_PUBLISH_KEYS (or BLOG_PUBLISH_SECRET) is not configured." }, 503);
  }
  return jsonResponse({
    name: "kevin-blog",
    status: "ok",
    tools: MCP_TOOLS.map((tool) => tool.name),
  });
}

export function HEAD() {
  if (!isPublishConfigured()) {
    return new Response(null, { status: 503, headers: corsHeaders() });
  }
  return new Response(null, { status: 200, headers: corsHeaders() });
}

export async function POST(request: Request) {
  if (!isPublishConfigured()) {
    return jsonResponse({ error: "BLOG_PUBLISH_KEYS (or BLOG_PUBLISH_SECRET) is not configured." }, 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "JSON-RPC body required." }, 400);
  }

  const method =
    body && typeof body === "object" && "method" in body
      ? (body as { method?: unknown }).method
      : undefined;
  const methodName = typeof method === "string" ? method : undefined;
  const keyName = authenticatePublishRequest(request);
  if (!isPublicMcpRequest(methodName, mcpToolNameFromBody(body))) {
    if (!keyName) {
      return jsonResponse({
        jsonrpc: "2.0",
        id: jsonRpcId(body),
        result: {
          content: [
            {
              type: "text",
              text: "Publish and upload need the secret in the connector URL: https://www.kevinshoun.com/api/blog/mcp?key=<your publish key>. Claude.ai/Cowork does not send Authorization headers. Authentication: None. Do not click Connect.",
            },
          ],
          isError: true,
        },
      });
    }
    if (isRateLimited(`mcp:${clientKey(request)}`)) {
      return jsonResponse({ error: "Too many requests." }, 429);
    }
  }

  const handled = await handleMcpRequest(
    (body ?? {}) as Parameters<typeof handleMcpRequest>[0],
    { publishedBy: keyName ?? undefined }
  );
  if (handled.payload === null) {
    return new Response(null, { status: handled.status, headers: corsHeaders() });
  }
  return jsonResponse(handled.payload, handled.status);
}
