import { lstat, readFile, readdir, realpath } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { marked } from "marked";

const distributions = [
  { name: "gost-svelte-shell", references: ["foundation.md", "application-effects.md", "store-boundaries.md"] },
  { name: "gost-functional-core", references: ["functional-core.md", "application-effects.md"] },
  { name: "gost-view-presenter", references: ["view-presenter.md"] },
  { name: "gost-feature", references: ["modular-feature.md", "users-example.md", "store-boundaries.md"] },
  { name: "gost-logging", references: ["selection.md", "typescript.md"] },
] as const;
// SemVer 2.0.0: numeric prerelease identifiers may not have leading zeroes.
const number = "(?:0|[1-9]\\d*)";
const identifier = `(?:${number}|[\\da-zA-Z-]*[a-zA-Z-][\\da-zA-Z-]*)`;
const versionPattern = new RegExp(`^${number}\\.${number}\\.${number}(?:-${identifier}(?:\\.${identifier})*)?(?:\\+[\\da-zA-Z-]+(?:\\.[\\da-zA-Z-]+)*)?$`);

type Report = (path: string, message: string) => void;
type Inside = (target: string) => boolean;

async function readJsonObject(repository: string, path: string) {
  const value = JSON.parse(await readFile(join(repository, path), "utf8"));
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("metadata must be a JSON object");
  }
  return value;
}

function requiredPluginFiles(name: string, references: readonly string[]): string[] {
  return [
    ".codex-plugin/plugin.json", ".claude-plugin/plugin.json",
    "README.md", "LICENSE", "CHANGELOG.md", "assets/icon.png",
    `skills/${name}/SKILL.md`, ...references.map((reference) => `skills/${name}/references/${reference}`),
  ];
}

function checkManifests(codex: Record<string, unknown>, claude: Record<string, unknown>, name: string, report: Report): void {
  const directory = `plugins/${name}`;
  for (const [path, manifest] of [[".codex-plugin/plugin.json", codex], [".claude-plugin/plugin.json", claude]] as const) {
    if (manifest.name !== name) report(path, "plugin name differs from distribution identity");
    if (typeof manifest.version !== "string" || !versionPattern.test(manifest.version)) report(path, "invalid SemVer version");
  }
  if (codex.version !== claude.version) report(directory, "harness versions differ");
  if (codex.skills !== "./skills/") report(".codex-plugin/plugin.json", "skills source must select the shared skills directory");
  if (claude.icon !== "./assets/icon.png") report(".claude-plugin/plugin.json", "icon source must select the packaged icon");
}

async function checkRequiredFiles(plugin: string, files: string[], inside: Inside, report: Report): Promise<void> {
  for (const file of files) {
    try {
      const path = join(plugin, file);
      if (!inside(await realpath(path)) || !(await lstat(path)).isFile()) throw new Error("missing, symlinked or outside plugin root");
      if (!(await readFile(path)).length) throw new Error("empty file");
    } catch (error) { report(file, (error as Error).message); }
  }
}

async function checkUnexpectedFiles(plugin: string, files: string[], report: Report): Promise<void> {
  const entries = await readdir(plugin, { recursive: true, withFileTypes: true });
  for (const entry of entries) {
    const path = join(entry.parentPath, entry.name);
    const file = relative(plugin, path).split(sep).join("/");
    if (entry.isSymbolicLink()) report(file, "symlink is forbidden in plugin distribution");
    else if (entry.isFile() && !files.includes(file)) report(file, "unexpected file in plugin distribution");
  }
}

async function checkChangelog(plugin: string, version: unknown, report: Report): Promise<void> {
  const changelog = await readFile(join(plugin, "CHANGELOG.md"), "utf8");
  if (!changelog.split("\n").some((line) => line === `## ${version}` || line.startsWith(`## ${version} (`))) report("CHANGELOG.md", "current version entry missing");
}

async function checkPluginLinks(plugin: string, files: string[], inside: Inside, report: Report): Promise<void> {
  for (const file of files.filter((file) => file.endsWith(".md"))) {
    const path = join(plugin, file);
    try {
      const links: string[] = [];
      marked.walkTokens(marked.lexer(await readFile(path, "utf8")), (token) => {
        if (token.type === "link" || token.type === "image") links.push(token.href);
      });
      for (const href of links) {
        if ((/^[a-z][a-z0-9+.-]*:/i.test(href) && !/^file:/i.test(href)) || href.startsWith("//")) continue;
        try {
          const local = href.split(/[?#]/)[0];
          const target = /^file:/i.test(local) ? fileURLToPath(local) : local ? resolve(dirname(path), decodeURIComponent(local)) : path;
          if (!inside(target) || !inside(await realpath(target)) || !(await lstat(target)).isFile()) throw new Error("outside root or not a file");
        } catch { report(file, `invalid local link ${href}`); }
      }
    } catch (error) { report(file, (error as Error).message); }
  }
}

async function checkPlugin(root: string, name: string, references: readonly string[]): Promise<string[]> {
  const directory = `plugins/${name}`;
  const files = requiredPluginFiles(name, references);
  const diagnostics: string[] = [];
  const report: Report = (path, message) => diagnostics.push(`${path.startsWith(directory) ? path : `${directory}/${path}`}: ${message}`);
  try {
    const repository = await realpath(root);
    const plugin = join(repository, directory);
    const inside: Inside = (target) => {
      const path = relative(plugin, target);
      return !isAbsolute(path) && path !== ".." && !path.startsWith(`..${sep}`);
    };
    if ((await lstat(plugin)).isSymbolicLink()) throw new Error(`${directory}: symlink plugin root`);
    if (await realpath(plugin) !== plugin) throw new Error(`${directory}: symlink ancestor`);
    const manifest = async (path: string) => {
      try {
        return await readJsonObject(repository, path);
      } catch (error) {
        report(path, (error as Error).message);
        return {};
      }
    };
    const codex = await manifest(`${directory}/.codex-plugin/plugin.json`);
    const claude = await manifest(`${directory}/.claude-plugin/plugin.json`);
    checkManifests(codex, claude, name, report);
    await checkRequiredFiles(plugin, files, inside, report);
    await checkUnexpectedFiles(plugin, files, report);
    await checkChangelog(plugin, codex.version, report);
    await checkPluginLinks(plugin, files, inside, report);
  } catch (error) {
    diagnostics.push(`${directory}: Plugin distribution check failed: ${(error as Error).message}`);
  }
  return diagnostics;
}

async function checkCatalog(repository: string, path: string): Promise<string[]> {
  const diagnostics: string[] = [];
  try {
    const catalog = await readJsonObject(repository, path);
    const entries = Array.isArray(catalog.plugins) ? catalog.plugins : [];
    if (catalog.name !== "gost" || entries.length !== distributions.length ||
        entries.some((entry: { name?: unknown } | null) => !distributions.some(({ name }) => entry?.name === name))) {
      diagnostics.push(`${path}: catalog identity or plugin entries differ`);
    }
    for (const { name } of distributions) {
      const matches = entries.filter((entry: { name?: unknown } | null) => entry?.name === name);
      if (matches.length !== 1) {
        diagnostics.push(`${path}: plugin entries must contain exactly one ${name}`);
        continue;
      }
      const source = matches[0].source;
      const expected = `./plugins/${name}`;
      if (path.startsWith(".agents/")) {
        if (!source || typeof source !== "object" || Array.isArray(source) ||
            source.path !== expected || source.source !== "local" ||
            Object.keys(source).some((key) => !["source", "path"].includes(key))) {
          diagnostics.push(`${path}: ${name} catalog source must select only the shared local plugin directory`);
        }
      } else if (source !== expected) {
        const reason = source === undefined ? "source is missing"
          : source?.source === "git-subdir" ? "legacy git-subdir source is unsupported"
          : typeof source !== "string" ? "source must be a relative path string"
          : "source path differs";
        diagnostics.push(`${path}: ${name} ${reason}; expected "${expected}"`);
      }
    }
  } catch (error) { diagnostics.push(`${path}: ${(error as Error).message}`); }
  return diagnostics;
}

async function checkRootSkills(repository: string): Promise<string[]> {
  const diagnostics: string[] = [];
  const rootSkills = join(repository, "skills");
  try {
    const entry = await lstat(rootSkills);
    if (entry.isSymbolicLink() || !entry.isDirectory() || (await readdir(rootSkills)).length) {
      diagnostics.push("skills: root skills tree must be absent or empty; sources belong under plugins/");
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") diagnostics.push(`skills: ${(error as Error).message}`);
  }
  return diagnostics;
}

export async function checkPluginDistribution(root: string): Promise<string[]> {
  const diagnostics: string[] = [];
  try {
    const repository = await realpath(root);
    for (const path of [".agents/plugins/marketplace.json", ".claude-plugin/marketplace.json"]) {
      diagnostics.push(...await checkCatalog(repository, path));
    }
    diagnostics.push(...await checkRootSkills(repository));
    for (const { name, references } of distributions) diagnostics.push(...await checkPlugin(repository, name, references));
  } catch (error) { diagnostics.push(`Plugin distribution check failed: ${(error as Error).message}`); }
  return diagnostics;
}

if (import.meta.main) {
  if (process.argv.length > 3) {
    console.error("Usage: node scripts/check-plugin-distribution.ts [repository-root]");
    process.exit(2);
  }
  const diagnostics = await checkPluginDistribution(process.argv[2] ?? process.cwd());
  if (diagnostics.length) {
    console.error(diagnostics.join("\n"));
    process.exitCode = 1;
  }
}
