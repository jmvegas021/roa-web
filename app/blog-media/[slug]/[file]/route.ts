import { readImage } from "@/lib/blog-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CONTENT_TYPES: Record<string, string> = {
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
};

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const FILE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(webp|jpg|jpeg|png)$/;

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string; file: string }> }
) {
  const { slug, file } = await context.params;
  if (!SLUG_PATTERN.test(slug) || !FILE_PATTERN.test(file)) {
    return new Response("Not found", { status: 404 });
  }

  let data: Buffer | null;
  try {
    data = readImage(slug, file);
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  if (!data) return new Response("Not found", { status: 404 });

  const extension = file.slice(file.lastIndexOf(".") + 1);
  return new Response(new Uint8Array(data), {
    status: 200,
    headers: {
      "content-type": CONTENT_TYPES[extension],
      "content-length": String(data.length),
      "cache-control": "public, max-age=86400, stale-while-revalidate=604800",
      "x-content-type-options": "nosniff",
    },
  });
}
