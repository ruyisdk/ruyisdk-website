# 新闻与活动投稿指南

阅读本文的其它语言版本：

- [English](./README.md)

## 1. `/news` 分区

| 分区               | 目录             | 来源                                | 同步方式                                          |
| ------------------ | ---------------- | ----------------------------------- | ------------------------------------------------- |
| 主新闻与首页 Top 3 | `news/articles/` | 本仓库                              | Pull Request                                      |
| 双周报             | `news/weeklies/` | `ruyisdk/wechat-articles`（`main`） | `.github/workflows/update-submodule.yml` 每周同步 |
| Ruyi 新闻          | `news/ruyinews/` | `ruyisdk/packages-index`（`main`）  | `.github/workflows/update-submodule.yml` 每周同步 |

`scripts/plugins/news-generator.js` 会将 `news/articles/*` 直接作为新闻条目解析，说明文档置于 `news/` 下。

## 2. 文章类型

### 类型 A：外链新闻

- **Markdown**：`news/articles/YYYY-MM-DD-<slug>.md`（`.en.md`，可选 `.de.md`）
- **封面图**：`static/img/news/articles/YYYY-MM-DD-<slug>.webp`

```markdown
---
date: YYYY-MM-DD
link: https://mp.weixin.qq.com/s/<article-id>
image: /img/news/articles/YYYY-MM-DD-<slug>.webp
---

# 文章标题

一至三句话概括正文要点。
```

### 类型 B：站内技术博客（`/news/blogs/<slug>`）

- **列表条目**：`news/articles/YYYY-MM-DD-<slug>.{md,en.md[,de.md]}`（`.md` 中设 `link: /news/blogs/<slug>`，`.en.md` 中设 `/en/news/blogs/<slug>`，`.de.md` 中设 `/de/news/blogs/<slug>`；`image: /img/news/blogs/<cover>.webp`）
- **组件与 MDX**：`src/components/News/Blogs/<slug>/index.jsx` 与 `src/components/News/Blogs/<slug>/mdx/main.{zh-Hans,en,de}.mdx`
- **元数据**：在 `src/components/News/Blogs/metadata.js` 的 `BLOG_ARTICLES` 中添加 `{ slug, date, title, description }`，其中 `title` 与 `description` 为 `{ "zh-Hans", en, de }` 映射对象（回退顺序：`locale` -> `en` -> `zh-Hans`）
- **路由页面**：`src/pages/news/blogs/<slug>.jsx`
- **图片目录**：`static/img/news/blogs/`

### 类型 C：站内活动专题页（`/news/events/<slug>`）

- **列表条目**：`news/articles/YYYY-MM-DD-<slug>.{md,en.md[,de.md]}`（`.md` 中设 `link: /news/events/<slug>`，`.en.md` 中设 `/en/news/events/<slug>`，`.de.md` 中设 `/de/news/events/<slug>`；`image: /img/news/events/<event_dir>/<cover>.webp`）
- **组件与 MDX**：`src/components/News/Events/<event_dir>/index.jsx` 与 `src/components/News/Events/<event_dir>/mdx/*.{zh-Hans,en,de}.mdx`
- **路由页面**：`src/pages/news/events/<slug>.jsx`
- **图片目录**：`static/img/news/events/<event_dir>/`

## 3. 多语言与元数据

| 文件名                    | 语言                  |
| ------------------------- | --------------------- |
| `YYYY-MM-DD-<slug>.md`    | `zh-Hans`（默认回退） |
| `YYYY-MM-DD-<slug>.en.md` | `en`                  |
| `YYYY-MM-DD-<slug>.de.md` | `de`                  |

- `title`：取 `frontmatter.title`、首个 `# H1` 或去后缀文件名（`scripts/plugins/news-metadata.js`）。
- `summary`：提取正文文本并截断至 200 个字符。
- `date`：取 `frontmatter.date` 或文件名 `YYYY-MM-DD`；按日期倒序展示，未来日期在到达前自动隐藏（`src/pages/news.jsx`、`src/components/Home/NewsShowcase/index.jsx`）。
- `image`：取 `frontmatter.image` 或正文首张图片，Markdown 图片优先于 HTML 图片（`/img/...` 对应 `static/img/...`，默认 `/img/downloads/ruyi-logo-720.svg`）。

## 4. 封面图规范

- `.webp`，RGB
- 约 4:3 横图（如 `980×720` 或 `1080×810`）
- 约 30–120 KB
- 清除 EXIF、XMP、GPS 与 ICC 元数据

## 5. 本地校验

```bash
pnpm exec prettier --check "news/articles/*.md"
pnpm run check:news-images:strict
pnpm run build
git status --short
```

## 6. 提交与 PR

```bash
git commit -s -m "pages(news): add <Event> article"
```

- CI（`.github/workflows/check.yml`）强制检查 DCO 签名（`-s`）。
- 向 `ruyisdk/ruyisdk-website:main` 发起 PR。
