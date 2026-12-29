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
const tried = (cwd, ...args) => spawnSync(process.execPath, [MND, ...args], { cwd, encoding: "utf8" });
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

test("the starter cards need nothing fixed", () => {
  mnd(dir, "init", "fresh");
  const got = JSON.parse(mnd(join(dir, "fresh"), "check", "--json"));
  assert.deepEqual([got.ok, got.errors, got.advice], [true, [], []]);
  assert.match(mnd(join(dir, "fresh"), "check"), /3 cards, 3 lines between them\. Ready to publish/);
  assert.match(mnd(dir, "guide"), /^# Writing system cards/);
});

test("relations are listed, picked from the common ones, and added to", () => {
  const at = join(dir, "related");
  mkdirSync(at);
  assert.match(mnd(at, "relations"), /no relations\.md here[\s\S]*depends on/);
  mnd(at, "relations", "embeds, watches over");
  const file = readFileSync(join(at, "cards/relations.md"), "utf8");
  assert.match(file, /## embeds\n\ndescription: Shows[^\n]*\ncolor: purple[\s\S]*## watches over/);
  // What its author wrote stays, and one already there is not added twice
  writeFileSync(join(at, "cards/relations.md"), file.replace("Say what it means, in one sentence", "Keeps an eye on it"));
  const got = JSON.parse(mnd(at, "relations", "embeds, builds", "--json"));
  assert.deepEqual(got.relations.map((r) => [r.name, r.text]), [["embeds", "Shows or holds the other inside itself"], ["watches over", "Keeps an eye on it"], ["builds", "Makes the other, or what it is made of"]]);
});

test("a card is made from the command line, checked at once, and a slip is caught", () => {
  const at = join(dir, "made");
  mkdirSync(at);
  assert.match(tried(at, "check").stderr, /There are no cards yet\. Make one with/);
  mnd(at, "card", "Order Desk", "--description", "Takes orders.", "--outputs", "orders", "--in", "Shop", "--uses", "Bank", "--uses", "Mail");
  assert.equal(readFileSync(join(at, "cards/order-desk.md"), "utf8"), "# Order Desk\n\ndescription: Takes orders.\noutputs: orders\nuses: Bank, Mail\npart of: Shop\n");
  assert.match(tried(at, "card", "Order Desk").stderr, /already\. Edit it/);
  const failed = tried(at, "check", "--json");
  assert.equal(failed.status, 1);
  assert.match(JSON.parse(failed.stdout).errors[0].text, /part of "Shop", and there is no such card/);
  mnd(at, "card", "Shop", "--description", "Sells.");
  const got = JSON.parse(mnd(at, "check", "--json"));
  assert.deepEqual(got.cards.map((c) => [c.id, c.in]), [["order-desk", "shop"], ["shop", undefined]]);
  assert.deepEqual(got.outside, ["Bank", "Mail"]);
});

test("a deck is drafted once, and kept", () => {
  const at = join(dir, "made");
  mnd(at, "deck");
  assert.match(readFileSync(join(at, "cards/deck.md"), "utf8"), /layout: links/);
  assert.match(tried(at, "deck").stderr, /already/);
  assert.equal(JSON.parse(mnd(at, "check", "--json")).cards.length, 2);
});
