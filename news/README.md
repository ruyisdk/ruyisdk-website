# News & Event Contribution Guide

Read in other languages:

- [简体中文](./README.zh.md)

This guide describes how news items are organized, authored, localized, verified, and submitted for the RuyiSDK website (`/news` and the homepage news showcase).

## 1. News Sections on `/news`

The `/news` page aggregates three separate feeds via `scripts/plugins/news-generator.js`:

| Feed                       | Source Directory | Source of Truth                                   | Sync Mechanism                                            |
| -------------------------- | ---------------- | ------------------------------------------------- | --------------------------------------------------------- |
| Main news & homepage Top 3 | `news/articles/` | Maintained in this repository                     | Submitted via pull requests                               |
| Biweekly reports           | `news/weeklies/` | Git submodule (`ruyisdk/wechat-articles`, `main`) | Synced weekly by `.github/workflows/update-submodule.yml` |
| Ruyi News (release notes)  | `news/ruyinews/` | Git submodule (`ruyisdk/packages-index`, `main`)  | Synced weekly by `.github/workflows/update-submodule.yml` |

> **Important:** Do **not** place `README.md`, templates, or any non-article Markdown files inside `news/articles/`. `scripts/plugins/news-generator.js` scans `news/articles/*` and treats every `.md` file in that directory as a published news entry. Place documentation directly under `news/`.

---

## 2. Article Types in `news/articles/`

Every news card on `/news` and the homepage Top 3 showcase starts with a Markdown entry in `news/articles/`. Depending on where the target content lives, use one of the three patterns below.

### Type A: External Link News (WeChat / Community Forum)

Use this type when linking to an external article (such as a WeChat Official Account post or community forum announcement).

- **Markdown files**: `news/articles/YYYY-MM-DD-<slug>.md` (plus `.en.md`, and optionally `.de.md`)
- **Cover image**: `static/img/news/articles/YYYY-MM-DD-<slug>.webp` (referenced as `/img/news/articles/YYYY-MM-DD-<slug>.webp`)

Standard 9-line template:

```markdown
---
date: YYYY-MM-DD
link: https://mp.weixin.qq.com/s/<article-id>
image: /img/news/articles/YYYY-MM-DD-<slug>.webp
---

# Article Title

A concise 1-3 sentence summary of the news item.
```

- Docusaurus serves `static/img/...` at `/img/...`.
- Clicking a card on `/news` (`src/pages/news.jsx`) or on the homepage showcase (`src/components/Home/NewsShowcase/index.jsx`) opens `link` in a new tab (`window.open(withBaseUrl(link), "_blank")` / `target="_blank"`).
- Always specify `link` explicitly in frontmatter; otherwise `scripts/plugins/news-generator.js` defaults to `https://mp.weixin.qq.com/s/<filename>`.

### Type B: Internal Technical Blog (`/news/blogs/<slug>`)

Use this type for full-length technical blogs hosted inside this repository.

1. **News list entry**: `news/articles/YYYY-MM-DD-<slug>.{md,en.md[,de.md]}` with `link: /news/blogs/<slug>` and `image: /img/news/blogs/<cover>.webp`.
2. **Article component & MDX content**:
   - `src/components/News/Blogs/<slug>/index.jsx` (wraps localized MDX files with `ArticlePage`)
   - `src/components/News/Blogs/<slug>/mdx/main.zh-Hans.mdx`, `main.en.mdx`, `main.de.mdx`
3. **Blog metadata**: Register `{ slug, date, title, description }` in `BLOG_ARTICLES` inside `src/components/News/Blogs/metadata.js`.
4. **Route page**: `src/pages/news/blogs/<slug>.jsx` rendering `<Layout>` and the blog component.
5. **Images**: Place assets under `static/img/news/blogs/` and reference them as `/img/news/blogs/<filename>.webp`.

### Type C: Internal Event Page (`/news/events/<slug>`)

Use this type for dedicated multi-section event landing pages hosted inside this repository.

1. **News list entry**: `news/articles/YYYY-MM-DD-<slug>.{md,en.md[,de.md]}` with `link: /news/events/<slug>` and `image: /img/news/events/<event_dir>/<cover>.webp`.
2. **Event component & MDX sections**:
   - `src/components/News/Events/<event_dir>/index.jsx` (loads localized sections via `resolveLocalizedContent`)
   - Localized MDX files under `src/components/News/Events/<event_dir>/mdx/` (`.zh-Hans.mdx`, `.en.mdx`, `.de.mdx`)
3. **Route page**: `src/pages/news/events/<slug>.jsx`.
4. **Images**: Place assets under `static/img/news/events/<event_dir>/` and reference them as `/img/news/events/<event_dir>/<filename>.webp`.

---

## 3. Localization & Metadata Rules

### Locale Suffixes and Fallback

`scripts/plugins/news-generator.js` groups files in `news/articles/` by base filename (`YYYY-MM-DD-<slug>`):

| Filename                  | Locale                         |
| ------------------------- | ------------------------------ |
| `YYYY-MM-DD-<slug>.md`    | `zh-Hans` (default & fallback) |
| `YYYY-MM-DD-<slug>.en.md` | `en`                           |
| `YYYY-MM-DD-<slug>.de.md` | `de`                           |

If a locale-specific file (such as `.de.md`) is absent, the plugin automatically falls back to the default `.md` file. At a minimum, provide `.md` and `.en.md` (add `.de.md` when German translation is available).

### Metadata Extraction (`scripts/plugins/news-metadata.js`)

- **`title`**: Uses `frontmatter.title` if specified; otherwise uses the first `# H1` heading in the Markdown body (falling back to the filename without `.md`).
- **`summary`**: Automatically extracted from the Markdown body (strips frontmatter, fenced code blocks, inline code, images, HTML tags, headings, and bold/italic markers; keeps link text), normalized to single spaces, and truncated to 200 characters (`...` appended if longer).
- **`date`**: Uses `frontmatter.date` (`YYYY-MM-DD`) if specified, or parses `YYYY-MM-DD` from the filename. Articles are sorted newest-first. Entries whose `date` is in the future (`timestamp > Date.now()`) are hidden on `/news` and the homepage showcase until that release date arrives.
- **`image`**: Uses `frontmatter.image` if specified, otherwise the first Markdown or HTML image in the body. If omitted or unavailable at runtime, cards fall back to `/img/downloads/ruyi-logo-720.svg`.

---

## 4. Cover Image Requirements

- **Format & color mode**: `.webp`, RGB.
- **Aspect ratio & dimensions**: ~4:3 landscape (for example, `980×720` or `1080×810`), which fits both `/news` list cards and the homepage `3:2` showcase crop cleanly.
- **Target file size**: ~30–120 KB.
- **Metadata hygiene**: Strip EXIF, XMP, GPS, and ICC metadata before committing.
- `scripts/check-news-images.cjs` verifies that every local `/img/...` image path in `news/articles/*.md` frontmatter exists under `static/img/...`.

---

## 5. Local Verification Checklist

Run the following checks from the repository root before committing:

1. **Prettier formatting check**:

   ```bash
   pnpm exec prettier --check news/articles/<your-files>.md
   ```

2. **News image path check**:

   ```bash
   pnpm run check:news-images:strict
   ```

   Expected output: `[check-news-images] OK`

3. **Full Docusaurus production build**:

   ```bash
   pnpm run build
   ```

   Confirm the build exits with code `0` and that the `news-generator` log reports the expected article count for each locale.

4. **Workspace cleanliness**:

   Remove temporary build outputs if generated locally (`build/`, `.docusaurus/`) and confirm only intended files appear:

   ```bash
   git status --short
   ```

---

## 6. Commit, DCO & PR Submission

1. **Conventional Commit format**: Use `pages(news): add <Event Name> article` (or an equivalent `pages(news): ...` message) for your commit and PR title.
2. **Mandatory DCO sign-off**: CI enforces DCO checks via `.github/workflows/check.yml`. Always commit with `-s`:

   ```bash
   git commit -s -m "pages(news): add <Event Name> article"
   ```

   Ensure `git config user.name` and `git config user.email` match the `Signed-off-by` line.

3. **Open a Pull Request**: Push the branch to your fork and create a PR targeting `ruyisdk/ruyisdk-website:main`.
