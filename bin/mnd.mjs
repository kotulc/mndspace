#!/usr/bin/env node
/** **A space from a list**: builds every folder in `mnd.yaml` into one site each, with the home's look, and
 *  serves them with the index (mndfeed) at one address. A project's own files are only read; what is
 *  written goes in `.mnd/`, ignored by Git. The commands for system cards are in `cards.mjs`. */
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import * as cards from "./cards.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// Beside this repository while both are worked on, else as installed
const beside = join(REPO, "../mndfeed/src/index.mjs");
const kit = await import(existsSync(beside) && existsSync(join(REPO, "../mndfeed/node_modules")) ? beside : "mndfeed");
const { COMMANDS, load_config, publish, read_yaml, run, start, WORK } = kit;

const NPM = process.platform === "win32" ? "npm.cmd" : "npm";
const AT_ONCE = 2;
const say = (text) => console.log(`  ${text}`);

/** What is running for us, stopped when we are. */
const running = new Set();
process.on("exit", () => { for (const child of running) child.kill(); });

function command(file, args, options = {}) {
  return new Promise((done, fail) => {
    const child = spawn(file, args, { stdio: ["ignore", "pipe", "pipe"], shell: file.endsWith(".cmd"), ...options });
    running.add(child);
    let said = "";
    for (const s of [child.stdout, child.stderr]) s.on("data", (d) => { said = (said + d).slice(-4000); });
    child.on("error", fail);
    child.on("close", (code) => running.delete(child) && code ? fail(new Error(said.trim().split("\n").slice(-15).join("\n"))) : done());
  });
}


// ── The engine: mndsite ──

const usable = (dir) => { try { createRequire(join(dir, "package.json")).resolve("next/package.json"); return existsSync(join(dir, "scripts/cli.js")); } catch { return false; } };

/** The mndsite already here: named by MNDSITE, beside this repository, or installed. */
function engine_here(dir) {
  if (process.env.MNDSITE) {
    const said = resolve(process.env.MNDSITE);
    if (!usable(said)) throw new Error(`MNDSITE is ${said}, which has no mndsite with its packages. Run npm install there`);
    return said;
  }
  return [join(REPO, "../mndsite"), join(dir, "node_modules/mndsite"), join(dir, WORK, "engine/node_modules/mndsite")].find(usable);
}

/** The same, or it fetched on first need. */
async function engine(dir) {
  const here = engine_here(dir);
  if (here) return here;
  const own = join(dir, WORK, "engine");
  say("Fetching MndSite, which builds the sites. This happens once and takes a few minutes");
  mkdirSync(own, { recursive: true });
  writeFileSync(join(own, "package.json"), '{ "private": true }\n');
  await command(NPM, ["install", "--no-audit", "--no-fund", "github:kotulc/mndsite"], { cwd: own });
  return join(own, "node_modules/mndsite");
}


// ── Building ──

const PATHS = { content: "./docs", components: "none", assets: "none", styles: "none" };
/** Pages about a folder, which are no site by themselves. */
const ABOUT = /^(readme|agents|claude|license|changelog)\.mdx?$/i;
const SKIP = new Set(["node_modules", ".git", ".next", ".mnd", ".mndsite", "dist"]);

/** A folder's config, or one made for a folder of Markdown; null for a site that is served as it stands. */
function settings({ folder, name }) {
  const file = join(folder, "mndsite.yaml");
  if (existsSync(file)) return read_yaml(readFileSync(file, "utf8")) ?? {};
  if (existsSync(join(folder, "index.html"))) return null;
  const title = name.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const content = existsSync(join(folder, "docs")) ? "./docs" : ".";
  // Cards alone are a site: it opens on them
  if (existsSync(join(folder, "cards")) && !readdirSync(join(folder, content)).some((f) => /\.mdx?$/.test(f) && !ABOUT.test(f))) return { title, content: null, landing_page: "/cards/" };
  if (!readdirSync(join(folder, content)).some((f) => /\.mdx?$/.test(f))) throw new Error(`${folder} has no mndsite.yaml, no index.html and no Markdown pages`);
  return { title, content };
}

/** Files and folders as one word that changes when any of them does. */
function age(places) {
  let [newest, files] = [0, 0];
  const see = (at) => {
    const s = statSync(at, { throwIfNoEntry: false });
    if (!s) return;
    if (s.isDirectory()) { for (const f of readdirSync(at)) if (!SKIP.has(f)) see(join(at, f)); return; }
    files++;
    newest = Math.max(newest, s.mtimeMs);
  };
  places.forEach(see);
  return `${files} ${newest}`;
}

/** Where a folder's cards are, whole; none when it has none. */
function cards_in(folder, said) {
  if (said.cards === undefined) return existsSync(join(folder, "cards")) ? join(folder, "cards") : "none";
  if (!said.cards || said.cards === "none") return "none";
  const whole = (from) => [from].flat().map((f) => resolve(folder, f));
  return typeof said.cards === "object" && !Array.isArray(said.cards) ? { ...said.cards, from: whole(said.cards.from ?? "./cards") } : whole(said.cards);
}
const files_of = (c) => c === "none" ? [] : [c.from ?? c].flat();

/** What a site is made from: its own files, and mndsite's, so a new mndsite builds it again. */
function stamp(dir, folder, said, more) {
  const own = Object.entries(PATHS).filter(([key, usual]) => said[key] !== null && (said[key] ?? usual) !== "none").map(([key, usual]) => resolve(folder, said[key] ?? usual));
  const mndsite = engine_here(dir);
  const made_by = mndsite ? age(["scripts", "styles", "vendor", "package.json", ...readdirSync(join(mndsite, "components")).filter((f) => f !== "custom").map((f) => `components/${f}`)].map((f) => join(mndsite, f))) : "";
  return [age([...own, ...files_of(cards_in(folder, said)), join(folder, "mndsite.yaml")]), made_by, more].join(" ");
}

/** What each site was made from when its build last failed: the same is not tried twice while we run. */
const failed_on = new Map();

/** Where each folder's site is published, and where it is here: a page's links to the one lead to the other, so that going
 *  from site to site stays in the space. */
function mirrors_of(sites) {
  const web = (at) => /^https?:\/\//.test(at ?? "") && at.replace(/\/*$/, "/");
  return Object.fromEntries(sites.filter((s) => s.folder).flatMap((s) => {
    const said = settings(s);
    const from = web(s.live) || web(said?.rss?.site_url);
    if (!from || from === s.address) return [];
    // A host's front page is no sign that the rest of the host is the site's: only its own pages are
    const inside = new URL(from).pathname === "/" && said ? top_of(resolve(s.folder, said.content ?? "./docs"), said) : [];
    return [[from, s.address], ...inside.map((name) => [`${from}${name}/`, `${s.address}${name}/`])];
  }));
}

/** The names at the top of a site: its pages and folders, and those mndsite makes. */
function top_of(content, said) {
  const own = existsSync(content) ? readdirSync(content).filter((f) => !/^[._]/.test(f)).map((f) => f.replace(/\.(mdx?|ipynb)$/i, "")) : [];
  return [...new Set([...own, "system", "components", "browse", "assets", "_assets", String(said.feed?.path ?? "").split("/")[1]])].filter((name) => name && !/^(index|home)$/.test(name));
}

async function build_site(space, site, { fresh, look: homes }) {
  const said = settings(site);
  if (!said) return false;
  const { folder, name, home } = site;
  const look = site.look === "own" ? undefined : homes;
  const work = join(space.dir, WORK, space.published ? "published" : "work", name);
  const out = space.published ? join(work, "site") : join(space.dir, WORK, "sites", name);
  const mark = join(work, "stamp");
  const about = JSON.stringify([space.url, space.title, look, home, space.mirrors]);
  if (!fresh && existsSync(join(out, "index.html")) && existsSync(mark) && readFileSync(mark, "utf8") === stamp(space.dir, folder, said, about)) return false;
  if (failed_on.get(name) === stamp(space.dir, folder, said, about)) return false;

  const mndsite = await space.engine();
  if (files_of(cards_in(folder, said)).length && !existsSync(join(mndsite, "scripts/system.js"))) throw new Error(`Its cards need a newer MndSite than the one in ${mndsite}. Update it, or name another with MNDSITE`);
  const from = Date.now();
  // An app the site holds is built into its assets by the project's own script
  const scripts = existsSync(join(folder, "package.json")) ? JSON.parse(readFileSync(join(folder, "package.json"), "utf8")).scripts ?? {} : {};
  if (scripts["build:site"]) {
    if (existsSync(join(folder, "node_modules"))) await command(NPM, ["run", "build:site"], { cwd: folder });
    else say(`${name}: its app is left as it was. To build it, run npm install in ${folder}`);
  }
  const made = stamp(space.dir, folder, said, about);
  failed_on.set(name, made);
  const paths = Object.fromEntries(Object.entries(PATHS).map(([key, usual]) => [key, (said[key] ?? usual) === "none" ? "none" : said[key] === null ? null : resolve(folder, said[key] ?? usual)]));
  if (said.content === null) mkdirSync(paths.content = join(work, "docs"), { recursive: true });
  const map = said.theme?.colormap;
  const colormap = map && map !== "none" && (typeof map === "string" ? resolve(folder, map) : { ...map, file: resolve(folder, map.file) });
  const config = {
    ...said, ...paths, cards: cards_in(folder, said), title: site.title ?? said.title, network: space.published ? space.url : "/",
    // Every other site leads back to the home
    ...(!home && { hub: { title: space.title, url: "/" } }),
    ...(site.description && { description: site.description }),
    mirrors: space.mirrors,
    search: said.search === "none" || said.search === false ? "none" : undefined,
    rss: said.rss ? { site_url: site.address } : undefined,
    theme: { ...(look ?? said.theme), colormap: colormap || undefined },
  };
  const file = join(work, "mndsite.yaml");
  mkdirSync(work, { recursive: true });
  writeFileSync(file, JSON.stringify(config, null, 1));   // JSON is YAML
  const next = join(work, "out");
  rmSync(next, { recursive: true, force: true });
  // What the cards need is said by itself, without the rest of the build's output
  const { system } = cards_in(folder, said) === join(folder, "cards") ? cards.system_in(folder, kit) : {};
  const wrong = system?.notes.filter((n) => n.level === "error") ?? [];
  if (system?.cards.length && wrong.length) throw new Error(`Its cards need a change first:\n${wrong.map((n) => `  ${kit.noted({ ...n, file: n.file && `cards/${n.file}` })}`).join("\n")}`);
  await command(process.execPath, [join(mndsite, "scripts/cli.js"), "build", "--config", file, "--output", next], { env: { ...process.env, BASE_PATH: space.published ? new URL(space.url).pathname.replace(/\/$/, "") : home ? "" : `/${name}`, NEXT_TELEMETRY_DISABLED: "1" } });
  // Swapped in whole, so a reader never meets half a site
  mkdirSync(dirname(out), { recursive: true });
  rmSync(out, { recursive: true, force: true });
  renameSync(next, out);
  writeFileSync(mark, made);
  failed_on.delete(name);
  say(`built ${name} in ${Math.round((Date.now() - from) / 1000)}s`);
  return true;
}

/** Every folder's site that changed; the names built. One that fails keeps its last build. */
async function build(dir, { fresh = false, port, strict = false } = {}) {
  const config = load_config(dir, { ...process.env, ...(port && { PORT: port }) });
  let found;
  const space = { ...config, mirrors: mirrors_of(config.sites), engine: () => found ??= engine(config.dir) };
  mkdirSync(join(config.dir, WORK), { recursive: true });
  writeFileSync(join(config.dir, WORK, ".gitignore"), "*\n");
  const home = config.sites.find((s) => s.home && s.folder);
  const look = home && settings(home)?.theme;
  const queue = config.sites.filter((s) => s.folder);
  const [built, failed] = [[], []];
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let site; (site = queue.shift());) {
      try { if (await build_site(space, site, { fresh, look: look && { ...look, colormap: undefined } })) built.push(site.name); }
      catch (error) { failed.push(site.name); console.error(`  ${site.name} could not be built:\n${error.message.replace(/^/gm, "    ")}`); }
    }
  }));
  if (strict && failed.length) throw new Error(`Not built: ${failed.join(", ")}`);
  return built;
}

/** The network as files, for a host that only serves those: the home site as it is on the web, and what the index answers
 *  beside it. The other sites are published by themselves, and read there. */
async function publish_files(dir, { out = "dist", fresh }) {
  const config = load_config(dir, process.env, { published: true });
  const home = config.sites.find((s) => s.home && s.folder);
  if (!home) throw new Error('mnd.yaml needs a "home": the site the network is published with');
  mkdirSync(join(config.dir, WORK), { recursive: true });
  writeFileSync(join(config.dir, WORK, ".gitignore"), "*\n");
  if (!/^https:/.test(config.url)) throw new Error(`mnd.yaml needs "url", the address the network is served at, such as https://example.github.io/`);
  let found;
  await build_site({ ...config, published: true, mirrors: {}, engine: () => found ??= engine(config.dir) }, home, { fresh });
  const to = resolve(dir, out);
  const made = join(config.dir, WORK, "published", home.name, "site");
  if (existsSync(to) && readdirSync(to).length && !existsSync(join(to, "mnd.json"))) throw new Error(`${to} holds something else. Name another folder with --out`);
  rmSync(to, { recursive: true, force: true });
  cpSync(made, to, { recursive: true });
  home.dir = to;
  const { sites, pages, failed } = await publish(config, to, { log: say });
  for (const { name, error, held } of failed) console.error(`  ${name} could not be read${held ? ", and is kept as it was" : ""}: ${error}`);
  say(`Wrote the home site and ${pages} pages of ${sites} sites to ${relative(process.cwd(), to) || to}`);
}


// ── Commands ──

function init(to = ".") {
  const dir = resolve(to);
  const from = join(REPO, "template");
  const copy = (at) => {
    for (const f of readdirSync(join(from, at), { withFileTypes: true })) {
      const place = join(at, f.name);
      if (f.isDirectory()) { copy(place); continue; }
      // npm keeps no .gitignore of a package's
      const dest = join(dir, place.replace(/(^|[\\/])_/, "$1."));
      if (existsSync(dest)) { say(`kept     ${relative(dir, dest)}`); continue; }
      mkdirSync(dirname(dest), { recursive: true });
      cpSync(join(from, place), dest);
      say(`created  ${relative(dir, dest)}`);
    }
  };
  copy("");
  console.log(`\n  Write your cards in cards/, one file each. An agent can do it: it reads AGENTS.md.\n\n  Next:\n${to === "." ? "" : `    cd ${relative(process.cwd(), dir) || basename(dir)}\n`}    npm install\n    npm start\n`);
}

const MINE = {
  init: ["[folder]", "Start a space in a new folder"],
  start: ["[--fresh]", "Build what changed, then serve the whole space"],
  dev: ["", "The same, and build again whenever a file changes"],
  build: ["[--fresh]", "Build the sites without serving them"],
  publish: ["[--out dist]", "Write the home site and its search as files, for GitHub Pages"],
  card: ['"<name>" [--description …]', "Make a system card"],
  check: ["[--json]", "Check the cards, and say what to fix"],
  read: ['["<card>"]', "Print the system as data, or one card and what is next to it"],
  draw: ['["<card>"] [--view …]', "Save a diagram as a picture"],
  deck: ["", "Draft a presentation of the cards, for a page to show"],
  looks: ["", "List the colors and icons a card can have"],
  relations: ["[names]", "List how cards can relate, or choose which are used"],
  guide: ["", "Show how to write cards, for a person or an agent"],
};

async function main([name, ...rest]) {
  if (!(name in MINE)) {
    if (name && await run("mnd", [name, ...rest])) return;
    const all = Object.entries({ ...MINE, ...Object.fromEntries(Object.entries(COMMANDS).filter(([c]) => !(c in MINE))) });
    const wide = Math.max(...all.map(([c, [args]]) => c.length + args.length));
    console.log("\n  mnd: one home and one search for all your projects\n");
    for (const [c, [args, does]] of all) say(`mnd ${`${c} ${args}`.padEnd(wide + 3)}${does}`);
    console.log();
    if (name && !/^(-h|--help|help)$/.test(name)) process.exitCode = 1;
    return;
  }
  const { values, positionals } = parseArgs({ args: rest, allowPositionals: true, options: {
    dir: { type: "string", default: "." }, port: { type: "string" }, fresh: { type: "boolean" }, built: { type: "boolean" },
    view: { type: "string" }, out: { type: "string" }, theme: { type: "string" }, ...cards.OPTIONS } });
  if (name === "init") return init(positionals[0]);
  if (name === "guide") return cards.guide();
  if (name === "relations") return cards.relations(positionals, values, values.dir, kit);
  if (name === "looks") return cards.looks(values, kit);
  if (name === "card") return cards.make(positionals.join(" "), values, values.dir, kit);
  if (name === "read") return cards.data(positionals.join(" "), values.dir, kit);
  if (name === "draw") return cards.picture(positionals.join(" "), values, values.dir, kit, await engine(resolve(values.dir)));
  if (name === "deck") return cards.draft(values, values.dir, kit);
  if (name === "check") {
    const listed = existsSync(join(values.dir, "mnd.yaml")) ? load_config(values.dir).sites.filter((s) => s.folder).map((s) => ({ name: s.name, dir: s.folder })) : [];
    const here = resolve(values.dir);
    if (!cards.check([...(listed.some((p) => p.dir === here) ? [] : [{ name: basename(here), dir: here }]), ...listed], values, kit, engine_here(here))) process.exitCode = 1;
    return;
  }
  if (!existsSync(join(values.dir, "mnd.yaml"))) throw new Error("There is no mnd.yaml in this folder. Start a space with: mnd init");
  // Worked on here, a space is at this address, whatever its public one is
  if (name === "dev") process.env.MND_URL ??= `http://localhost:${values.port ?? load_config(values.dir).port}`;
  if (name === "publish") return publish_files(values.dir, values);
  if (name === "build") return void await build(values.dir, { ...values, strict: true });
  let served;
  let watch;
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => { clearInterval(watch); served?.stop(); process.exit(0); });
  if (!values.built) { say("Building what changed. A first build takes about half a minute a site"); await build(values.dir, values); }
  served = await start(values.dir, { port: values.port });
  let busy = false;
  if (name === "dev") watch = setInterval(async () => {
    if (busy) return;
    busy = true;
    try { if ((await build(values.dir, { port: values.port })).length) await served.reload(); }
    catch (error) { console.error(`  ${error.message}`); }
    finally { busy = false; }
  }, 3000);
}

main(process.argv.slice(2)).catch((error) => { console.error(`  ${error.message}`); process.exitCode = 1; });
