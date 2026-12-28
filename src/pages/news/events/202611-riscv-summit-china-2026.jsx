import { translate } from "@docusaurus/Translate";
import RiscvSummitChina2026Event from "@site/src/components/News/Events/202611_riscv_summit_china_2026";
import Layout from "@theme/Layout";
import React from "react";

export default function RiscvSummitChina2026Page() {
  const title = translate({
    id: "news.events.riscvSummitChina2026.title",
    message:
      "RuyiSDK亮相第六届 RISC-V 中国峰会，持续推进 RISC-V 软硬件生态共建",
  });
  return (
    <Layout title={title} description={title}>
      <RiscvSummitChina2026Event />
    </Layout>
  );
}
