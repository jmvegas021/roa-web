# Publish

Claude talks to **kevinshoun.com** only. Posts, images, and the topic list are stored on the site's own server. There is no Git step and no rebuild.

Do not publish if the [seo.md](seo.md) checklist failed. Revise the Markdown first.

## What the server stores

The server only stores:

- posts by slug (lowercase, hyphenated)
- follow-up topics (the cluster list)
- images per post: `{slug}/{file}.{webp,jpg,jpeg,png}`, served at `/blog-media/{slug}/{file}`

It rejects anything else (paths, odd filenames, other file types).

## Kevin’s computer (no setup script)

Kevin does **not** install Git, Node, a token, or a local script. One-time in Claude Desktop or Cowork:

1. Ask the site operator for a personal publish key. Each person gets their own (the server keeps `BLOG_PUBLISH_KEYS` as `name:secret,name2:secret2`). The operator revokes a key by removing its entry.
2. Settings → Connectors → Add custom connector
   - Name: `Kevin Shoun Blog`
   - URL: `https://www.kevinshoun.com/api/blog/mcp?key=<your publish key>` (key in the URL; Claude.ai/Cowork does not send custom headers). Clients that can set headers may send `Authorization: Bearer <your publish key>` instead.
   - Authentication: **None** (do not click Connect, do not use OAuth, do not add an Authorization header)
3. Restart Claude.

Do not put the key in this skill file. Published posts record only the key's name as `publishedBy`.

## Tools

Use only these connector tools.

| Kevin wants | Tool |
|---|---|
| See what is live | `list_blog_posts` |
| Next scheduled topic | `suggest_next_topic` |
| Read a post | `get_blog_post` |
| Write or rewrite a post | `publish_blog_post` (`mode: create` or `edit`) |
| Delete a post | `delete_blog_post` (`confirm: true`) |
| Stock photos | `list_hero_images` |
| Photos already on this post | `list_post_images` |
| Add a photo | `upload_blog_image` (`imageUrl`) or `create_blog_image_upload` then PUT the local file |
| Point hero at an existing path | `set_post_hero` |
| Remove an uploaded photo | `delete_blog_image` (`confirm: true`) |

Public fallback if the connector is down: `GET https://www.kevinshoun.com/blog/feed.json` (titles only).

### Create or edit copy

```
publish_blog_post
  markdown: <full Markdown file>
  mode: create
```

Use `mode: edit` on a live slug. Set `updatedAt` to today. Do not change `slug` unless the user confirmed.

### Images

The server stores images for the post and serves them at `/blog-media/{slug}/{file}`, live as soon as the upload returns. Never type base64. Never tell Kevin the MCP cannot accept images.

**Public source (Library of Congress, Wikimedia, a CDN):**

```
upload_blog_image
  slug: things-to-do-in-salado-texas
  imageUrl: https://tile.loc.gov/image-services/iiif/service:pnp:highsm:29700:29760/full/1600,/0/default.jpg
  filename: hero.jpg
  alt: The white two-story galleried porch of the historic Stagecoach Inn beneath shade trees in Salado, Texas
  setAsHero: true
```

Do not crop-then-rehost. Use the public https file. The server downloads it and stores it.

**Local file in Cowork/Desktop (Kevin attached a photo, or you cropped one):**

```
create_blog_image_upload
  slug: things-to-do-in-salado-texas
  filename: hero.webp
  alt: Historic white two-story saloon building with wraparound porches in downtown Salado, Texas
  setAsHero: true
```

Then PUT the raw bytes (not base64) to `putUrl`:

```
curl -T ./hero.webp '<putUrl>'
```

If PUT/network fails, fall back to `upload_blog_image` + `imageUrl` of the original public source. Do not ask Kevin to host a file. Do not shrink and type base64.

Writes need `?key=<your publish key>` on the connector URL. Claude.ai/Cowork does not send Authorization. Auth None, not OAuth. Do not click Connect.

If `create_blog_image_upload` is missing, the connector is stale: remove **Kevin Shoun Blog** and add it again.

For an in-body still, omit `setAsHero` and insert `![alt](/blog-media/{slug}/{filename})` then `publish_blog_post` mode edit.

If there is no new file, `list_hero_images` then `set_post_hero`. Do not invent paths.

On success, hand off `canonicalUrl`. The post is live within seconds.

## Never

- `delete_blog_post` without the user asking to delete
- Put a publish key in chat
