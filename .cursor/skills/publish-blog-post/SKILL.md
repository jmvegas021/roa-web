---
name: publish-blog-post
description: >-
  Creates or edits Kevin Shoun blog posts as Markdown on kevinshoun.com
  with required SEO (primary keyword, meta description, FAQ, BlogPosting and
  FAQPage schema, internal links) via the site MCP/HTTP publish API. Posts go live
  at /blog within seconds. Use when the user asks to write a blog post, publish a
  journal piece, optimize keywords or FAQ schema, update the post, edit the
  article at a URL, or change the blog titled something. Also use for "write
  a journal post", "publish to the blog", "SEO the Salado article", "add FAQ",
  "fix the Salado vs Belton article", or similar create/edit requests.
---

# Publish blog post

Portable skill for Claude Desktop, Claude Agent, Claude Code, Cowork, and Cursor. Writes Kevin Shoun blog posts to `/blog`. The **Kevin Shoun Blog** connector (`list_blog_posts`, `publish_blog_post`) on kevinshoun.com is what goes live. Posts, images, and the topic list are stored on the site's own server, so there is no Git step and no rebuild. This skill contains no keys or secrets.

Read supporting files when needed (one level deep):

- [seo.md](seo.md) — **read before drafting.** Do not publish if the checklist fails.
- [frontmatter.md](frontmatter.md) — fields, YAML example, slug rules
- [voice.md](voice.md) — brand voice (luxury editorial, not keyword stuffing)
- [image-prompts.md](image-prompts.md) — hero photography
- [publish.md](publish.md) — site MCP/HTTP publish, server-local storage, per-person keys
- [edit.md](edit.md) — resolve title/URL, patch, bump `updatedAt`

## Constants

| Key | Value |
|-----|--------|
| Publish | Kevin Shoun Blog MCP — create/edit/delete posts, upload and swap heroes |
| MCP URL | `https://www.kevinshoun.com/api/blog/mcp?key=<your publish key>` |
| Site | `https://www.kevinshoun.com` |
| Feed | `{site}/blog/feed.json` |
| Live index | `{site}/blog` |
| Live post | `{site}/blog/{slug}` |
| Storage | Server-local blog store: posts, images, and the topic list. The server validates every slug and filename. |
| Images | `{site}/blog-media/{slug}/{file}` |

Keys: each person has their own key (`BLOG_PUBLISH_KEYS` is `name:secret,name2:secret2` on the server). Use it as `Authorization: Bearer <key>` or as `?key=` in the connector URL. Posts record the key name as `publishedBy`, never the secret.

## Mode

**Create** if the user wants a new post (topic, “write”, “publish a blog post”).

**Edit** if they name an existing post — title, `https://…/blog/{slug}`, `/blog/{slug}`, “update the post”, “edit the article at”, “change the blog titled”, “fix the … article”. Follow [edit.md](edit.md).

If unclear, ask one question: create or edit?

## Hard rules

- Read [seo.md](seo.md) before drafting. Do not publish or call a URL live if that checklist fails.
- Do not invent market statistics, volume metrics, or client stories.
- Write only through the connector tools. Never ask for server files or `.env`.
- Do not create a duplicate slug. If the slug or title already exists, offer edit instead.
- Do not change `slug` or `publishedAt` unless the user explicitly confirms (slug change is a redirect risk — refuse until they confirm).
- Do not skip inventory (`list_blog_posts` or `{site}/blog/feed.json`).
- Do not skip FAQ, `keywords`, or internal links on create.
- Do not call Cursor-only image tools as the only image path. Desktop/Agent will not have them. Never block publish on a missing image tool.
- Do not request server logins, tokens, or `.env` access. The connector is the only write path.
- Plain Markdown only (no MDX/JSX). Quote ISO dates in frontmatter (`"YYYY-MM-DD"`).
- Voice stays luxury editorial. Never stuff title, slug, alt, or body with keywords.

## Mode A — Create

Copy and track:

```
Create:
- [ ] Intake (primary keyword + 2–4 secondaries)
- [ ] Inventory
- [ ] Read seo.md → brief → draft
- [ ] Images (heroImage always set)
- [ ] SEO checklist pass (seo.md) — fail = do not publish
- [ ] Publish (or draft-only)
- [ ] Handoff (canonical URL + 3 cluster topics)
```

### 1. Intake

Topic is required. Infer **primary keyword**, **2–4 secondary terms**, audience, and category from the topic. Ask only if the request is vague (no place, no reader, no decision). Do not treat keywords as optional.

| Category | Use when |
|----------|----------|
| `guides` | How-to, buyer/seller education, comparisons |
| `neighborhoods` | Place character, lifestyle, corridor notes |
| `market` | Pricing, inventory conditions, rates, seasonality |
| `relocation` | PCS, Fort Cavazos, incoming military, out-of-state |

Audience defaults: high-income professionals relocating to or already in Salado, Belton, Temple, Georgetown, Harker Heights, Bell & Williamson Counties.

Author defaults to `Kevin Shoun`. Set `priority` 1–10 (flagship comparison/timely market 7–10; standard guide 4–6; niche 2–4). Set `featured: true` only for flagship pieces or when asked.

### 2. Inventory

`GET https://www.kevinshoun.com/blog/feed.json`

Expect `{ slug, title, url, tags, category, publishedAt, updatedAt, description }[]`.

- If title or slug already exists → stop creating; offer Mode B.
- Pick 2–4 internal links from the feed plus evergreen pages: `/neighborhoods`, `/neighborhoods/{market}`, `/listings`, `/agents/kevin-shoun`, and `/contact`.

If the feed 404s or fails: `list_blog_posts` on the Kevin Shoun Blog connector, or list the local checkout. Still refuse duplicates. Do not skip this step.

### 3. Brief → draft

Read [seo.md](seo.md), [voice.md](voice.md), and [frontmatter.md](frontmatter.md) **before writing**. Write 900–1,600 words.

- Title includes the primary keyword naturally (8–120 chars). H1 is `title` (no body `#`).
- Meta `description` 40–180, unique, keyword + relevant place name(s).
- Slug is keyword-ish, lowercase, hyphenated; never stuffed. Filename equals `slug`.
- Definition-first lead: 1–2 extractable sentences in the first 200 words. No “in today’s market”.
- 4–7 `##` sections mapped to search intent. One idea per section.
- 2–4 internal links in prose (not a dump at the end).
- `## Frequently asked questions` (or `## FAQ`) with 3–5 `###` questions phrased as real queries — required so FAQPage JSON-LD has content.
- `keywords` filled with the secondary terms (empty array = fail).
- Real citations only (city/county, Fort Cavazos official, Texas A&M Real Estate Center, Census, TREC). Name + year + URL. If a number cannot be cited, omit it.
- Close with a restrained consult CTA to `/contact` — appointment, not a hard sell.

Run the Create gates in [seo.md](seo.md). If any fail, revise. Do not publish yet.

### 4. Images

Read [image-prompts.md](image-prompts.md). If the photo has a public https URL, `upload_blog_image` with `imageUrl`. If it is a local file, `create_blog_image_upload` then PUT the bytes. Never type base64. Otherwise point `heroImage` at an existing neighborhood photo. **Always set `heroImage`**. `heroAlt` min 8 characters, descriptive of the photo, not stuffed. Publish without new binaries if needed.

### 5. Publish

If [seo.md](seo.md) failed, stop. Read [publish.md](publish.md). Call `publish_blog_post` with the full Markdown. If that tool is missing, return the full Markdown and say it was not published.

### 6. Handoff

```
Canonical: {site}/blog/{slug}
(Live within seconds. No rebuild.)

Changed: content/blog/{slug}.md
Images: {paths or “existing neighborhood fallback”}

SEO:
- Primary: {keyword}
- Secondaries: {…}
- FAQPage: {n} questions
- Checklist: pass

Social caption:
{2–3 sentences, Kevin’s voice, no hashtag spam}

Follow-up cluster (internal-link later):
1. …
2. …
3. …
```

## Mode B — Edit

Triggers: “update this post”, “edit [title]”, “change https://…/blog/…”, “fix the Salado vs Belton article.”

Follow [edit.md](edit.md) and the Edit gates in [seo.md](seo.md): resolve from title or URL → `get_blog_post` for `content/blog/{slug}.md` (not rendered HTML) → apply only the requested edits → **preserve or improve SEO** (do not wipe title/description/keywords unless asked; refresh those plus FAQ if the topic moved) → never change `slug` without explicit confirm → set `updatedAt` to today → `publish_blog_post` with `mode: edit` after SEO edit gates pass → hand off canonical URL + a short diff summary.

## Hosts

| Host | Publish path |
|------|----------------|
| Claude Desktop / Cowork / Agent | Kevin Shoun Blog connector `publish_blog_post` |
| Cursor / Claude Code, repo open | Same connector; local git only as a last resort on allowlisted paths |
| Skill only (no connector) | Draft Markdown in the reply. Do not claim it is live. |

Do not use Cursor `GenerateImage` as the only image method.
