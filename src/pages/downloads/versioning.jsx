import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import { ArrowLeft, Blocks, Download, Package, RefreshCw } from 'lucide-react';
import { PageBackground } from '@site/src/components/Home/Background';
import '@site/src/components/Downloads/suiteTable.css';

export default function DownloadsVersioningPage() {
  return (
    <Layout
      title={translate({ id: 'downloads.versioning.meta.title', message: '版本说明' })}
      description={translate({
        id: 'downloads.versioning.meta.description',
        message: '了解 RuyiSDK 产品版本与工具组件、基础软件内容更新之间的关系，以及版本号格式',
      })}
    >
      <div className="relative min-h-screen text-slate-900 dark:text-slate-100 font-inter">
        <PageBackground />
        <div className="suite-page max-w-4xl mx-auto px-4 mt-(--ruyi-page-start)">
          <div className="relative z-10 mb-(--ruyi-page-end)">
            <Link
              to="/downloads"
              className="inline-flex items-center gap-1.5 mb-6 text-sm font-medium text-[#1648B8] hover:text-[#0A2C7E] dark:text-[#79a8ff] dark:hover:text-[#a5c5ff] hover:underline"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <Translate id="downloads.versioning.back">返回下载首页</Translate>
            </Link>

            <div className="flex flex-col gap-4">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                <Translate id="downloads.versioning.title">版本说明</Translate>
              </h1>
              <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
                <Translate id="downloads.versioning.intro">
                  RuyiSDK 是面向 RISC-V 开发场景的一体化开发套件。它由两类部分共同组成：带产品版本号的 RuyiSDK 工具，以及持续滚动更新的基础软件。
                </Translate>
              </p>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#151b23] p-6 shadow-[0_8px_24px_rgba(10,44,126,0.04)]">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                  <Blocks className="h-5 w-5 shrink-0 text-[#1648B8] dark:text-[#79a8ff]" aria-hidden="true" />
                  <Translate id="downloads.versioning.core.title">产品版本与工具组件</Translate>
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <Translate id="downloads.versioning.core.body">
                    产品版本（如 RuyiSDK 2026.12）用于标识当期配套交付的 RuyiSDK 工具，包括 ruyi 包管理器、VSCode / VSCodium 扩展、RuyiSDK IDE 等。产品清单（TOML）只列这些工具组件，各工具保留自身独立版本号，可单独下载、安装与升级。
                  </Translate>
                </p>
              </div>

              <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#151b23] p-6 shadow-[0_8px_24px_rgba(10,44,126,0.04)]">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                  <RefreshCw className="h-5 w-5 shrink-0 text-[#1648B8] dark:text-[#79a8ff]" aria-hidden="true" />
                  <Translate id="downloads.versioning.baseline.title">基础软件：内容滚动更新</Translate>
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <Translate id="downloads.versioning.baseline.body">
                    GNU / LLVM 工具链、QEMU 模拟器等基础软件作为内容通过 packages-index 滚动更新，沿用各自上游原生版本号，不写入产品版本清单。更新不设固定周期，主要依据上游新特性与适配进展上架，也不必等待产品版本发布；可通过 ruyi 包管理器按需安装，或从软件所镜像站按宿主架构单独下载二进制包。
                  </Translate>
                </p>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <Translate id="downloads.versioning.baseline.index">
                    packages-index 自身不设版本号：以 schema v1 作为兼容契约，以 commit 或日期快照作为标识。产品清单中的 [index]（index_ref）记录发布时的参考快照，仅供追溯，不参与版本比较，也不锁定基础软件版本。
                  </Translate>
                </p>
              </div>

              <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#151b23] p-6 shadow-[0_8px_24px_rgba(10,44,126,0.04)]">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                  <Package className="h-5 w-5 shrink-0 text-[#1648B8] dark:text-[#79a8ff]" aria-hidden="true" />
                  <Translate id="downloads.versioning.format.title">版本号格式</Translate>
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <Translate id="downloads.versioning.format.body">
                    产品版本采用 RuyiSDK YYYY.MM[.P][-TAG] 格式：YYYY 为年份，MM 为发版月份；.P 为同一产品版本的补丁序号；-TAG 为正式发布前的候选标记。
                  </Translate>
                </p>
              </div>

              <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#151b23] p-6 shadow-[0_8px_24px_rgba(10,44,126,0.04)]">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                  <Download className="h-5 w-5 shrink-0 text-[#1648B8] dark:text-[#79a8ff]" aria-hidden="true" />
                  <Translate id="downloads.versioning.install.title">如何获取组件</Translate>
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <Translate id="downloads.versioning.install.body">
                    建议开发者与板卡厂商持续跟进较新版本：通过产品版本了解当期工具组合，从下载页获取工具组件；基础软件通过 ruyi 包管理器按需安装，无需与产品版本同步。
                  </Translate>
                </p>
                <div className="pt-0.5 text-sm">
                  <Link to="/downloads#ruyisdk-bom" className="font-medium text-[#1648B8] hover:underline dark:text-[#79a8ff]">
                    <Translate id="downloads.versioning.install.link">查看完整产品清单</Translate>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
