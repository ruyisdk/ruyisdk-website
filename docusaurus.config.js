// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config
import { themes as prismThemes } from "prism-react-renderer";

const i18n = {
  defaultLocale: 'zh-Hans',
  locales: ['zh-Hans', 'en', 'de'],
};

const config = {
  title: "RuyiSDK",
  tagline: "RuyiSDK是面向RISC-V架构的一体化集成开发环境",
  favicon: "img/favicon.ico",
  customFields: {
    // Put your custom environment here
    apiURL: process.env.BASE_URL,
    externalLinks: {
      revyos: {
        "zh-Hans": 'https://docs.revyos.dev/',
        en: 'https://docs.revyos.dev/en/',
      },
      "support-matrix": {
        "zh-Hans": "https://matrix.ruyisdk.org/zh-CN/",
        en: "https://matrix.ruyisdk.org/",
      },
      plct: {
        "zh-Hans": "https://plctlab.org/zh/",
        en: "https://plctlab.org/en/",
        ja: "https://plctlab.org/ja/",
        ru: "https://plctlab.org/ru/",
        ko: "https://plctlab.org/ko/"
      }
    },
  },
  // Set the production url of your site here
  url: "https://ruyisdk.org",
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: "/",

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: "ruyisdk", // Usually your GitHub org/user name.
  projectName: "ruyisdk-website", // Usually your repo name.

  onBrokenLinks: "warn",
  onBrokenMarkdownLinks: "warn",

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n,

  presets: [
    [
      "classic",
      ({
        docs: {
          sidebarPath: "./src/components/core/sidebars.js",
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
        },
        blog: false,
        theme: {
          customCss: ["./src/css/tailwind.css", "./src/css/custom.scss"],
        },
      }),
    ],
  ],

  themeConfig:
    ({
      colorMode: {
        defaultMode: "light",
        disableSwitch: false,
        respectPrefersColorScheme: true,
      },
      image: "img/downloads/ruyi-logo-720.svg",
      navbar: {
        title: "RuyiSDK",
        hideOnScroll: false,
        logo: {
          alt: "RuyiSDK Logo",
          src: "img/downloads/ruyi-logo-720.svg",
        },
        style: "primary",
        items: [
          {
            type: "localeDropdown",
            position: "right",
          },
          { to: "/downloads", label: "下载", position: "left" },
          { to: "/packages", label: "软件包", position: "left" },
          { to: "/news", label: "新闻", position: "left" },
          { to: "/contributors", label: "贡献者", position: "left" },
          { href: "https://ruyisdk.cn", label: "社区", position: "left" },
          {
            label: "关于",
            to: "/about",
            position: "left",
          },
          {
            type: "docSidebar",
            sidebarId: "tutorialSidebar",
            position: "right",
            label: "文档",
          },
          {
            label: "报告问题",
            to: "/issue",
            position: "right",
          },
          {
            href: "https://github.com/ruyisdk",
            label: "GitHub",
            position: "right",
          },
        ],
      },
      footer: {
        style: "light",
        links: [],
        copyright: `Copyright © 2024-2026 Institute of Software, CAS`,
      },
      prism: {
        additionalLanguages: ["bash"],

        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
  plugins: [
    "docusaurus-plugin-sass",
    "./scripts/plugins/news-generator",
    "./scripts/plugins/bom-manifest",
  ],
  // add custom script
  scripts: [
    {
      src: '/js/locale-preference.js',
      'data-default-locale': i18n.defaultLocale,
      'data-locales': i18n.locales.join(' '),
    },
    {
      src: '/js/toc-smooth-scroll.js',
      async: true,
    },
    {
      src: '/js/menu-title-click.js',
      defer: false,
    },
    {
      src: 'https://static.cloudflareinsights.com/beacon.min.js',
      defer: true,
      'data-cf-beacon': JSON.stringify({
        token: '627f2bb5a9274412bbaf0e85a238c90c',
      })
    },
  ],
  // for mermaid support
  markdown: {
    mermaid: true,
  },
  themes: ['@docusaurus/theme-mermaid'],
};

export default config;
