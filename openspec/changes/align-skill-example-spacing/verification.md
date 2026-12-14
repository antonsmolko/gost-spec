# Воспроизведение spacing audit

Это snapshot одноразового evaluation glue, не formatter, plugin или новый root gate.
Правку выполняет только опубликованное правило, options не копируются. Root
dependencies, fixture manifests/locks и runtime baseline остаются прежними.

## Подготовка

Использовать отдельную копию gost-spec с Git history, Node 26.11.1 и npm 11.20.0.
После root npm ci установить locked инструменты fixture store-boundaries:

```sh
npm ci --ignore-scripts
npm --prefix fixtures/store-boundaries ci --ignore-scripts --workspaces=false
```

FC consumer обязательно копировать отдельно за пределы checkout без node_modules.
У него нет lockfile и зависимости common. В копии установить
`npm install --ignore-scripts --save-exact @gost-kit/common@0.8.0`, проверить
`npm ls @gost-kit/common`, затем запустить `npm run check`, `npm run probe:api`,
`npm run probe:effects`. Запуск из дерева репозитория может подхватить чужой
node_modules и вызвать TS7006/TS2578 из-за другой версии типов.

Скопировать единственный JavaScript block ниже в /tmp/gost-spec-133-audit.mjs.
Команды из корня disposable checkout:

```sh
GOST_SPACING_BASE=38736e89474e4835b80a4e0902dc7d7adf9786c9 node /tmp/gost-spec-133-audit.mjs "$PWD" --allow-known-crlf
```

Ожидается 103 linted / 0 unparsed / 0 diagnostics / 0 changedBlocks,
76 fixtureTargets / 0 changedFixtures. Скрипт сохраняет JSON report в напечатанный
уникальный temporary path; GOST_SPACING_REPORT позволяет выбрать путь явно.
Сравнение с base проверяет все blocks и mapped fixtures, включая AST shape/tokens,
literals, comments/directives и неизменный markup, а не просто удаляет whitespace.

Флаг --allow-known-crlf явно признаёт три synthetic TS/JS CRLF отказы
[gost-kit #93](https://github.com/antonsmolko/gost-kit/issues/93), согласованные
владельцем вне scope LF inputs #133. Без флага audit возвращает failure; они
остаются lineEndingsPreserved:false в report. Corpus preservation этим флагом
не отключается. Svelte CRLF проходит. Для воспроизведения RED без изменения checkout выполнить:

```sh
GOST_SPACING_INPUT_BASE=38736e89474e4835b80a4e0902dc7d7adf9786c9 node /tmp/gost-spec-133-audit.mjs "$PWD" --allow-known-crlf
```

Ожидается exit 1: 545 диагностик / 62 blocks / 47 fixture files.
Исторический input read-only; --apply с ним запрещён. --apply без INPUT_BASE применяет
только library fixes к явно выбранному checkout. Повторный запуск должен дать
0 новых изменений. Никогда не применять --apply к занятому чужой работой checkout.

Ни один consumer проект не обязан устанавливать этот harness или ESLint из-за
обновления skill. Исторический missing-feature probe FC остаётся RED. Existing
fixture suites запускаются отдельно по их README, они не заменяются этим audit.

## Disposable JavaScript

```js
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import {
  readFile,
  writeFile,
  readdir,
  mkdir,
  mkdtemp,
  realpath,
} from "node:fs/promises";
import { join, dirname, relative } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
const repo = process.argv[2];
const apply = process.argv.includes("--apply");
const allowKnownCRLF = process.argv.includes("--allow-known-crlf");
const inputBase = process.env.GOST_SPACING_INPUT_BASE;
assert.ok(!(inputBase && apply), "Historical source is read-only");
const readSource = (file) =>
  inputBase
    ? Promise.resolve(
        execFileSync(
          "git",
          ["-C", repo, "show", inputBase + ":" + relative(repo, file)],
          { encoding: "utf8" },
        ),
      )
    : readFile(file, "utf8");
const req = createRequire(join(repo, "fixtures/store-boundaries/package.json"));
const rootReq = createRequire(join(repo, "package.json"));
const { ESLint } = req("eslint");
const { createSvelteConfig } = await import(
  req.resolve("@gost-kit/eslint-config-svelte")
);
const { createConfig } = await import(req.resolve("@gost-kit/eslint-config"));
const { marked } = await import(rootReq.resolve("marked"));
const ts = rootReq("typescript");
const root = await realpath(await mkdtemp(join(tmpdir(), "gost-spacing-")));
await mkdir(join(root, "src"));
await writeFile(
  join(root, "tsconfig.json"),
  JSON.stringify({
    compilerOptions: {
      target: "ESNext",
      module: "ESNext",
      moduleResolution: "Bundler",
      allowJs: true,
      skipLibCheck: true,
    },
    include: ["src/**/*"],
  }),
);
const rule = "@stylistic/padding-line-between-statements";
const shared = createConfig({ tsconfigRootDir: root });
const framework = await createSvelteConfig({ tsconfigRootDir: root });
const runner = (svelte, fix) =>
  new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: svelte ? framework : shared,
    ruleFilter: ({ ruleId }) => ruleId === rule,
    fix: fix ? (m) => m.ruleId === rule : false,
  });
const lint = async (name, code, fix = false) => {
  const file = join(root, "src", name);
  await writeFile(file, code);
  return (await runner(name.endsWith(".svelte"), fix).lintFiles([file]))[0];
};
const scripts = (code, svelte) =>
  svelte
    ? [...code.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(
        (m) => m[1],
      )
    : [code];
const literals = (code, svelte) =>
  scripts(code, svelte).flatMap((text) => {
    const ast = ts.createSourceFile(
      "input.ts",
      text,
      ts.ScriptTarget.Latest,
      true,
    );
    const result = [];
    const visit = (n) => {
      if (
        [
          ts.SyntaxKind.StringLiteral,
          ts.SyntaxKind.RegularExpressionLiteral,
          ts.SyntaxKind.NoSubstitutionTemplateLiteral,
          ts.SyntaxKind.TemplateHead,
          ts.SyntaxKind.TemplateMiddle,
          ts.SyntaxKind.TemplateTail,
        ].includes(n.kind)
      )
        result.push([n.kind, n.getText(ast)]);
      ts.forEachChild(n, visit);
    };
    visit(ast);
    return result;
  });
const stable = (before, after, svelte, checkLineEndings = true) => {
  const tree = (text) => {
    const sf = ts.createSourceFile(
      "input.ts",
      text,
      ts.ScriptTarget.Latest,
      true,
    );
    const node = (n) => {
      const children = n.getChildren(sf);
      return children.length
        ? [n.kind, children.map(node)]
        : [n.kind, n.getText(sf)];
    };
    return node(sf);
  };
  assert.deepEqual(
    scripts(after, svelte).map(tree),
    scripts(before, svelte).map(tree),
    "changed AST/tokens",
  );
  assert.deepEqual(
    literals(after, svelte),
    literals(before, svelte),
    "changed literal",
  );
  const comments = (text) =>
    scripts(text, svelte).flatMap((code) => {
      const sf = ts.createSourceFile(
        "input.ts",
        code,
        ts.ScriptTarget.Latest,
        true,
      );
      const ranges = new Map();
      const walk = (n) => {
        for (const r of [
          ...(ts.getLeadingCommentRanges(code, n.pos) || []),
          ...(ts.getTrailingCommentRanges(code, n.end) || []),
        ])
          ranges.set(r.pos, code.slice(r.pos, r.end));
        ts.forEachChild(n, walk);
      };
      walk(sf);
      return [...ranges].sort((a, b) => a[0] - b[0]).map((r) => r[1]);
    });
  assert.deepEqual(comments(after), comments(before), "changed comments");
  const directives = (text) =>
    text
      .split(/\r?\n/)
      .flatMap((l, i, all) =>
        /eslint-(?:disable|enable)/.test(l) ? [[l, all[i + 1]]] : [],
      );
  assert.deepEqual(
    directives(after),
    directives(before),
    "changed directive association",
  );
  if (svelte) {
    const mask = (text) =>
      text.replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/g, "$1__SCRIPT__$2");
    assert.equal(mask(after), mask(before), "changed markup");
  }
  if (checkLineEndings && !before.includes("\r")) {
    assert.equal(after.includes("\r"), false, "introduced CR");
    assert.equal(after.replaceAll("\n", ""), before.replaceAll("\n", ""), "changed non-LF bytes");
  }
  if (checkLineEndings && before.includes("\r\n"))
    assert.equal(
      after.replaceAll("\r\n", "").includes("\n"),
      false,
      "lost CRLF",
    );
};
const synthetic = [];
for (const crlf of [false, true])
  for (const [suffix, source] of [
    ["ts", "const a = 1;\nconst b = 2;\nconsume(a);\nconsume(b);\n"],
    ["mjs", "function one() {}\nfunction two() {}\none();\ntwo();\n"],
    [
      "svelte",
      '<script module lang="ts">\nconst a = 1;\nvoid a;\nvoid a;\n</script>\n<script lang="ts">\nconst b = 2;\nconst c = 3;\nfunction call() { void b; void c; }\ncall();\ncall();\n</script>\n<p>preserve  this text</p>\n',
    ],
    [
      "ts",
      "/* preserve\n\ncomment */\nconst literal = `first\n\nsecond`;\n// eslint-disable-next-line no-console\nconsole.log(literal);\nconsole.log(literal);\n",
    ],
  ]) {
    const name = `synthetic-${synthetic.length}.${suffix}`,
      code = crlf ? source.replaceAll("\n", "\r\n") : source;
    const red = await lint(name, code),
      green = await lint(name, code, true);
    assert.equal(red.fatalErrorCount, 0);
    assert.ok(red.messages.some((m) => m.ruleId === rule));
    assert.equal(green.fatalErrorCount, 0);
    assert.equal(green.messages.filter((m) => m.ruleId === rule).length, 0);
    stable(code, green.output, suffix === "svelte", !crlf || suffix === "svelte");
    const second = await lint(name, green.output, true);
    assert.equal(second.output ?? green.output, green.output);
    if (source.includes("const a = 1;\nconst b"))
      assert.ok(
        green.output.includes(
          crlf ? "const a = 1;\r\nconst b" : "const a = 1;\nconst b",
        ),
      );
    synthetic.push({
      suffix,
      crlf,
      lineEndingsPreserved:
        crlf ? !green.output.replaceAll("\r\n", "").includes("\n") : !green.output.includes("\r"),
      red: red.messages.filter((m) => m.ruleId === rule).length,
      remainingSpacingDiagnostics: 0,
      idempotent: true,
    });
  }
assert.throws(() =>
  stable("const x = `first\n\nsecond`;", "const x = `first\nsecond`;", false),
);
assert.throws(() =>
  stable("function x() { return 1; }", "function x() { return\n1; }", false),
);
assert.throws(() => stable("let x;\nx++;", "let x;\r\nx++;", false));
assert.throws(() => stable("let x;\nx++;", "let x;\n x++;", false));
const blocks = [];
const documents = [];
for (const name of [
  "gost-functional-core",
  "gost-svelte-shell",
  "gost-feature",
  "gost-view-presenter",
]) {
  const dir = join(repo, "plugins", name, "skills", name);
  for (const path of (await readdir(dir, { recursive: true }))
    .filter((p) => p.endsWith(".md"))
    .sort()) {
    const file = join(dir, path),
      source = await readSource(file);
    let offset = 0,
      heading = "";
    const edits = [];
    for (const token of marked.lexer(source)) {
      if (token.type === "heading") heading = token.text.replaceAll("`", "");
      if (token.type === "code" && /^(ts|js|svelte)$/.test(token.lang || "")) {
        const raw = token.raw;
        const open = raw.match(/^\s*(`{3,}|~{3,})[^\n]*\n/);
        assert.ok(open);
        const close = raw.lastIndexOf("\n" + open[1]);
        assert.ok(close >= 0);
        const start = offset + open[0].length,
          end = offset + close + 1,
          code = source.slice(start, end);
        const pathComment = code.match(
          /^\/\/ ((?:src|checks)\/[^\n]+|eslint\.config\.mjs)\r?\n/,
        );
        const htmlPath = code.match(/^<!-- ((?:src|checks)\/[^>\n]+) -->\r?\n/);
        const hint =
          pathComment?.[1] ??
          htmlPath?.[1] ??
          (/\.(?:ts|mjs|js|svelte)$/.test(heading) ? heading : null);
        blocks.push({
          id: blocks.length + 1,
          file: relative(repo, file),
          line: source.slice(0, start).split("\n").length,
          language: token.lang,
          hint,
          code,
          start,
          end,
          edits,
        });
      }
      offset += token.raw.length;
    }
    assert.equal(offset, source.length, "marked offsets do not cover source");
    documents.push({ file, source, edits });
  }
}
assert.equal(blocks.length, 103);
const fixtureNames = [
  "functional-core-feature-development",
  "modular-feature",
  "view-presenter",
  "store-boundaries",
];
const fixtureFiles = [];
for (const name of fixtureNames) {
  const dir = join(repo, "fixtures", name);
  for (const path of await readdir(dir, { recursive: true })) {
    if (
      path
        .split("/")
        .some((s) => ["node_modules", "dist", ".svelte-kit"].includes(s)) ||
      !/(?:\.ts|\.svelte|\.mjs|\.js)$/.test(path)
    )
      continue;
    fixtureFiles.push({
      file: join(dir, path),
      path: relative(repo, join(dir, path)),
      code: await readSource(join(dir, path)),
    });
  }
}
const compact = (text, svelte = false) => {
  const code = text
    .replace(/^\/\/ (?:src\/|checks\/|eslint\.config\.mjs)[^\n]*\n/, "")
    .replace(/^<!-- (?:src\/|checks\/)[^\n]*-->\r?\n/, "");
  const parts = scripts(code, svelte);
  const trees = parts.map((t) => {
    const sf = ts.createSourceFile("input.ts", t, ts.ScriptTarget.Latest, true);
    const visit = (n) => {
      const cs = n.getChildren(sf);
      return cs.length ? [n.kind, cs.map(visit)] : [n.kind, n.getText(sf)];
    };
    return visit(sf);
  });
  return JSON.stringify([
    trees,
    svelte
      ? code.replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/g, "$1__SCRIPT__$2")
      : null,
  ]);
};
for (const f of fixtureFiles)
  f.signature = compact(f.code, f.file.endsWith(".svelte"));
const report = [];
for (const b of blocks) {
  const extension =
    b.language === "svelte" ? "svelte" : b.language === "js" ? "mjs" : "ts";
  const name = `block-${String(b.id).padStart(3, "0")}.${extension}`;
  const before = await lint(name, b.code);
  const fixed = await lint(name, b.code, true);
  const matches = fixtureFiles.filter(
    (f) => f.signature === compact(b.code, b.language === "svelte"),
  );
  if (before.fatalErrorCount || fixed.fatalErrorCount) {
    report.push({
      ...b,
      edits: undefined,
      code: undefined,
      start: undefined,
      end: undefined,
      status: "unparsed",
      diagnostics: before.messages,
      fixtures: matches.map((f) => f.path),
    });
    continue;
  }
  const output = fixed.output ?? b.code;
  stable(b.code, output, b.language === "svelte");
  const repeat = await lint(name, output, true);
  assert.equal(repeat.output ?? output, output, "non-idempotent fix");
  assert.equal(
    fixed.messages.filter((m) => m.ruleId === rule).length,
    0,
    "remaining spacing diagnostic",
  );
  if (output !== b.code) b.edits.push({ start: b.start, end: b.end, output });
  report.push({
    id: b.id,
    file: b.file,
    line: b.line,
    language: b.language,
    hint: b.hint,
    status: "linted",
    before: before.messages.filter((m) => m.ruleId === rule).length,
    changed: output !== b.code,
    fixtures: matches.map((f) => f.path),
  });
}
const targets = new Set(report.flatMap((r) => r.fixtures));
const fixtureResults = [];
for (const path of targets) {
  const f = fixtureFiles.find((f) => f.path === path);
  const name = `fixture-${fixtureResults.length}.${path.endsWith(".svelte") ? "svelte" : path.endsWith(".mjs") ? "mjs" : "ts"}`;
  const before = await lint(name, f.code);
  const fixed = await lint(name, f.code, true);
  assert.equal(before.fatalErrorCount + fixed.fatalErrorCount, 0, path);
  const output = fixed.output ?? f.code;
  stable(f.code, output, path.endsWith(".svelte"));
  const repeat = await lint(name, output, true);
  assert.equal(repeat.output ?? output, output);
  fixtureResults.push({
    file: path,
    before: before.messages.filter((m) => m.ruleId === rule).length,
    changed: output !== f.code,
  });
  if (apply && output !== f.code) await writeFile(f.file, output);
}
assert.ok(
  !apply || report.every((r) => r.status === "linted"),
  "Cannot apply with unparsed blocks",
);
if (apply)
  for (const d of documents) {
    let text = d.source;
    for (const e of d.edits.sort((a, b) => b.start - a.start))
      text = text.slice(0, e.start) + e.output + text.slice(e.end);
    if (text !== d.source) await writeFile(d.file, text);
  }
let comparison = null;
if (process.env.GOST_SPACING_BASE) {
  const base = process.env.GOST_SPACING_BASE;
  let checked = 0;
  const oldFile = (path) =>
    execFileSync("git", ["-C", repo, "show", base + ":" + path], {
      encoding: "utf8",
    });
  for (const d of documents) {
    const previous = marked.lexer(oldFile(relative(repo, d.file))),
      current = marked.lexer(await readFile(d.file, "utf8"));
    assert.equal(previous.length, current.length, "Markdown structure changed");
    for (let i = 0; i < previous.length; i++) {
      const a = previous[i],
        b = current[i];
      assert.equal(a.type, b.type);
      if (a.type === "code" && /^(ts|js|svelte)$/.test(a.lang || "")) {
        assert.equal(a.lang, b.lang);
        stable(a.text, b.text, a.lang === "svelte");
        checked++;
      } else assert.equal(a.raw, b.raw, "non-script Markdown changed");
    }
  }
  for (const path of targets)
    stable(
      oldFile(path),
      await readFile(join(repo, path), "utf8"),
      path.endsWith(".svelte"),
    );
  comparison = {
    base,
    blocks: checked,
    fixtures: targets.size,
    astTokensLiteralsCommentsDirectivesMarkupPreserved: true,
  };
}
const result = {
  root,
  apply,
  rule,
  synthetic,
  comparison,
  blocks: report,
  fixtures: fixtureResults,
  summary: {
    knownCRLFFailures: synthetic.filter((s) => !s.lineEndingsPreserved).length,
    knownCRLFAcknowledged: allowKnownCRLF,
    blocks: blocks.length,
    linted: report.filter((r) => r.status === "linted").length,
    unparsed: report.filter((r) => r.status === "unparsed").length,
    diagnostics: report.reduce((s, r) => s + (r.before || 0), 0),
    changedBlocks: report.filter((r) => r.changed).length,
    fixtureTargets: targets.size,
    changedFixtures: fixtureResults.filter((f) => f.changed).length,
  },
};
const reportFile = process.env.GOST_SPACING_REPORT ?? join(root, "report.json");
await writeFile(reportFile, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result.summary));
console.log(reportFile);
for (const r of report.filter((r) => r.status === "unparsed"))
  console.log(JSON.stringify(r));

if (synthetic.some((s) => !s.lineEndingsPreserved) && !allowKnownCRLF) {
  console.error(
    "Known TS/JS CRLF failure: gost-kit#93. For the owner-approved LF-only audit explicitly pass --allow-known-crlf; this does not disable corpus preservation checks.",
  );
  process.exitCode = 1;
}

if (result.summary.unparsed || (!apply && result.summary.diagnostics))
  process.exitCode = 1;
```
