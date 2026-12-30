// RuyiSDK 2026.12 产品清单（schema: ruyisdk-bom/v2）
// 产品清单只列工具组件；基础软件作为内容，通过 packages-index 滚动更新，不随顶层版本锁定。
// packages-index 自身不带版本号，以 schema v1 为兼容契约，以 index_ref（commit 或日期快照）作参考标识。

export const DIST_MIRROR_URL = 'https://mirror.iscas.ac.cn/ruyisdk/dist/';
export const PACKAGES_INDEX_URL = 'https://github.com/ruyisdk/packages-index';

export const BOM_2026_12 = {
  schema: 'ruyisdk-bom/v2',
  release: {
    product: 'RuyiSDK',
    version: '2026.12',
    released: '2026-12-29',
  },
  // 参考快照：当日 packages-index 的提交，仅供追溯，不表示锁定
  index: {
    schema: 'v1',
    ref: '66a1f7d62a75047895b10adcd11661ebdab0b74f',
    note: 'reference only, subject to rolling updates',
  },
  components: [
    {
      name: 'ruyi',
      kind: 'package-manager',
      version: '1.0.0',
      source: 'https://github.com/ruyisdk/ruyi',
      tag: '1.0.0',
      download: 'https://github.com/ruyisdk/ruyi/releases/tag/1.0.0',
      tier: 'core',
      description: {
        'zh-Hans': 'RuyiSDK 核心命令行包管理器，负责工具链、软件包与板卡镜像的获取和环境管理。',
        en: 'Core CLI package manager for toolchains, packages and board images, plus environment management.',
        de: 'Kern-CLI-Paketmanager für Toolchains, Pakete und Board-Images sowie Umgebungsverwaltung.',
      },
      extraLinks: [
        { label: 'PyPI', href: 'https://pypi.org/project/ruyi/' },
        { labelId: 'downloads.suite.link.iscasMirror', labelMessage: 'ISCAS 镜像', href: 'https://mirror.iscas.ac.cn/ruyisdk/ruyi/releases/1.0.0/' },
        { labelId: 'downloads.viewDocs', labelMessage: '安装文档', href: '/docs/Package-Manager/installation' },
      ],
    },
    {
      name: 'ruyisdk-vscode-extension',
      kind: 'ide-plugin',
      version: '1.0.0',
      source: 'https://github.com/ruyisdk/ruyisdk-vscode-extension',
      tag: '1.0.0',
      download: 'https://github.com/ruyisdk/ruyisdk-vscode-extension/releases/tag/1.0.0',
      tier: 'core',
      description: {
        'zh-Hans': '面向 VSCode 和 VSCodium 的开发扩展，提供板卡资料、工具链与项目开发辅助能力。',
        en: 'Development extension for VS Code and VSCodium, with board docs, toolchain integration and project assistance.',
        de: 'Entwicklungserweiterung für VS Code und VSCodium mit Board-Dokumentation, Toolchain-Integration und Projektunterstützung.',
      },
      extraLinks: [
        { label: 'Open VSX', href: 'https://open-vsx.org/extension/RuyiSDK/ruyisdk-vscode-extension' },
        { label: 'Marketplace', href: 'https://marketplace.visualstudio.com/items?itemName=RuyiSDK.ruyisdk-vscode-extension' },
        { labelId: 'downloads.viewDocs', labelMessage: '安装文档', href: '/docs/VSCode-Plugins/' },
      ],
    },
    {
      name: 'ruyisdk-ide',
      kind: 'ide',
      version: '1.0.0',
      source: 'https://github.com/ruyisdk/ruyisdk-ide',
      tag: '1.0.0',
      download: 'https://github.com/ruyisdk/ruyisdk-ide/releases/tag/1.0.0',
      tier: 'core',
      description: {
        'zh-Hans': 'RuyiSDK 一体化桌面集成开发环境，面向 RISC-V 开发提供开箱即用的编辑、构建与调试体验。',
        en: 'All-in-one desktop IDE for RISC-V development with integrated editing, build and debug workflows.',
        de: 'Integrierte Desktop-IDE für RISC-V mit Bearbeitung, Build und Debugging aus einer Hand.',
      },
      extraLinks: [
        { label: 'GitHub Releases', href: 'https://github.com/ruyisdk/ruyisdk-ide/releases' },
        { labelId: 'downloads.viewDocs', labelMessage: '安装文档', href: '/docs/IDE/' },
      ],
    },
    // 已发布 v2.0.0-rc.1 发布候选版：提供下载，欢迎测试反馈。
    {
      name: 'ruyi-imager',
      kind: 'tool',
      version: '2.0.0-rc.1',
      source: 'https://github.com/ruyisdk/ruyi-imager',
      tag: 'v2.0.0-rc.1',
      download: 'https://github.com/ruyisdk/ruyi-imager/releases/tag/v2.0.0-rc.1',
      tier: 'core',
      prerelease: true,
      description: {
        'zh-Hans': '跨平台 RISC-V 图形化镜像刷写工具，支持将系统镜像写入开发板存储介质。',
        en: 'Cross-platform graphical image writer for flashing RISC-V board images.',
        de: 'Plattformübergreifendes grafisches Werkzeug zum Schreiben von RISC-V-Board-Images.',
      },
      extraLinks: [
        { labelId: 'downloads.suite.link.feedback', labelMessage: '问题反馈', href: 'https://github.com/ruyisdk/ruyi-imager/issues' },
      ],
    },
  ],
};

// 基础软件作为内容通过 packages-index 滚动更新，沿用上游原生版本号，不写入产品清单 TOML。
// binaries 中的架构二进制链接可按需手动调整。
export const CONTENT_SOFTWARE = [
  {
    name: 'toolchain/gnu-upstream',
    kind: 'toolchain',
    install_command: 'ruyi install toolchain/gnu-upstream',
    binaries: [
      { label: 'aarch64', url: DIST_MIRROR_URL + 'RuyiSDK-20260201-Upstream-Sources-HOST-aarch64-linux-gnu-riscv64-unknown-linux-gnu.tar.xz' },
      { label: 'riscv64', url: DIST_MIRROR_URL + 'RuyiSDK-20260201-Upstream-Sources-HOST-riscv64-linux-gnu-riscv64-unknown-linux-gnu.tar.xz' },
    ],
    description: {
      'zh-Hans': '上游 GNU 工具链，通过 ruyi 包管理器安装。',
      en: 'Upstream GNU toolchain, installed via the ruyi package manager.',
      de: 'Upstream-GNU-Toolchain, installiert über den ruyi-Paketmanager.',
    },
  },
  {
    name: 'toolchain/llvm-upstream',
    kind: 'toolchain',
    install_command: 'ruyi install toolchain/llvm-upstream',
    binaries: [
      { label: 'x86_64', url: DIST_MIRROR_URL + 'llvm-21.1.1.ruyi-20250915.amd64.tar.zst' },
      { label: 'aarch64', url: DIST_MIRROR_URL + 'llvm-21.1.1.ruyi-20250915.arm64.tar.zst' },
      { label: 'riscv64', url: DIST_MIRROR_URL + 'llvm-21.1.1.ruyi-20250915.riscv64.tar.zst' },
    ],
    description: {
      'zh-Hans': '上游 LLVM/Clang 工具链，通过 ruyi 包管理器安装。',
      en: 'Upstream LLVM/Clang toolchain, installed via the ruyi package manager.',
      de: 'Upstream-LLVM/Clang-Toolchain, installiert über den ruyi-Paketmanager.',
    },
  },
  {
    name: 'emulator/qemu-system-riscv-upstream',
    kind: 'emulator',
    install_command: 'ruyi install emulator/qemu-system-riscv-upstream',
    binaries: [
      { label: 'x86_64', url: DIST_MIRROR_URL + 'qemu-system-riscv-upstream-11.0.0.ruyi-20260421.amd64.tar.zst' },
      { label: 'aarch64', url: DIST_MIRROR_URL + 'qemu-system-riscv-upstream-11.0.0.ruyi-20260421.linux-aarch64.tar.zst' },
      { label: 'riscv64', url: DIST_MIRROR_URL + 'qemu-system-riscv-upstream-11.0.0.ruyi-20260421.linux-riscv64.tar.zst' },
    ],
    description: {
      'zh-Hans': '上游 QEMU 系统模拟器，用于 RISC-V 系统级仿真，通过 ruyi 包管理器安装。',
      en: 'Upstream QEMU system emulator for RISC-V system simulation, installed via ruyi.',
      de: 'Upstream-QEMU-Systememulator für RISC-V, installiert über ruyi.',
    },
  },
  {
    name: 'emulator/qemu-user-riscv-upstream',
    kind: 'emulator',
    install_command: 'ruyi install emulator/qemu-user-riscv-upstream',
    binaries: [
      { label: 'x86_64', url: DIST_MIRROR_URL + 'qemu-user-riscv-upstream-11.0.0.ruyi-20260421.amd64.tar.zst' },
      { label: 'aarch64', url: DIST_MIRROR_URL + 'qemu-user-riscv-upstream-11.0.0.ruyi-20260421.linux-aarch64.tar.zst' },
      { label: 'riscv64', url: DIST_MIRROR_URL + 'qemu-user-riscv-upstream-11.0.0.ruyi-20260421.linux-riscv64.tar.zst' },
    ],
    description: {
      'zh-Hans': '上游 QEMU 用户态模拟器，通过 ruyi 包管理器安装。',
      en: 'Upstream QEMU user-mode emulator, installed via the ruyi package manager.',
      de: 'Upstream-QEMU-Benutzermodus-Emulator, installiert über den ruyi-Paketmanager.',
    },
  },
  {
    name: 'toolchain/gnu-ruyisdk',
    kind: 'toolchain',
    install_command: 'ruyi install toolchain/gnu-ruyisdk',
    binaries: [
      { label: 'x86_64', url: DIST_MIRROR_URL + 'gnu-ruyisdk-20260921.linux-x86_64.tar.xz' },
      { label: 'aarch64', url: DIST_MIRROR_URL + 'gnu-ruyisdk-20260921.linux-aarch64.tar.xz' },
      { label: 'riscv64', url: DIST_MIRROR_URL + 'gnu-ruyisdk-20260921.linux-riscv64.tar.xz' },
      { label: 'macOS arm64', url: DIST_MIRROR_URL + 'gnu-ruyisdk-20260921.darwin-aarch64.tar.xz' },
    ],
    description: {
      'zh-Hans': 'RuyiSDK 维护的 RISC-V GNU 工具链，通过 ruyi 包管理器安装。',
      en: 'RuyiSDK RISC-V GNU toolchain, installed via the ruyi package manager.',
      de: 'RuyiSDK RISC-V GNU-Toolchain, installiert über den ruyi-Paketmanager.',
    },
  },
  {
    name: 'toolchain/llvm-ruyisdk',
    kind: 'toolchain',
    install_command: 'ruyi install toolchain/llvm-ruyisdk',
    binaries: [
      { label: 'x86_64', url: DIST_MIRROR_URL + 'llvm-ruyisdk-22.1.8.ruyi-20260625.amd64.tar.zst' },
      { label: 'aarch64', url: DIST_MIRROR_URL + 'llvm-ruyisdk-22.1.8.ruyi-20260625.arm64.tar.zst' },
      { label: 'riscv64', url: DIST_MIRROR_URL + 'llvm-ruyisdk-22.1.8.ruyi-20260625.riscv64.tar.zst' },
    ],
    description: {
      'zh-Hans': 'RuyiSDK 维护的 LLVM/Clang 工具链，通过 ruyi 包管理器安装。',
      en: 'RuyiSDK LLVM/Clang toolchain, installed via the ruyi package manager.',
      de: 'RuyiSDK LLVM/Clang-Toolchain, installiert über den ruyi-Paketmanager.',
    },
  },
  {
    name: 'emulator/qemu-system-riscv-ame',
    kind: 'emulator',
    install_command: 'ruyi install emulator/qemu-system-riscv-ame',
    binaries: [
      { label: 'x86_64', url: DIST_MIRROR_URL + 'qemu-system-riscv-ame-11.1.0.ruyi-20261016.linux-x86_64.tar.zst' },
      { label: 'aarch64', url: DIST_MIRROR_URL + 'qemu-system-riscv-ame-11.1.0.ruyi-20261016.linux-aarch64.tar.zst' },
      { label: 'riscv64', url: DIST_MIRROR_URL + 'qemu-system-riscv-ame-11.1.0.ruyi-20261016.linux-riscv64.tar.zst' },
    ],
    description: {
      'zh-Hans': 'RuyiSDK 维护的 QEMU 系统模拟器（AME v0.6 草案扩展），通过 ruyi 包管理器安装。',
      en: 'RuyiSDK QEMU system emulator with draft AME v0.6 support, installed via ruyi.',
      de: 'RuyiSDK QEMU-Systememulator mit AME v0.6 (Entwurf), installiert über ruyi.',
    },
  },
  {
    name: 'emulator/qemu-user-riscv-ame',
    kind: 'emulator',
    install_command: 'ruyi install emulator/qemu-user-riscv-ame',
    binaries: [
      { label: 'x86_64', url: DIST_MIRROR_URL + 'qemu-user-riscv-ame-11.1.0.ruyi-20261016.linux-x86_64.tar.zst' },
      { label: 'aarch64', url: DIST_MIRROR_URL + 'qemu-user-riscv-ame-11.1.0.ruyi-20261016.linux-aarch64.tar.zst' },
      { label: 'riscv64', url: DIST_MIRROR_URL + 'qemu-user-riscv-ame-11.1.0.ruyi-20261016.linux-riscv64.tar.zst' },
    ],
    description: {
      'zh-Hans': 'RuyiSDK 维护的 QEMU 用户态模拟器（AME v0.6 草案扩展），通过 ruyi 包管理器安装。',
      en: 'RuyiSDK QEMU user-mode emulator with draft AME v0.6 support, installed via ruyi.',
      de: 'RuyiSDK QEMU-Benutzermodus-Emulator mit AME v0.6 (Entwurf), installiert über ruyi.',
    },
  },
  {
    name: 'emulator/qemu-system-riscv-rvp',
    kind: 'emulator',
    install_command: 'ruyi install emulator/qemu-system-riscv-rvp',
    binaries: [
      { label: 'x86_64', url: DIST_MIRROR_URL + 'qemu-system-riscv-rvp-11.1.0.ruyi-20261027.linux-x86_64.tar.zst' },
      { label: 'aarch64', url: DIST_MIRROR_URL + 'qemu-system-riscv-rvp-11.1.0.ruyi-20261027.linux-aarch64.tar.zst' },
      { label: 'riscv64', url: DIST_MIRROR_URL + 'qemu-system-riscv-rvp-11.1.0.ruyi-20261027.linux-riscv64.tar.zst' },
    ],
    description: {
      'zh-Hans': 'RuyiSDK 维护的 QEMU 系统模拟器（RVP v0.6 草案扩展），通过 ruyi 包管理器安装。',
      en: 'RuyiSDK QEMU system emulator with draft RVP v0.6 support, installed via ruyi.',
      de: 'RuyiSDK QEMU-Systememulator mit RVP v0.6 (Entwurf), installiert über ruyi.',
    },
  },
  {
    name: 'emulator/qemu-user-riscv-rvp',
    kind: 'emulator',
    install_command: 'ruyi install emulator/qemu-user-riscv-rvp',
    binaries: [
      { label: 'x86_64', url: DIST_MIRROR_URL + 'qemu-user-riscv-rvp-11.1.0.ruyi-20261027.linux-x86_64.tar.zst' },
      { label: 'aarch64', url: DIST_MIRROR_URL + 'qemu-user-riscv-rvp-11.1.0.ruyi-20261027.linux-aarch64.tar.zst' },
      { label: 'riscv64', url: DIST_MIRROR_URL + 'qemu-user-riscv-rvp-11.1.0.ruyi-20261027.linux-riscv64.tar.zst' },
    ],
    description: {
      'zh-Hans': 'RuyiSDK 维护的 QEMU 用户态模拟器（RVP v0.6 草案扩展），通过 ruyi 包管理器安装。',
      en: 'RuyiSDK QEMU user-mode emulator with draft RVP v0.6 support, installed via ruyi.',
      de: 'RuyiSDK QEMU-Benutzermodus-Emulator mit RVP v0.6 (Entwurf), installiert über ruyi.',
    },
  },
];

function tomlString(value) {
  return JSON.stringify(String(value));
}

/** Serialize the product manifest (tool components only) to TOML text. */
export function serializeBomToToml(bom) {
  const lines = [
    `# ${bom.release.product} ${bom.release.version} 产品清单`,
    '# 仅列工具组件；基础软件作为内容通过 packages-index 滚动更新',
    `schema = ${tomlString(bom.schema)}`,
    '',
    '[release]',
    ...Object.entries(bom.release).map(([key, value]) => `${key} = ${tomlString(value)}`),
    '',
    '# 参考快照：当日 packages-index 的提交，仅供追溯，不表示锁定',
    '[index]',
    ...Object.entries(bom.index).map(([key, value]) => `${key} = ${tomlString(value)}`),
    '',
  ];

  for (const component of bom.components.filter((c) => !c.upcoming)) {
    lines.push('[[components]]');
    for (const key of ['name', 'kind', 'version', 'source', 'tag', 'download']) {
      if (component[key] !== undefined) {
        lines.push(`${key} = ${tomlString(component[key])}`);
      }
    }
    if (component.prerelease) {
      lines.push('prerelease = true');
    }
    lines.push('');
  }

  return lines.join('\n').trimEnd() + '\n';
}

export const BOM_2026_12_TOML = serializeBomToToml(BOM_2026_12);
