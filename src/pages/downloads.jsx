import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { PageBackground } from '@site/src/components/Home/Background';
import SuiteBomSection from '@site/src/components/Downloads/SuiteBomSection';

export default function DownloadsPage() {
  const { i18n } = useDocusaurusContext();
  const localePrefix = i18n.currentLocale === 'zh-Hans' ? '' : `/${i18n.currentLocale}`;
  const privacyUrl = useBaseUrl(`${localePrefix}/docs/legal/privacyPolicy/`);

  return (
    <Layout
      title={translate({ id: 'downloads.meta.title', message: '下载' })}
      description={translate({
        id: 'downloads.suite.meta.description',
        message: '下载 RuyiSDK 2026.12：包管理器、VSCode / VSCodium 扩展、Ruyi Imager、RuyiSDK IDE 与完整产品清单',
      })}
    >
      <div className="relative min-h-screen text-slate-900 dark:text-slate-100 font-inter">
        <PageBackground />
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center px-4 mt-(--ruyi-page-start)">
          <div className="relative mx-auto w-full z-10 mb-(--ruyi-page-end)">
            <SuiteBomSection />

            <div className="mt-10 text-center text-slate-500 dark:text-slate-400 text-sm">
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
          </div>
        </div>
      </div>
    </Layout>
  );
}
