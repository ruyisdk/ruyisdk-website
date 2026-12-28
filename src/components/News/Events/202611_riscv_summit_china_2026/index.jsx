import MainDe from "./mdx/main.de.mdx";
import MainEn from "./mdx/main.en.mdx";
import MainZhHans from "./mdx/main.zh-Hans.mdx";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import MarkdownCard from "@site/src/components/About/MarkdownCard";
import { PageBackground } from "@site/src/components/Home/Background";
import resolveLocalizedContent from "@site/src/utils/resolveLocalizedContent";
import React from "react";

const CONTENT = {
  "zh-Hans": MainZhHans,
  en: MainEn,
  de: MainDe,
};

export default function RiscvSummitChina2026Event() {
  const { i18n } = useDocusaurusContext();
  const locale = i18n?.currentLocale;
  const MainContent =
    resolveLocalizedContent(CONTENT, locale) || CONTENT["zh-Hans"];

  return (
    <main
      className="font-inter relative overflow-hidden pt-(--ruyi-page-start)
        pb-(--ruyi-page-end) text-slate-900 dark:text-slate-100"
    >
      <PageBackground />
      <div className="relative z-10 mx-auto max-w-screen-xl px-4">
        <div className="min-w-0">
          <MarkdownCard className="overflow-hidden">
            <MainContent />
          </MarkdownCard>
        </div>
      </div>
    </main>
  );
}
