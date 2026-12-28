/** **A space from a list**: reads `mnd.yaml`, builds each project's site under one address and theme,
 *  finds how they link to each other, with the home site at the root.
 *
 *    node space.mjs add <folder or address>   put a project in the list
 *    node space.mjs build [name ...]          build all, or only the projects named, with the home
 *    node space.mjs serve [port]              the space at one address, with one search over all of it
 *
 *  A project's own folder is only read. Everything written goes in `.space/`, ignored by Git. mndsite
 *  is the checkout MNDSITE names, else the one beside mndspace. */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const MNDSITE = resolve(process.env.MNDSITE ?? join(HERE, "../../../../../mndsite"));
if (!existsSync(join(MNDSITE, "node_modules/js-yaml"))) throw new Error(`${MNDSITE} has no packages: run npm ci there, or name another checkout with MNDSITE`);
const yaml = createRequire(join(MNDSITE, "package.json"))("js-yaml");
const LIST = join(HERE, "mnd.yaml");
const WORK = join(HERE, ".space");
const OUT = join(WORK, "out");
const PORT = Number(process.env.PORT ?? 4200);
const HOME = `http://localhost:${PORT}`;

const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const write = (file, text) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text); };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const remote = (entry) => /^https?:\/\//.test(entry);
const slashed = (url) => url.replace(/\/*$/, "/");


// ── The projects ──

/** Where a GitHub repository's Pages site is, unless its config says. */
const pages_of = (repo) => { const m = /github\.com\/([^/]+)\/([^/]+?)\/?$/.exec(repo ?? ""); return m ? `https://${m[1]}.github.io/${m[2]}/` : undefined; };

/** One entry of the list as a project: a folder or address, or a mapping whose `at` is one and whose
 *  other keys (`title`, `description`) win. A folder without an `mndsite.yaml` is a site of its Markdown. */
function project(item) {
  const { at: entry, ...said } = typeof item === "string" ? { at: item } : item;
  if (remote(entry)) {
    const live = slashed(entry);
    return { name: slug(live.split("/").at(-2).replace(/\.\w+$/, "")), live, at: live, ...said };
  }
  const folder = entry === "mndsite" ? MNDSITE : resolve(HERE, entry);
  if (!existsSync(folder)) throw new Error(`${entry}: no such folder`);
  const own = join(folder, "mndsite.yaml");
  const name = said.name ?? slug(basename(folder));
  const config = existsSync(own) ? yaml.load(readFileSync(own, "utf8"))
    : { title: name, content: existsSync(join(folder, "docs")) ? "./docs" : "." };
  return { name, folder, config, at: `${HOME}/${name}/`, live: config.rss?.site_url ? slashed(config.rss.site_url) : pages_of(config.repo_url),
           title: config.title, description: config.description, ...said };
}

/** The list read: the home, served at the root, and every site in the space, it first. */
const space = () => {
  const map = yaml.load(readFileSync(LIST, "utf8"));
  const home = { ...project(map.home), at: `${HOME}/` };
  return { home, all: [home, ...[...(map.projects ?? []), ...(map.studies ?? [])].map(project)] };
};


// ── Building ──

const run = (args, env) => new Promise((done, fail) => {
  const child = spawn(process.execPath, args, { env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  let said = "";
  for (const s of [child.stdout, child.stderr]) s.on("data", (d) => { said += d; });
  child.on("close", (code) => code ? fail(new Error(said.slice(-1500))) : done(said));
});

/** A folder's site, from its own config with the home's theme and the space's search over it. */
async function site(s, p) {
  const paths = Object.fromEntries(["content", "components", "assets"].filter((k) => p.config[k] && p.config[k] !== "none")
    .map((k) => [k, resolve(p.folder, p.config[k])]));
  const config = { ...p.config, title: p.title, ...paths, output: join(OUT, p.name), theme: s.home.config.theme,
                   search: { global: `${HOME}/api/mndsearch`, ping: "none" }, rss: undefined };
  const file = join(WORK, "sites", p.name, "mndsite.yaml");
  write(file, yaml.dump(JSON.parse(JSON.stringify(config))));
  await run([join(MNDSITE, "scripts/cli.js"), "build", "--config", file], { BASE_PATH: p === s.home ? "" : `/${p.name}` });
}

/** What a site says of itself: the files every mndsite site publishes. */
async function known(p) {
  const get = async (name) => {
    if (p.folder) return read(join(OUT, p.name, name));
    const r = await fetch(p.live + name);
    if (!r.ok) throw new Error(`${p.live}${name}: ${r.status}`);
    return r.json();
  };
  const [meta, search, cards] = await Promise.all([get("site-meta.json"), get("search-index.json"), get("cards.json").catch(() => ({}))]);
  return { ...p, title: p.title ?? cards.title ?? p.name, pages: meta.pages, search,
           description: p.description ?? meta.pages.find((x) => x.url === "/")?.desc ?? meta.pages.find((x) => x.desc)?.desc ?? "" };
}

/** Every link from a page of one project to another: by its live address, its address here, or its repository. */
function links(all) {
  const found = [];
  for (const from of all) for (const page of from.pages) for (const url of page.links ?? []) {
    const to = all.find((p) => p !== from && [p.live, p.at, p.config?.repo_url].some((a) => a && slashed(url).startsWith(slashed(a))));
    if (to) found.push({ from: from.name, page: page.name, url: from.at + page.url.slice(1), to: to.name });
  }
  return found;
}


async function build(only) {
  const s = space();
  write(join(WORK, ".gitignore"), "*\n");
  await Promise.all(s.all.filter((x) => x.folder && (!only.length || only.includes(x.name) || !existsSync(join(OUT, x.name)))).map(async (p) => {
    const from = Date.now();
    await site(s, p);
    console.log(`  built    ${p.name}  ${Math.round((Date.now() - from) / 1000)}s`);
  }));
  const all = await Promise.all(s.all.map(known));
  const found = links(all);
  write(join(OUT, "space.json"), JSON.stringify({ version: 1, title: s.home.title, description: s.home.description,
    projects: all.map(({ name, title, description, live, at, pages }) => ({ name, title, description, live, at, pages: pages.length })), links: found }, null, 1));
  write(join(WORK, "known.json"), JSON.stringify(all.map(({ name, title, at, live, folder, pages, search }) => ({ name, title, at, live, local: !!folder, pages: pages.map(({ name, url, desc }) => ({ name, url, desc })), search }))));
  console.log(`  space    ${all.length} sites, ${all.reduce((n, p) => n + p.pages.length, 0)} pages, ${found.length} links between them`);
}


// ── Serving ──

/** A page's words in a site's index: text, or text by section. */
const words_of = (x) => typeof x === "string" ? x : x && typeof x === "object" ? Object.values(x).map(words_of).join(" ") : "";

/** The answer mndsite's "search all sites" expects (its global search contract), from every project's own index. */
function search(all, q, limit) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hits = [];
  for (const p of all) for (const page of p.pages) {
    const text = words_of(p.search[page.url]);
    const [name, body] = [page.name.toLowerCase(), text.toLowerCase()];
    if (!words.every((w) => name.includes(w) || body.includes(w))) continue;
    const at = Math.max(0, body.indexOf(words[0]) - 60);
    hits.push({ score: words.filter((w) => name.includes(w)).length * 10 + Math.min(9, body.split(words[0]).length - 1),
                url: p.at + page.url.slice(1), title: page.name, site: { title: p.title, url: p.at }, summary: text.slice(at, at + 180).trim() });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit).map(({ score, ...hit }) => hit);
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
                ".jpg": "image/jpeg", ".md": "text/markdown", ".yaml": "text/yaml", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml" };

function serve(port) {
  const all = read(join(WORK, "known.json"));
  const home = space().home.name;
  /** Here, a link to a project's live site opens the copy on this machine. */
  const here = all.filter((p) => p.local && p.live).map((p) => [p.live, p.at]);
  const homing = `<script>addEventListener("click",(e)=>{const a=e.target.closest?.("a[href]");if(!a)return;for(const [l,h] of ${JSON.stringify(here)})if(a.href.startsWith(l))a.href=h+a.href.slice(l.length)},true)</script>`;
  createServer((request, reply) => {
    const url = new URL(request.url, HOME);
    const send = (code, type, body) => { reply.writeHead(code, { "content-type": type, "access-control-allow-origin": "*" }); reply.end(body); };
    if (url.pathname === "/api/mndsearch") return send(200, "application/json", JSON.stringify({ version: 1,
      results: search(all, url.searchParams.get("q") ?? "", Math.min(50, Number(url.searchParams.get("limit")) || 20)) }));
    const path = decodeURIComponent(url.pathname);
    const mine = all.some((p) => p.local && p.name !== home && (path === `/${p.name}` || path.startsWith(`/${p.name}/`))) || path === "/space.json";
    const root = mine ? OUT : join(OUT, home);
    let file = join(root, path);
    if (file !== root && !file.startsWith(root + sep)) return send(403, "text/plain", "no");
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!path.endsWith("/")) { reply.writeHead(302, { location: `${path}/${url.search}` }); return reply.end(); }
      file = join(file, "index.html");
    }
    if (!existsSync(file)) return send(404, "text/plain", `${path}: not here`);
    const type = TYPES[extname(file)] ?? "application/octet-stream";
    const body = readFileSync(file);
    send(200, type, extname(file) === ".html" ? body.toString().replace("</body>", `${homing}</body>`) : body);
  }).listen(port, "127.0.0.1", () => console.log(`${HOME}/`));
}

const [command, ...args] = process.argv.slice(2);
if (command === "add" && args[0]) {
  const entry = remote(args[0]) ? args[0] : relative(HERE, resolve(args[0])).replace(/^(?!\.)/, "./");
  const p = project(entry);
  if (space().all.some((x) => x.name === p.name)) throw new Error(`${p.name} is in the list already`);
  writeFileSync(LIST, readFileSync(LIST, "utf8").replace(/^projects:\n(?: .*\n)*/m, (held) => `${held}  - ${entry}\n`));
  console.log(`added ${p.name}`);
} else if (command === "build") await build(args);
else if (command === "serve") serve(Number(args[0] ?? PORT));
else { console.error("space.mjs add <folder or address> | build [name ...] | serve"); process.exit(1); }
