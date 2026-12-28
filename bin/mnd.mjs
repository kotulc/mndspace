#!/usr/bin/env node
/** **A space from a list**: builds every folder in `mnd.yaml` into one site each, with the home's look, and
 *  serves them with the index (mndfeed) at one address. A project's own files are only read; what is
 *  written goes in `.mnd/`, ignored by Git. */
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// Beside this repository while both are worked on, else as installed
const beside = join(REPO, "../mndfeed/src/index.mjs");
const { COMMANDS, load_config, read_yaml, run, start, WORK } = await import(existsSync(beside) && existsSync(join(REPO, "../mndfeed/node_modules")) ? beside : "mndfeed");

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

const PATHS = { content: "./docs", components: "none", assets: "none" };
const SKIP = new Set(["node_modules", ".git", ".next", ".mnd", ".mndsite", "dist"]);

/** A folder's config, or one made for a folder of Markdown; null for a site that is served as it stands. */
function settings({ folder, name }) {
  const file = join(folder, "mndsite.yaml");
  if (existsSync(file)) return read_yaml(readFileSync(file, "utf8")) ?? {};
  if (existsSync(join(folder, "index.html"))) return null;
  const content = existsSync(join(folder, "docs")) ? "./docs" : ".";
  if (!readdirSync(join(folder, content)).some((f) => /\.mdx?$/.test(f))) throw new Error(`${folder} has no mndsite.yaml, no index.html and no Markdown pages`);
  const title = name.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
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

/** What a site is made from: its own files, and mndsite's, so a new mndsite builds it again. */
function stamp(dir, folder, said, more) {
  const own = Object.entries(PATHS).filter(([key, usual]) => (said[key] ?? usual) !== "none").map(([key, usual]) => resolve(folder, said[key] ?? usual));
  const mndsite = engine_here(dir);
  const made_by = mndsite ? age(["scripts", "styles", "package.json", ...readdirSync(join(mndsite, "components")).filter((f) => f !== "custom").map((f) => `components/${f}`)].map((f) => join(mndsite, f))) : "";
  return [age([...own, join(folder, "mndsite.yaml")]), made_by, more].join(" ");
}

async function build_site(space, site, { fresh, look }) {
  const said = settings(site);
  if (!said) return false;
  const { folder, name, home } = site;
  const work = join(space.dir, WORK, "work", name);
  const out = join(space.dir, WORK, "sites", name);
  const mark = join(work, "stamp");
  const about = JSON.stringify([space.url, look, home]);
  if (!fresh && existsSync(join(out, "index.html")) && existsSync(mark) && readFileSync(mark, "utf8") === stamp(space.dir, folder, said, about)) return false;

  const mndsite = await space.engine();
  const from = Date.now();
  // An app the site holds is built into its assets by the project's own script
  const scripts = existsSync(join(folder, "package.json")) ? JSON.parse(readFileSync(join(folder, "package.json"), "utf8")).scripts ?? {} : {};
  if (scripts["build:site"]) {
    if (existsSync(join(folder, "node_modules"))) await command(NPM, ["run", "build:site"], { cwd: folder });
    else say(`${name}: its app is left as it was. To build it, run npm install in ${folder}`);
  }
  const made = stamp(space.dir, folder, said, about);
  const paths = Object.fromEntries(Object.entries(PATHS).map(([key, usual]) => [key, (said[key] ?? usual) === "none" ? "none" : resolve(folder, said[key] ?? usual)]));
  const map = said.theme?.colormap;
  const colormap = map && map !== "none" && (typeof map === "string" ? resolve(folder, map) : { ...map, file: resolve(folder, map.file) });
  const config = {
    ...said, ...paths, title: site.title ?? said.title, network: "/",
    ...(site.description && { description: site.description }),
    search: said.search === "none" || said.search === false ? "none" : undefined,
    rss: said.rss ? { site_url: site.address } : undefined,
    theme: { ...(look ?? said.theme), colormap: colormap || undefined },
  };
  const file = join(work, "mndsite.yaml");
  mkdirSync(work, { recursive: true });
  writeFileSync(file, JSON.stringify(config, null, 1));   // JSON is YAML
  const next = join(work, "out");
  rmSync(next, { recursive: true, force: true });
  await command(process.execPath, [join(mndsite, "scripts/cli.js"), "build", "--config", file, "--output", next], { env: { ...process.env, BASE_PATH: home ? "" : `/${name}`, NEXT_TELEMETRY_DISABLED: "1" } });
  // Swapped in whole, so a reader never meets half a site
  mkdirSync(dirname(out), { recursive: true });
  rmSync(out, { recursive: true, force: true });
  renameSync(next, out);
  writeFileSync(mark, made);
  say(`built ${name} in ${Math.round((Date.now() - from) / 1000)}s`);
  return true;
}

/** Every folder's site that changed; the names built. One that fails keeps its last build. */
async function build(dir, { fresh = false, port, strict = false } = {}) {
  const config = load_config(dir, { ...process.env, ...(port && { PORT: port }) });
  let found;
  const space = { ...config, engine: () => found ??= engine(config.dir) };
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
  console.log(`\n  Next:\n${to === "." ? "" : `    cd ${relative(process.cwd(), dir) || basename(dir)}\n`}    npm install\n    npm start\n`);
}

const MINE = {
  init: ["[folder]", "Start a space in a new folder"],
  start: ["[--fresh]", "Build what changed, then serve the whole space"],
  dev: ["", "The same, and build again whenever a file changes"],
  build: ["[--fresh]", "Build the sites without serving them"],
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
    dir: { type: "string", default: "." }, port: { type: "string" }, fresh: { type: "boolean" }, built: { type: "boolean" } } });
  if (name === "init") return init(positionals[0]);
  if (!existsSync(join(values.dir, "mnd.yaml"))) throw new Error("There is no mnd.yaml in this folder. Start a space with: mnd init");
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
