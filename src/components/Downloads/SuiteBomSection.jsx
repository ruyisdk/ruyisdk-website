import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { usePluginData } from '@docusaurus/useGlobalData';
import useBrokenLinks from '@docusaurus/useBrokenLinks';
import CodeBlock from '@theme/CodeBlock';
import {
  AlertCircle,
  ArrowRight,
  Blocks,
  Box,
  Check,
  CodeXml,
  Copy,
  Cpu,
  Database,
  Download,
  ExternalLink,
  FileCode2,
  HardDriveDownload,
  Info,
  Monitor,
  Package,
  Terminal,
} from 'lucide-react';

import { COMPONENT_META, CONTENT_SOFTWARE, DIST_MIRROR_URL, PACKAGES_INDEX_URL } from '@site/src/data/ruyisdkBom';
import './suiteTable.css';

const KIND_ICONS = {
  'package-manager': Box,
  'ide-plugin': CodeXml,
  tool: HardDriveDownload,
  ide: Monitor,
  toolchain: Cpu,
  emulator: Terminal,
};

const KIND_LABELS = {
  'package-manager': { id: 'downloads.suite.kind.package-manager', message: '包管理器' },
  'ide-plugin': { id: 'downloads.suite.kind.ide-plugin', message: 'IDE 插件' },
  tool: { id: 'downloads.suite.kind.tool', message: '工具' },
  ide: { id: 'downloads.suite.kind.ide', message: '集成开发环境' },
  toolchain: { id: 'downloads.suite.kind.toolchain', message: '工具链' },
  emulator: { id: 'downloads.suite.kind.emulator', message: '模拟器' },
};

const CORE_ACCENTS = {
  ruyi: 'from-[#fffbeb] to-white dark:from-amber-500/10 dark:to-[#151b23] border-amber-300/70 dark:border-amber-400/25 text-[#c88a04] dark:text-amber-400',
  'ruyisdk-vscode-extension': 'from-[#eff5ff] to-white dark:from-blue-500/10 dark:to-[#151b23] border-blue-300/70 dark:border-blue-400/25 text-[#1648B8] dark:text-[#79a8ff]',
  'ruyi-imager': 'from-[#f0fdf4] to-white dark:from-emerald-500/10 dark:to-[#151b23] border-emerald-300/70 dark:border-emerald-400/25 text-emerald-700 dark:text-emerald-300',
  'ruyisdk-ide': 'from-[#f5f3ff] to-white dark:from-violet-500/10 dark:to-[#151b23] border-violet-300/70 dark:border-violet-400/25 text-violet-700 dark:text-violet-300',
};

function pickLocalizedText(value, locale) {
  if (!value) return '';
  return value[locale] || value['zh-Hans'] || value.en || Object.values(value)[0] || '';
}

function CoreComponentCard({ component, locale }) {
  const Icon = KIND_ICONS[component.kind] || Package;
  const accent = CORE_ACCENTS[component.name] || CORE_ACCENTS.ruyi;
  const kindLabel = KIND_LABELS[component.kind];
  const prerelease = Boolean(component.prerelease);

  return (
    <article
      id={component.name === 'ruyi-imager' ? 'ruyi-imager' : undefined}
      className={`flex flex-col rounded-2xl border bg-gradient-to-br p-5 sm:p-6 shadow-[0_8px_24px_rgba(10,44,126,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(10,44,126,0.1)] scroll-mt-24 ${accent}`}
    >
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/85 shadow-xs dark:bg-white/10">
        <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
      </div>

      <h3 className="break-all text-lg font-bold text-slate-900 dark:text-slate-100">
        {component.name}
      </h3>
      <div className="mt-1 mb-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-slate-500 dark:text-slate-400">
          {kindLabel ? <Translate id={kindLabel.id}>{kindLabel.message}</Translate> : component.kind}
        </span>
        <span className="text-slate-300 dark:text-slate-600">·</span>
        <span className="inline-flex items-center rounded-md bg-slate-900/5 dark:bg-white/10 px-2 py-0.5 font-mono font-semibold text-slate-800 dark:text-slate-100">
          v{component.version}
        </span>
        {prerelease && (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 font-semibold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
            <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
            <Translate id="downloads.suite.prerelease.badge">发布候选</Translate>
          </span>
        )}
      </div>

      <p className="flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {pickLocalizedText(component.description, locale)}
      </p>

      {prerelease && (
        <div className="mt-3 text-xs font-medium text-amber-700 dark:text-amber-300">
          <Translate id="downloads.suite.prerelease.notice">候选版本已发布，欢迎测试与反馈</Translate>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <a
          href={component.download}
          target="_blank"
          rel="noopener noreferrer"
          className="primary-button inline-flex items-center gap-1.5 text-sm font-semibold no-underline"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <Translate id="downloads.suite.button.download">前往下载</Translate>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>
        <a
          href={component.source}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium text-[#1648B8] hover:text-[#0A2C7E] dark:text-[#79a8ff] dark:hover:text-[#a5c5ff] hover:underline"
        >
          <Translate id="downloads.suite.button.source">源码</Translate>
        </a>
      </div>

      {component.extraLinks?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1.5 border-t border-slate-200/80 dark:border-white/10 pt-3 text-xs text-slate-500 dark:text-slate-400">
          {component.extraLinks.map((link) =>
            link.href.startsWith('/') ? (
              <Link key={link.href} to={link.href} className="font-medium text-[#1648B8] hover:underline dark:text-[#79a8ff]">
                {link.labelId ? <Translate id={link.labelId}>{link.labelMessage}</Translate> : link.label}
              </Link>
            ) : (
              <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="font-medium text-[#1648B8] hover:underline dark:text-[#79a8ff]">
                {link.labelId ? <Translate id={link.labelId}>{link.labelMessage}</Translate> : link.label}
              </a>
            ),
          )}
        </div>
      )}
    </article>
  );
}

function fallbackCopyText(text) {
  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  } finally {
    document.body.removeChild(textarea);
  }
  return ok;
}

function useCopyReset(duration = 2000) {
  const [copyState, setCopyState] = useState({ key: null, status: 'idle' });
  const timerRef = useRef(null);
  const attemptRef = useRef(0);

  useEffect(() => () => {
    attemptRef.current += 1;
    clearTimeout(timerRef.current);
  }, []);

  const handleCopy = async (key, text) => {
    const attemptId = ++attemptRef.current;
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      } else {
        ok = fallbackCopyText(text);
      }
    } catch {
      ok = fallbackCopyText(text);
    }

    if (attemptId !== attemptRef.current) return;

    setCopyState({ key, status: ok ? 'copied' : 'failed' });
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopyState({ key: null, status: 'idle' }), duration);
  };

  return [copyState, handleCopy];
}

function InstallCommand({ command, copyStatus, onCopy }) {
  const copyLabel = translate(
    {
      id: 'downloads.suite.button.copyCommand',
      message: '复制安装命令：{command}',
    },
    { command },
  );

  return (
    <button
      type="button"
      onClick={onCopy}
      title={command}
      aria-label={copyLabel}
      className="group inline-flex max-w-full cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-[#f8fafd] px-2.5 py-1.5 font-mono text-xs text-slate-700 transition-colors hover:border-[#1648B8]/40 hover:text-[#1648B8] dark:border-white/10 dark:bg-[#11161d] dark:text-slate-200 dark:hover:border-[#79a8ff]/40 dark:hover:text-[#a5c5ff]"
    >
      <span className="break-all text-left">{command}</span>
      {copyStatus === 'copied' ? (
        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
      ) : copyStatus === 'failed' ? (
        <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5 shrink-0 opacity-60 group-hover:opacity-100" aria-hidden="true" />
      )}
    </button>
  );
}

function ComponentBinaries({ binaries }) {
  if (!binaries?.length) {
    return (
      <a
        href={DIST_MIRROR_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs font-medium text-[#1648B8] hover:underline dark:text-[#79a8ff]"
      >
        <Translate id="downloads.suite.table.binariesMirrors">镜像目录</Translate>
        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
      </a>
    );
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {binaries.map((binary) => (
        <a
          key={binary.url}
          href={binary.url}
          target="_blank"
          rel="noopener noreferrer"
          title={binary.url.split('/').pop()}
          className="inline-flex items-center gap-1 rounded-md border border-[#1648B8]/20 bg-[#eff5ff]/70 px-2 py-1 font-mono text-[11px] font-medium text-[#1648B8] transition-colors hover:border-[#1648B8]/50 hover:bg-[#eff5ff] dark:border-[#79a8ff]/25 dark:bg-[#79a8ff]/10 dark:text-[#a5c5ff] dark:hover:bg-[#79a8ff]/20"
        >
          {binary.label}
          <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

const TOOLBAR_BUTTON =
  'inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1648B8]/40 hover:bg-[#eff5ff] hover:text-[#1648B8] no-underline dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/20 dark:hover:text-white';

function TomlPanel({ rawToml, tomlFilename, tomlPath, onBack }) {
  const tomlUrl = useBaseUrl(tomlPath);

  return (
    <div className="min-w-0 rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-[0_8px_24px_rgba(10,44,126,0.04)] dark:border-white/10 dark:bg-[#151b23]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
          <FileCode2 className="h-4 w-4 shrink-0 text-[#1648B8] dark:text-sky-400" aria-hidden="true" />
          <span>{tomlFilename}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href={tomlUrl} download={tomlFilename} className={TOOLBAR_BUTTON}>
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <Translate id="downloads.suite.button.downloadToml">下载 .toml</Translate>
          </a>
          <button type="button" onClick={onBack} className={`${TOOLBAR_BUTTON} justify-center`}>
            <Translate id="downloads.suite.button.cardView">返回清单视图</Translate>
          </button>
        </div>
      </div>
      <div className="suite-codeblock min-w-0">
        <CodeBlock language="toml" title={tomlFilename} wrapLongLines>
          {rawToml}
        </CodeBlock>
      </div>
    </div>
  );
}

export default function SuiteBomSection() {
  useBrokenLinks().collectAnchor('ruyisdk-bom');
  useBrokenLinks().collectAnchor('ruyi-imager');
  const { i18n } = useDocusaurusContext();
  const bomData = usePluginData('docusaurus-bom-manifest');
  const [showToml, setShowToml] = useState(false);
  const [copyState, copyCommand] = useCopyReset();
  const locale = i18n?.currentLocale || 'zh-Hans';
  const { release, index, components, rawToml, tomlFilename, tomlPath } = bomData;
  const coreComponents = useMemo(
    () =>
      components
        .map((component) => {
          const meta = COMPONENT_META[component.name] || {};
          const extraLinks = typeof meta.extraLinks === 'function' ? meta.extraLinks(component) : meta.extraLinks;
          return {
            ...meta,
            ...component,
            extraLinks,
          };
        })
        .filter((c) => (c.tier || 'core') === 'core'),
    [components],
  );

  return (
    <div className="suite-page w-full font-inter">
      {/* Product hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[#1648B8]/15 bg-gradient-to-br from-[#eff5ff] via-white to-[#fffbeb] px-6 py-9 sm:px-10 sm:py-12 dark:border-[#79a8ff]/20 dark:from-[#14203a] dark:via-[#151b23] dark:to-[#1d1b18] shadow-[0_16px_40px_rgba(10,44,126,0.08)]">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#1648B8]/8 blur-3xl dark:bg-[#79a8ff]/10" aria-hidden="true" />
        <div className="relative z-10">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-5xl">
            RuyiSDK {release.version}
          </h1>

          <div className="mt-5 flex max-w-4xl flex-col gap-3">
            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              <Translate id="downloads.suite.hero.subtitle">
                {'RuyiSDK 是面向 RISC-V 开发场景打造的一体化开发套件，包含面向 RISC-V 的包管理器、IDE 插件及产品工具，以及基础工具链、QEMU 等基础软件。'}
              </Translate>
            </p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
              <Translate id="downloads.suite.hero.start">
                {'您可以从包管理器、IDE 插件或 IDE 开始使用 RuyiSDK，具体选择取决于您的使用习惯：习惯命令行（CLI）推荐从 ruyi 包管理器开始；习惯图形界面（GUI）建议从 IDE 插件或 RuyiSDK IDE 开始。'}
              </Translate>
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href="#ruyisdk-bom" className="primary-button inline-flex items-center gap-2 text-sm font-semibold no-underline">
              <Blocks className="h-4 w-4 shrink-0" aria-hidden="true" />
              <Translate id="downloads.suite.cta.manifest">查看产品清单</Translate>
            </a>
            <Link to="/downloads/tools" className="secondary-button inline-flex items-center gap-2 text-sm font-semibold no-underline">
              <Translate id="downloads.suite.cta.tools">进入下载中心</Translate>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              to="/downloads/versioning"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#1648B8] hover:underline dark:text-[#79a8ff]"
            >
              <Translate id="downloads.suite.cta.versioning">版本说明</Translate>
            </Link>
          </div>
        </div>
      </section>

      {/* Product manifest */}
      <section id="ruyisdk-bom" className="mt-10 scroll-mt-24">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 sm:text-3xl">
              <Translate id="downloads.suite.manifest.title">产品清单</Translate>
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              <Translate id="downloads.suite.manifest.subtitle">
                以下工具组件构成 RuyiSDK 2026.12 产品清单，按 TOML 结构组织；各组件独立分发，可单独下载与使用。基础软件作为内容滚动更新，见下方「基础软件」。
              </Translate>
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowToml(false)}
              className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                !showToml
                  ? 'bg-[#1648B8] text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-[#1648B8]/40 dark:border-white/15 dark:bg-[#151b23] dark:text-slate-300'
              }`}
            >
              <Translate id="downloads.suite.view.cards">清单视图</Translate>
            </button>
            <button
              type="button"
              onClick={() => setShowToml(true)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                showToml
                  ? 'bg-[#1648B8] text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-[#1648B8]/40 dark:border-white/15 dark:bg-[#151b23] dark:text-slate-300'
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <Translate id="downloads.suite.button.tomlView">查看 TOML 原文</Translate>
            </button>
          </div>
        </div>

        {showToml ? (
          <TomlPanel
            rawToml={rawToml}
            tomlFilename={tomlFilename}
            tomlPath={tomlPath}
            onBack={() => setShowToml(false)}
          />
        ) : (
          <div className="space-y-8">
            {/* Core tools */}
            <div className="flex flex-col gap-4">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                <Translate id="downloads.suite.manifest.core">核心工具</Translate>
                <span className="shrink-0 text-xs font-normal text-slate-500 dark:text-slate-400">({coreComponents.length})</span>
              </h3>
              <div className="grid gap-5 md:grid-cols-2">
                {coreComponents.map((component) => (
                  <CoreComponentCard key={component.name} component={component} locale={locale} />
                ))}
              </div>
            </div>

          </div>
        )}
      </section>

      {/* Foundational software: rolling content, not bound to top-level version */}
      <section id="ruyisdk-content" className="mt-10 scroll-mt-24">
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-start md:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 sm:text-3xl">
              <Translate id="downloads.suite.manifest.baseline">基础软件</Translate>
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              <Translate id="downloads.suite.content.subtitle">
                基础软件（GNU / LLVM 工具链、QEMU 模拟器等）作为内容通过 packages-index 滚动更新。更新不设固定周期，主要依据上游新特性与适配进展上架；建议通过 ruyi 包管理器按需安装，也可按宿主架构单独下载二进制包。
              </Translate>
            </p>
          </div>
          <Link
            to="/packages?tab=packages"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#1648B8]/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1648B8] no-underline transition-colors hover:border-[#1648B8]/50 hover:bg-[#eff5ff] dark:border-[#79a8ff]/25 dark:bg-[#151b23] dark:text-[#79a8ff] dark:hover:bg-[#1c2330]"
          >
            <Translate id="downloads.suite.content.allPackages">查看全部软件包</Translate>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-[#1648B8]/15 bg-[#f8fafd] px-4 py-3 text-xs text-slate-600 dark:border-[#79a8ff]/20 dark:bg-[#1c2330]/60 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#1648B8] dark:text-[#79a8ff]">
            <Database className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <Translate id="downloads.suite.content.indexLabel">内容索引</Translate>
          </span>
          <a
            href={PACKAGES_INDEX_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono font-medium text-[#1648B8] hover:underline dark:text-[#79a8ff]"
          >
            packages-index
            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
          </a>
          <span className="text-slate-300 dark:text-slate-600">·</span>
          <span className="font-mono">schema {index.schema}</span>
          <span className="text-slate-300 dark:text-slate-600">·</span>
          <span>
            <Translate id="downloads.suite.content.indexRefLabel">参考快照 index_ref</Translate>{' '}
            <a
              href={`${PACKAGES_INDEX_URL}/commit/${index.ref}`}
              target="_blank"
              rel="noopener noreferrer"
              title={index.ref}
              className="font-mono font-medium text-[#1648B8] hover:underline dark:text-[#79a8ff]"
            >
              {index.ref.slice(0, 7)}
            </a>
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            <Translate id="downloads.suite.content.indexRefNote">仅供追溯，不锁定基础软件版本</Translate>
          </span>
        </div>
        <div className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          <Translate id="downloads.suite.content.sampleNote">
            下表列出常用的工具链与模拟器作为上手示例；完整软件包（含板卡镜像、源码包、分析工具等）可点击「查看全部软件包」，或在终端运行 ruyi list 获取。
          </Translate>
        </div>
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#151b23] shadow-[0_8px_24px_rgba(10,44,126,0.04)]">
          {/* Mobile / tablet card list */}
          <div className="lg:hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 bg-[#f8fafd] px-4 py-2.5 text-xs font-semibold text-slate-500 dark:border-white/10 dark:bg-[#1c2330]/75 dark:text-slate-400">
              <span><Translate id="downloads.suite.table.component">组件</Translate></span>
              <a
                href={DIST_MIRROR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#1648B8] hover:underline dark:text-[#79a8ff]"
              >
                <Translate id="downloads.suite.table.binariesMirrors">镜像目录</Translate>
                <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
            <div className="divide-y divide-slate-200/70 dark:divide-white/10">
              {CONTENT_SOFTWARE.map((component) => {
                const Icon = KIND_ICONS[component.kind] || Package;
                const kindLabel = KIND_LABELS[component.kind];
                const command = component.install_command || `ruyi install ${component.name}`;
                const copyStatus = copyState.key === component.name ? copyState.status : 'idle';
                return (
                  <div key={component.name} className="flex flex-col gap-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2">
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#1648B8] dark:text-[#79a8ff]" aria-hidden="true" />
                        <div className="min-w-0">
                          <div className="break-all font-mono text-[13px] font-semibold text-slate-900 dark:text-slate-100">
                            {component.name}
                          </div>
                          <div className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            {pickLocalizedText(component.description, locale)}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 whitespace-nowrap rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                        {kindLabel ? <Translate id={kindLabel.id}>{kindLabel.message}</Translate> : component.kind}
                      </span>
                    </div>

                    <div>
                      <InstallCommand
                        command={command}
                        copyStatus={copyStatus}
                        onCopy={() => copyCommand(component.name, command)}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        <Translate id="downloads.suite.table.binaries">二进制单独下载</Translate>
                      </span>
                      <ComponentBinaries binaries={component.binaries} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="suite-content-table w-full min-w-[840px] text-left text-sm">
              <thead>
                <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  <th><Translate id="downloads.suite.table.component">组件</Translate></th>
                  <th><Translate id="downloads.suite.table.kind">类型</Translate></th>
                  <th><Translate id="downloads.suite.table.link">获取</Translate></th>
                  <th>
                    <Translate id="downloads.suite.table.binaries">二进制单独下载</Translate>
                    <a
                      href={DIST_MIRROR_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 font-medium normal-case tracking-normal text-[#1648B8] hover:underline dark:text-[#79a8ff]"
                    >
                      <Translate id="downloads.suite.table.binariesMirrors">镜像目录</Translate>
                    </a>
                  </th>
                </tr>
              </thead>
              <tbody>
                {CONTENT_SOFTWARE.map((component) => {
                  const Icon = KIND_ICONS[component.kind] || Package;
                  const kindLabel = KIND_LABELS[component.kind];
                  const command = component.install_command || `ruyi install ${component.name}`;
                  const copyStatus = copyState.key === component.name ? copyState.status : 'idle';
                  return (
                    <tr key={component.name}>
                      <td>
                        <div className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0 text-[#1648B8] dark:text-[#79a8ff]" aria-hidden="true" />
                          <div className="min-w-0">
                            <div className="break-all font-mono text-[13px] font-semibold text-slate-900 dark:text-slate-100">{component.name}</div>
                            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              {pickLocalizedText(component.description, locale)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {kindLabel ? <Translate id={kindLabel.id}>{kindLabel.message}</Translate> : component.kind}
                      </td>
                      <td>
                        <InstallCommand
                          command={command}
                          copyStatus={copyStatus}
                          onCopy={() => copyCommand(component.name, command)}
                        />
                      </td>
                      <td>
                        <ComponentBinaries binaries={component.binaries} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          <Translate id="downloads.suite.manifest.footnote">
            基础软件不设固定更新周期，随上游新特性滚动更新，不随 RuyiSDK 顶层版本锁定；建议通过 ruyi 包管理器安装，也可按宿主架构从软件所镜像站单独下载。
          </Translate>
        </div>
      </section>

      {/* Quick start + secondary tools page */}
      <section className="mt-12 grid gap-5 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#151b23] p-6 shadow-[0_8px_24px_rgba(10,44,126,0.04)]">
          <h3 className="flex items-start gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            <Terminal className="mt-1 h-5 w-5 shrink-0 text-[#1648B8] dark:text-[#79a8ff]" aria-hidden="true" />
            <Translate id="downloads.suite.quickstart.title">快速开始：安装 Ruyi 包管理器</Translate>
          </h3>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <Translate id="downloads.suite.quickstart.desc">
              安装脚本会自动识别系统架构，并从软件所镜像站获取最新版本；安装后即可用 ruyi 管理组件与软件包。
            </Translate>
          </p>
          <div className="suite-codeblock mt-1 min-w-0">
            <CodeBlock language="bash" wrapLongLines>
              {`curl --proto '=https' --tlsv1.2 -fsSL https://ruyisdk.org/install.sh | sh`}
            </CodeBlock>
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-between gap-5 rounded-2xl border border-[#1648B8]/20 bg-gradient-to-br from-[#eff5ff] to-white p-6 dark:border-[#79a8ff]/25 dark:from-[#14203a] dark:to-[#151b23]">
          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              <Translate id="downloads.suite.toolsBanner.title">需要按架构选择安装包或切换下载源？</Translate>
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <Translate id="downloads.suite.toolsBanner.desc">
                工具下载中心提供各工具的最新版本、架构选择与软件所镜像站 / GitHub Release 下载入口。
              </Translate>
            </p>
          </div>
          <div>
            <Link to="/downloads/tools" className="primary-button inline-flex items-center gap-2 text-sm font-semibold no-underline">
              <Translate id="downloads.suite.toolsBanner.cta">前往下载中心</Translate>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
