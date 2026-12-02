# 新闻与活动投稿指南

阅读本文的其它语言版本：

- [English](./README.md)

本文档说明如何在 RuyiSDK 官网中组织、编写、本地化、校验并提交新闻与活动内容（展示于 `/news` 页面及首页新闻精选区块）。

## 1. `/news` 页面的三个新闻分区

`/news` 页面通过 `scripts/plugins/news-generator.js` 聚合三类数据源：

| 分区                      | 数据目录         | 真实来源                                             | 更新方式                                                 |
| ------------------------- | ---------------- | ---------------------------------------------------- | -------------------------------------------------------- |
| 主新闻列表与首页 Top 3    | `news/articles/` | 本仓库直接维护                                       | 通过 Pull Request 投稿                                   |
| 双周报                    | `news/weeklies/` | Git 子模块（`ruyisdk/wechat-articles`，`main` 分支） | 由 `.github/workflows/update-submodule.yml` 每周自动同步 |
| Ruyi 新闻（版本更新说明） | `news/ruyinews/` | Git 子模块（`ruyisdk/packages-index`，`main` 分支）  | 由 `.github/workflows/update-submodule.yml` 每周自动同步 |

> **注意：** 切勿将 `README.md`、模板文件或任何非新闻正文 Markdown 文件放入 `news/articles/` 目录。`scripts/plugins/news-generator.js` 会扫描 `news/articles/*`，并将该目录下的所有 `.md` 文件作为新闻条目处理。说明文档应放在 `news/` 根目录下。

---

## 2. `news/articles/` 中的三类新闻写法

无论是 `/news` 列表还是首页 Top 3 精选卡片，均以 `news/articles/` 中的 Markdown 条目为入口。根据目标内容形态选择对应方式：

### 类型 A：外链新闻（微信公众号 / 社区论坛等）

适用于指向站外文章（如微信公众号推文、社区论坛公告）的新闻条目。

- **Markdown 条目**：`news/articles/YYYY-MM-DD-<slug>.md`（以及 `.en.md`，可选 `.de.md`）
- **封面图**：`static/img/news/articles/YYYY-MM-DD-<slug>.webp`（frontmatter 中引用为 `/img/news/articles/YYYY-MM-DD-<slug>.webp`）

标准 9 行模板：

```markdown
---
date: YYYY-MM-DD
link: https://mp.weixin.qq.com/s/<article-id>
image: /img/news/articles/YYYY-MM-DD-<slug>.webp
---

# 文章标题

用 1-3 句话概括新闻核心内容。
```

- Docusaurus 会将 `static/img/...` 映射为网站路径 `/img/...`。
- 在 `/news`（`src/pages/news.jsx`）或首页新闻精选（`src/components/Home/NewsShowcase/index.jsx`）点击卡片时，均会在新标签页打开 `link`（`window.open(withBaseUrl(link), "_blank")` / `target="_blank"`）。
- 请务必在 frontmatter 中显式填写 `link`；若未提供，`scripts/plugins/news-generator.js` 会默认拼接 `https://mp.weixin.qq.com/s/<filename>`。

### 类型 B：站内技术博客（`/news/blogs/<slug>`）

适用于正文托管在本仓库内的深度技术博客。

1. **新闻列表入口**：`news/articles/YYYY-MM-DD-<slug>.{md,en.md[,de.md]}`，设置 `link: /news/blogs/<slug>` 与 `image: /img/news/blogs/<cover>.webp`。
2. **博客组件与 MDX 正文**：
   - `src/components/News/Blogs/<slug>/index.jsx`（使用 `ArticlePage` 封装多语言 MDX）
   - `src/components/News/Blogs/<slug>/mdx/main.zh-Hans.mdx`、`main.en.mdx`、`main.de.mdx`
3. **博客元数据**：在 `src/components/News/Blogs/metadata.js` 的 `BLOG_ARTICLES` 中登记 `slug`、`date`、多语言 `title` 与 `description`。
4. **路由页面**：创建 `src/pages/news/blogs/<slug>.jsx`，使用 `<Layout>` 渲染对应博客组件。
5. **图片资源**：放入 `static/img/news/blogs/`，在文中引用为 `/img/news/blogs/<filename>.webp`。

### 类型 C：站内活动专题页（`/news/events/<slug>`）

适用于包含多区块介绍、报名或问卷等信息的站内活动专题页。

1. **新闻列表入口**：`news/articles/YYYY-MM-DD-<slug>.{md,en.md[,de.md]}`，设置 `link: /news/events/<slug>` 与 `image: /img/news/events/<event_dir>/<cover>.webp`。
2. **活动组件与 MDX 分区**：
   - `src/components/News/Events/<event_dir>/index.jsx`（通过 `resolveLocalizedContent` 加载多语言内容）
   - `src/components/News/Events/<event_dir>/mdx/` 下的多语言 MDX 文件（`.zh-Hans.mdx`、`.en.mdx`、`.de.mdx`）
3. **路由页面**：创建 `src/pages/news/events/<slug>.jsx`。
4. **图片资源**：放入 `static/img/news/events/<event_dir>/`，在文中引用为 `/img/news/events/<event_dir>/<filename>.webp`。

---

## 3. 多语言与元数据解析规则

### 语言后缀与回退机制

`scripts/plugins/news-generator.js` 会按基础文件名（`YYYY-MM-DD-<slug>`）聚合 `news/articles/` 下的语言版本：

| 文件名                    | 对应语言                    |
| ------------------------- | --------------------------- |
| `YYYY-MM-DD-<slug>.md`    | `zh-Hans`（默认与回退版本） |
| `YYYY-MM-DD-<slug>.en.md` | `en`                        |
| `YYYY-MM-DD-<slug>.de.md` | `de`                        |

若缺少特定语言文件（例如尚未提供 `.de.md`），插件会自动回退到默认的 `.md` 文件。建议至少同时提供 `.md` 与 `.en.md`（如有德语译文可一并提供 `.de.md`）。

### 元数据提取规则（`scripts/plugins/news-metadata.js`）

- **`title`**：优先读取 `frontmatter.title`，否则取正文首个 `# H1` 标题（再回退到去除 `.md` 后的文件名）。
- **`summary`**：自动从正文提取摘要（移除 frontmatter、代码块、行内代码、图片、HTML 标签、标题及加粗/斜体标记，保留链接文字），合并多余空白并截断至 200 个字符（超出部分附加 `...`）。
- **`date`**：优先读取 `frontmatter.date`（`YYYY-MM-DD`），否则从文件名前缀 `YYYY-MM-DD` 解析。新闻按日期倒序排列；若 `date` 晚于当前时间（`timestamp > Date.now()`），该条目会在 `/news` 及首页精选区块中自动隐藏，直至发布日期到达。
- **`image`**：优先读取 `frontmatter.image`，否则取正文第一张 Markdown 或 HTML 图片；若未提供或加载失败，页面将回退显示 `/img/downloads/ruyi-logo-720.svg`。

---

## 4. 封面图规范

- **格式与色彩空间**：`.webp`，RGB。
- **比例与分辨率**：建议约 4:3 横图（如 `980×720` 或 `1080×810`），可同时兼顾 `/news` 卡片缩略图与首页 `3:2` 精选卡片裁剪效果。
- **文件大小**：建议控制在约 30–120 KB。
- **隐私与元信息清理**：提交前请清除图片中的 EXIF、XMP、GPS、ICC 等元数据。
- `scripts/check-news-images.cjs` 会校验 `news/articles/*.md` 中所有以 `/img/...` 开头的本地图片是否在 `static/img/...` 中存在。

---

## 5. 本地校验清单

提交前请在仓库根目录执行以下检查：

1. **Prettier 格式检查**：

   ```bash
   pnpm exec prettier --check news/articles/<your-files>.md
   ```

2. **新闻封面图路径检查**：

   ```bash
   pnpm run check:news-images:strict
   ```

   正常应输出：`[check-news-images] OK`

3. **Docusaurus 完整生产构建**：

   ```bash
   pnpm run build
   ```

   确认退出码为 `0`，并核对构建日志中 `news-generator` 输出的文章数量符合预期。

4. **清理临时产物并检查工作区状态**：

   如本地生成了临时构建目录（`build/`、`.docusaurus/`），请先清理后再确认变更文件列表：

   ```bash
   git status --short
   ```

---

## 6. 提交、DCO 签名与发起 PR

1. **Conventional Commit 规范**：提交信息与 PR 标题请使用约定式提交格式，例如 `pages(news): add <Event Name> article`。
2. **强制 DCO 签名**：CI（`.github/workflows/check.yml`）会对所有提交执行 DCO 检查。提交时必须使用 `-s` 参数：

   ```bash
   git commit -s -m "pages(news): add <Event Name> article"
   ```

   请确保 `Signed-off-by` 中的姓名和邮箱与 `git config user.name` / `git config user.email` 一致。

3. **提交 Pull Request**：推送分支到个人 fork 仓库，并向 `ruyisdk/ruyisdk-website:main` 发起 PR。
