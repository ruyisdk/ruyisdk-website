import { readFileSync } from "node:fs";
import { join } from "node:path";

const BOM_FILENAME = "2026.12.toml";

function stripInlineComment(line) {
  let inDouble = false;
  let inSingle = false;
  let escaped = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inDouble && ch === "\\") {
      escaped = true;
      continue;
    }
    if (!inSingle && ch === '"') {
      inDouble = !inDouble;
    } else if (!inDouble && ch === "'") {
      inSingle = !inSingle;
    } else if (!inDouble && !inSingle && ch === "#") {
      return line.slice(0, i);
    }
  }
  return line;
}

function parseTomlValue(rawValue, lineNumber) {
  const value = rawValue.trim();
  if (value.startsWith('"') && value.endsWith('"')) {
    return JSON.parse(value);
  }
  if (value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1);
  }
  if (value === "true") return true;
  if (value === "false") return false;
  if (/^-?\d+(?:\.\d+)?$/.test(value)) {
    return Number(value);
  }
  throw new Error(`Unsupported TOML value at line ${lineNumber}: ${value}`);
}

export function parseBomToml(rawToml) {
  const root = { components: [] };
  let target = root;

  const lines = rawToml.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const lineNumber = i + 1;
    const cleaned = stripInlineComment(lines[i]).trim();
    if (!cleaned) continue;

    if (cleaned.startsWith("[[") && cleaned.endsWith("]]")) {
      const arrayKey = cleaned.slice(2, -2).trim();
      if (!Array.isArray(root[arrayKey])) {
        root[arrayKey] = [];
      }
      const entry = {};
      root[arrayKey].push(entry);
      target = entry;
      continue;
    }

    if (cleaned.startsWith("[") && cleaned.endsWith("]")) {
      const sectionKey = cleaned.slice(1, -1).trim();
      if (!root[sectionKey] || typeof root[sectionKey] !== "object") {
        root[sectionKey] = {};
      }
      target = root[sectionKey];
      continue;
    }

    const eqIdx = cleaned.indexOf("=");
    if (eqIdx === -1) {
      throw new Error(`Invalid TOML syntax at line ${lineNumber}: ${cleaned}`);
    }
    const key = cleaned.slice(0, eqIdx).trim();
    const rawVal = cleaned.slice(eqIdx + 1);
    target[key] = parseTomlValue(rawVal, lineNumber);
  }

  if (!root.release?.version || !root.index?.ref || !Array.isArray(root.components)) {
    throw new Error("Invalid BOM TOML: missing required release, index, or components fields");
  }

  return root;
}

export default function bomManifestPlugin(context) {
  const tomlFilePath = join(context.siteDir, "static", "data", "ruyisdk-bom", BOM_FILENAME);

  return {
    name: "docusaurus-bom-manifest",
    getPathsToWatch() {
      return [tomlFilePath];
    },
    async loadContent() {
      const rawToml = readFileSync(tomlFilePath, "utf-8");
      const parsed = parseBomToml(rawToml);
      return {
        ...parsed,
        rawToml,
        tomlFilename: BOM_FILENAME,
        tomlPath: `/data/ruyisdk-bom/${BOM_FILENAME}`,
      };
    },
    async contentLoaded({ content, actions }) {
      actions.setGlobalData(content);
    },
  };
}
