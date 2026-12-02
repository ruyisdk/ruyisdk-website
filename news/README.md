# News & Event Contribution Guide

Read in other languages:

- [简体中文](./README.zh.md)

## 1. `/news` Feeds

| Feed                       | Directory        | Source                             | Sync                                                |
| -------------------------- | ---------------- | ---------------------------------- | --------------------------------------------------- |
| Main news & homepage Top 3 | `news/articles/` | This repository                    | Pull requests                                       |
| Biweekly reports           | `news/weeklies/` | `ruyisdk/wechat-articles` (`main`) | Weekly via `.github/workflows/update-submodule.yml` |
| Ruyi News                  | `news/ruyinews/` | `ruyisdk/packages-index` (`main`)  | Weekly via `.github/workflows/update-submodule.yml` |

`scripts/plugins/news-generator.js` parses `news/articles/*` directly as published entries; keep documentation under `news/`.

## 2. Article Types

### Type A: External Link News

- **Markdown**: `news/articles/YYYY-MM-DD-<slug>.md` (`.en.md`, optional `.de.md`)
- **Cover**: `static/img/news/articles/YYYY-MM-DD-<slug>.webp`

```markdown
---
date: YYYY-MM-DD
link: https://mp.weixin.qq.com/s/<article-id>
image: /img/news/articles/YYYY-MM-DD-<slug>.webp
---

# Article Title

One to three sentence summary.
```

### Type B: Internal Technical Blog (`/news/blogs/<slug>`)

- **Entry**: `news/articles/YYYY-MM-DD-<slug>.{md,en.md[,de.md]}` (`link: /news/blogs/<slug>` in `.md`, `/en/news/blogs/<slug>` in `.en.md`, `/de/news/blogs/<slug>` in `.de.md`; `image: /img/news/blogs/<cover>.webp`)
- **Component & MDX**: `src/components/News/Blogs/<slug>/index.jsx` and `src/components/News/Blogs/<slug>/mdx/main.{zh-Hans,en,de}.mdx`
- **Metadata**: Register `{ slug, date, title, description }` in `BLOG_ARTICLES` (`src/components/News/Blogs/metadata.js`), where `title` and `description` are `{ "zh-Hans", en, de }` maps (fallback: `locale` -> `en` -> `zh-Hans`).
- **Route**: `src/pages/news/blogs/<slug>.jsx`
- **Images**: `static/img/news/blogs/`

### Type C: Internal Event Page (`/news/events/<slug>`)

- **Entry**: `news/articles/YYYY-MM-DD-<slug>.{md,en.md[,de.md]}` (`link: /news/events/<slug>` in `.md`, `/en/news/events/<slug>` in `.en.md`, `/de/news/events/<slug>` in `.de.md`; `image: /img/news/events/<event_dir>/<cover>.webp`)
- **Component & MDX**: `src/components/News/Events/<event_dir>/index.jsx` and `src/components/News/Events/<event_dir>/mdx/*.{zh-Hans,en,de}.mdx`
- **Route**: `src/pages/news/events/<slug>.jsx`
- **Images**: `static/img/news/events/<event_dir>/`

## 3. Localization & Metadata

| Filename                  | Locale                       |
| ------------------------- | ---------------------------- |
| `YYYY-MM-DD-<slug>.md`    | `zh-Hans` (default fallback) |
| `YYYY-MM-DD-<slug>.en.md` | `en`                         |
| `YYYY-MM-DD-<slug>.de.md` | `de`                         |

- `title`: `frontmatter.title`, first `# H1`, or filename without `.md` (`scripts/plugins/news-metadata.js`).
- `summary`: Extracted from body text, truncated at 200 characters.
- `date`: `frontmatter.date` or filename `YYYY-MM-DD`; sorted newest-first, with future dates hidden until release (`src/pages/news.jsx`, `src/components/Home/NewsShowcase/index.jsx`).
- `image`: `frontmatter.image` or first body image, with Markdown syntax taking precedence over HTML (`static/img/...` maps to `/img/...`; default `/img/downloads/ruyi-logo-720.svg`).

## 4. Cover Images

- `.webp`, RGB
- ~4:3 landscape (e.g., `980×720` or `1080×810`)
- ~30–120 KB
- Strip EXIF, XMP, GPS, and ICC metadata

## 5. Verification

```bash
pnpm exec prettier --check "news/articles/*.md"
pnpm run check:news-images:strict
pnpm run build
git status --short
```

## 6. Commit & PR

```bash
git commit -s -m "pages(news): add <Event> article"
```

- DCO sign-off (`-s`) is enforced by `.github/workflows/check.yml`.
- Open a PR targeting `ruyisdk/ruyisdk-website:main`.
