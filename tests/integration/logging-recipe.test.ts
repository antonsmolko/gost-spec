import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("the logging example matches the tested module byte for byte", async () => {
  const root = new URL("../../", import.meta.url);
  const recipe = await readFile(new URL(
    "plugins/gost-logging/skills/gost-logging/references/typescript.md", root,
  ), "utf8");
  const source = await readFile(new URL("fixtures/logging-development/logging.ts", root), "utf8");
  const blocks = [...recipe.matchAll(/^## `src\/diagnostics\/logging\.ts`\n\n```ts\n([\s\S]*?)^```$/gm)];
  assert.equal(blocks.length, 1, "expected one complete src/diagnostics/logging.ts example");
  assert.equal(blocks[0][1], source);
});
