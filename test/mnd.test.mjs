import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const MND = fileURLToPath(new URL("../bin/mnd.mjs", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "mnd-"));
after(() => rmSync(dir, { recursive: true, force: true }));
const mnd = (cwd, ...args) => execFileSync(process.execPath, [MND, ...args], { cwd, encoding: "utf8" });


test("a space starts from the template, and keeps what is there", () => {
  mkdirSync(join(dir, "space"));
  writeFileSync(join(dir, "space/mndsite.yaml"), "title: Mine\n");
  const said = mnd(dir, "init", "space");
  assert.match(said, /kept +mndsite\.yaml/);
  for (const f of [".gitignore", ".dockerignore", "mnd.yaml", "docs/index.md", "docs/updates/hello.md", "Dockerfile", "package.json"]) assert.ok(existsSync(join(dir, "space", f)), f);
  assert.equal(readFileSync(join(dir, "space/mndsite.yaml"), "utf8"), "title: Mine\n");
});

test("sites are added by folder or address, one a line", () => {
  mkdirSync(join(dir, "built"));
  writeFileSync(join(dir, "built/index.html"), "<title>Built</title>");
  const at = join(dir, "space");
  mnd(at, "add", "../built");
  mnd(at, "add", "https://example.org/other/");
  assert.match(readFileSync(join(at, "mnd.yaml"), "utf8"), /projects:\n {2}- \.\.\/built\n {2}- https:\/\/example\.org\/other\/\n/);
  mnd(at, "remove", "other");
  assert.doesNotMatch(readFileSync(join(at, "mnd.yaml"), "utf8"), /example\.org\/other/);
});

test("a folder that is a site already needs no building, and one with nothing in it says so", () => {
  const at = join(dir, "plain");
  mkdirSync(at);
  mkdirSync(join(dir, "empty"));
  writeFileSync(join(at, "mnd.yaml"), "projects: [../built]\n");
  assert.equal(spawnSync(process.execPath, [MND, "build"], { cwd: at }).status, 0);
  writeFileSync(join(at, "mnd.yaml"), "projects: [../built, ../empty]\n");
  const failed = spawnSync(process.execPath, [MND, "build"], { cwd: at, encoding: "utf8" });
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /empty has no mndsite\.yaml, no index\.html and no Markdown pages/);
});

test("a mistake is told in words", () => {
  const failed = spawnSync(process.execPath, [MND, "start"], { cwd: dir, encoding: "utf8" });
  assert.equal(failed.status, 1);
  assert.equal(failed.stderr.trim(), "There is no mnd.yaml in this folder. Start a space with: mnd init");
  assert.equal(spawnSync(process.execPath, [MND, "nonsense"], { cwd: dir }).status, 1);
});
