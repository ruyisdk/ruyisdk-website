import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { ArrowLeft } from 'lucide-react';
import DownloadCards from '@site/src/components/Downloads/DownloadCards';
import DownloadGuide from '@site/src/components/Downloads/DownloadGuide';
import { PageBackground } from '@site/src/components/Home/Background';

const SECTION_IDS = {
  packageManager: 'ruyisdk-package-manager',
  vscodeExtension: 'ruyisdk-vscode-extension',
  eclipseExtension: 'ruyisdk-eclipse-extension',
  imager: 'ruyi-imager',
  ide: 'ruyisdk-ide',
};

export default function DownloadsToolsPage() {
  const { i18n } = useDocusaurusContext();
  const localePrefix = i18n.currentLocale === 'zh-Hans' ? '' : `/${i18n.currentLocale}`;
  const privacyUrl = useBaseUrl(`${localePrefix}/docs/legal/privacyPolicy/`);

  return (
    <Layout
      title={translate({ id: 'downloads.tools.meta.title', message: '下载 RuyiSDK' })}
      description={translate({
        id: 'downloads.tools.meta.description',
        message: '按工具选择 RuyiSDK 组件的版本、架构与下载源，包括包管理器、IDE 插件、Ruyi Imager 与 RuyiSDK IDE',
      })}
    >
      <div className="relative min-h-screen text-slate-900 dark:text-slate-100 font-inter">
        <PageBackground />
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center px-4 mt-(--ruyi-page-start)">
          <div className="relative mx-auto w-full z-10 mb-(--ruyi-page-end)">
            <div className="mb-6">
              <Link
                to="/downloads"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1648B8] hover:text-[#0A2C7E] dark:text-[#79a8ff] dark:hover:text-[#a5c5ff] hover:underline"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <Translate id="downloads.tools.back">返回</Translate>
              </Link>
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-center text-slate-900 dark:text-slate-100 tracking-tight">
              <Translate id="downloads.tools.title">下载 RuyiSDK</Translate>
            </h1>

            <DownloadGuide />

            <div className="mb-8 text-center text-slate-500 dark:text-slate-400 text-sm">
              <p>
                <Translate
                  id="downloads.agreement"
                  values={{
                    privacyLink: (
                      <Link to={privacyUrl} className="font-medium text-[#1648B8] hover:text-[#0A2C7E] dark:text-[#79a8ff] hover:underline">
                        <Translate id="downloads.privacy">隐私声明</Translate>
                      </Link>
                    ),
                  }}
                >
                  {'下载并使用 RuyiSDK，即表示您同意许可条款和 {privacyLink}。'}
                </Translate>
              </p>
            </div>

            <DownloadCards sectionIds={SECTION_IDS} />
          </div>
        </div>
      </div>
    </Layout>
  );
}
