import { builtinModules } from "module";
import path from "path";

/**
 * The harness's "test" step: static checks on a model response before it runs.
 * Catches the failures that most often break the live preview: missing files,
 * imports of packages that aren't installed, lucide icons that don't exist in
 * the template's lucide-react version, invalid package.json, a missing default
 * export, and output cut off mid-artifact.
 */

let lucideNames: Set<string> | null = null;
function lucideIcons(): Set<string> {
  if (!lucideNames) {
    try {
      // Pinned to the version the React template installs (^0.344.0).
      lucideNames = new Set(Object.keys(require("lucide-react")));
    } catch {
      lucideNames = new Set();
    }
  }
  return lucideNames;
}

const BUILTINS = new Set([...builtinModules, ...builtinModules.map((m) => `node:${m}`)]);
const CODE_EXT = /\.(m?[jt]sx?)$/;
const RESOLVE_EXT = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".json", ".css", "/index.ts", "/index.tsx", "/index.js", "/index.jsx"];

export function fileActions(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  const re = /<boltAction\s+([^>]*)>([\s\S]*?)<\/boltAction>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    const type = m[1].match(/type="([^"]*)"/)?.[1] ?? "file";
    const p = m[1].match(/filePath="([^"]*)"/)?.[1];
    if (type === "file" && p) out[p.replace(/^\/+/, "").replace(/^home\/project\//, "")] = m[2].trim();
  }
  return out;
}

function packageName(spec: string) {
  const parts = spec.split("/");
  return spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

function importsOf(code: string) {
  const specs: { spec: string; names: string[] }[] = [];
  const re =
    /(?:^|[\n;])\s*(?:import|export)\s+(?:type\s+)?([\s\S]*?)\s+from\s+['"]([^'"]+)['"]|(?:^|[\n;])\s*import\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    const spec = m[2] ?? m[3] ?? m[4];
    const clause = m[1] ?? "";
    const named = clause.match(/\{([\s\S]*?)\}/)?.[1] ?? "";
    const names = named
      .split(",")
      .map((n) => n.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim())
      .filter(Boolean);
    specs.push({ spec, names });
  }
  return specs;
}

export function verifyOutput(raw: string, existing: string[], existingPackageJson?: string): string[] {
  const issues: string[] = [];
  const opens = (raw.match(/<boltArtifact/g) || []).length;
  const closes = (raw.match(/<\/boltArtifact>/g) || []).length;
  if (opens > closes) issues.push("The response was cut off before </boltArtifact>. Re-send the files that were incomplete.");

  const written = fileActions(raw);
  const all = new Set([...existing.map((p) => p.replace(/^\/+/, "")), ...Object.keys(written)]);
  if (!Object.keys(written).length) return issues;

  let deps: Set<string> | null = null;
  const pkgSource = written["package.json"] ?? existingPackageJson;
  if (pkgSource) {
    try {
      const pkg = JSON.parse(pkgSource);
      deps = new Set([...Object.keys(pkg.dependencies || {}), ...Object.keys(pkg.devDependencies || {})]);
    } catch {
      issues.push("package.json is not valid JSON.");
    }
  }
  // Packages added by a shell action ("npm install zustand") count as installed.
  for (const m of raw.matchAll(/<boltAction\s+type="shell"\s*>([\s\S]*?)<\/boltAction>/g)) {
    for (const cmd of m[1].split(/&&|\n/)) {
      const parts = cmd.trim().split(/\s+/);
      if (parts[0] === "npm" && ["install", "i", "add"].includes(parts[1])) {
        parts.slice(2).filter((p) => !p.startsWith("-")).forEach((p) => deps?.add(p.replace(/(.)@[^/]*$/, "$1")));
      }
    }
  }

  const icons = lucideIcons();
  for (const [file, code] of Object.entries(written)) {
    if (!code.trim() && CODE_EXT.test(file)) issues.push(`${file} is empty.`);
    if (!CODE_EXT.test(file)) continue;

    for (const { spec, names } of importsOf(code)) {
      const bare = spec.split("?")[0];
      if (bare.startsWith(".") || bare.startsWith("/")) {
        const base = bare.startsWith("/") ? bare.slice(1) : path.posix.join(path.posix.dirname(file), bare);
        const found = RESOLVE_EXT.some((ext) => all.has(path.posix.normalize(base + ext)));
        if (!found) issues.push(`${file} imports "${spec}", but no such file exists in the project.`);
        continue;
      }
      if (BUILTINS.has(bare) || bare.startsWith("virtual:") || bare.startsWith("@/") || bare.startsWith("~")) continue;
      const pkg = packageName(bare);
      if (deps && !deps.has(pkg)) {
        issues.push(`${file} imports "${pkg}", which is not in package.json dependencies. Add it to package.json (or drop the import).`);
      }
      if (pkg === "lucide-react" && icons.size) {
        const missing = names.filter((n) => n !== "default" && !icons.has(n));
        if (missing.length) {
          issues.push(
            `${file} imports ${missing.map((n) => `"${n}"`).join(", ")} from lucide-react, which ${missing.length > 1 ? "do" : "does"} not exist in lucide-react 0.344. Use existing icons instead.`,
          );
        }
      }
    }
  }

  for (const app of ["src/App.tsx", "src/App.jsx"]) {
    if (written[app] && !/export\s+default\b/.test(written[app])) issues.push(`${app} has no default export (main.tsx imports App as default).`);
  }

  return [...new Set(issues)].slice(0, 15);
}
