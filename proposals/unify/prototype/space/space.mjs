/** **A space from a list**: reads `mnd.yaml`, builds each project's site under one address and theme,
 *  finds how they link to each other, and writes a hub over them.
 *
 *    node space.mjs add <folder or address>   put a project in the list
 *    node space.mjs build [name ...]          build all, or only the projects named, then the hub
 *    node space.mjs serve [port]              the space at one address, with one search over all of it
 *
 *  A project's own folder is only read. Everything written goes in `.space/`, ignored by Git. mndsite
 *  is the checkout MNDSITE names, else the one beside mndspace. */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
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
  const folder = resolve(HERE, entry);
  if (!existsSync(folder)) throw new Error(`${entry}: no such folder`);
  const own = join(folder, "mndsite.yaml");
  const name = slug(basename(folder));
  const config = existsSync(own) ? yaml.load(readFileSync(own, "utf8"))
    : { title: name, content: existsSync(join(folder, "docs")) ? "./docs" : "." };
  return { name, folder, config, at: `${HOME}/${name}/`, live: config.rss?.site_url ? slashed(config.rss.site_url) : pages_of(config.repo_url),
           title: config.title, description: config.description, ...said };
}

const space = () => { const map = yaml.load(readFileSync(LIST, "utf8")); return { ...map, projects: map.projects.map(project) }; };


// ── Building ──

const run = (args, env) => new Promise((done, fail) => {
  const child = spawn(process.execPath, args, { env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
  let said = "";
  for (const s of [child.stdout, child.stderr]) s.on("data", (d) => { said += d; });
  child.on("close", (code) => code ? fail(new Error(said.slice(-1500))) : done(said));
});

/** What every site in the space shares: its look, its way home, its search. */
const banner = (s) => ({ theme: s.theme, search: { global: `${HOME}/api/mndsearch`, ping: "none" } });

/** The row under every site's navbar: the hub, then each project. */
const ribbon = (s, here) => [{ title: s.title, url: here ? `${HOME}/` : "/" }, ...s.projects.map((p) => ({ title: p.title ?? p.name, url: p === here ? "/" : p.at }))];

/** A project's site, from its own config with the space's banner over it. */
async function site(s, p) {
  const paths = Object.fromEntries(["content", "components", "assets"].filter((k) => p.config[k] && p.config[k] !== "none")
    .map((k) => [k, resolve(p.folder, p.config[k])]));
  const navbar = (p.config.display?.navbar ?? ["browse", "theme"]).filter((x) => x?.title !== "mndspace");
  const config = { ...p.config, ...paths, output: join(OUT, p.name), ...banner(s), rss: undefined,
                   display: { ...p.config.display, navbar, ribbon: ribbon(s, p) } };
  const file = join(WORK, "sites", p.name, "mndsite.yaml");
  write(file, yaml.dump(JSON.parse(JSON.stringify(config))));
  await run([join(MNDSITE, "scripts/cli.js"), "build", "--config", file], { BASE_PATH: `/${p.name}` });
}

/** What a site says of itself: the files every mndsite site publishes. */
async function known(p) {
  const get = async (name) => {
    if (p.folder) return read(join(OUT, p.name, name));
    const r = await fetch(p.live + name);
    if (!r.ok) throw new Error(`${p.live}${name}: ${r.status}`);
    return r.json();
  };
  const [meta, search, cards] = await Promise.all(["site-meta.json", "search-index.json", "cards.json"].map(get));
  return { ...p, title: p.title ?? cards.title, pages: meta.pages, search,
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


// ── The hub ──

/** Links from a story to each part it draws, in the app of the project it is from (`mndflow-open.patch`). */
const explore = ({ of, parts }) => of?.pages.some((x) => x.url === "/app") && parts.length
  ? `\n## Explore the parts in ${of.title}\n\n${parts.map((n) => `- [${n.label}](${of.at}app/?open=${encodeURIComponent(n.id)})`).join("\n")}\n` : "";

/** A story's title, and the parts it draws: each can be opened where its project has an app that opens parts. */
const told_of = (deck) => ({ title: deck.title, parts: (deck.nodes ?? []).filter((n) => !deck.nodes.some((o) => o.parent === n.id)) });

const row = (cells) => `| ${cells.join(" | ")} |`;
const table = (head, rows) => [row(head), row(head.map(() => "---")), ...rows.map(row)].join("\n");
const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ");
const front = (o) => `---\n${yaml.dump(o)}---\n\n`;

async function hub(s, all, found) {
  const dir = join(WORK, "hub");
  rmSync(join(dir, "docs"), { recursive: true, force: true });
  const page = (name, text) => write(join(dir, "docs", name), text);
  const by = (name) => all.find((p) => p.name === name);
  const pairs = [...new Set(found.map((l) => `${l.from} ${l.to}`))].map((k) => k.split(" "))
    .map(([from, to]) => ({ from, to, n: found.filter((l) => l.from === from && l.to === to).length }));

  // Stories: the decks in `stories/`; each is about the projects its name starts with
  const stories = existsSync(join(HERE, "stories")) ? readdirSync(join(HERE, "stories")).filter((f) => f.endsWith(".deck.json"))
    .map((file) => ({ file, name: file.replace(".deck.json", ""), ...told_of(read(join(HERE, "stories", file))), of: all.find((p) => file.startsWith(`${p.name}.`)) })) : [];
  for (const t of stories) cpSync(join(HERE, "stories", t.file), join(dir, "assets/stories", t.file));

  // The map of the space: what links to what, drawn from the links themselves
  write(join(dir, "assets/stories/space.deck.json"), JSON.stringify({ title: s.title, slides: [{ title: "What links to what",
    text: "Drawn from the links in the pages.", nodes: all.map((p) => ({ id: p.name, label: p.title })),
    edges: pairs.map((x) => ({ from: x.from, to: x.to, label: `${x.n} link${x.n > 1 ? "s" : ""}` })) }] }));

  page("index.mdx", `${front({ title: "Overview", description: s.description })}# ${s.title}\n\n${s.description}.\n\nimport Deck from '@site/Deck'\n\n`
    + table(["Project", "What it is", "Pages", "Where"], all.map((p) => [`[${cell(p.title)}](/projects/${p.name})`, cell(p.description), p.pages.length, p.folder ? "this machine" : "live site"]))
    + (pairs.length ? `\n\n## How they connect\n\n<Deck src="/assets/stories/space.deck.json" />\n` : "\n"));
  for (const p of all) {
    const said = found.filter((l) => l.to === p.name);
    const says = [...new Set(found.filter((l) => l.from === p.name).map((l) => l.to))];
    const told = stories.filter((t) => t.of === p);
    page(`projects/${p.name}.md`, `${front({ title: p.title, description: p.description })}# ${p.title}\n\n${p.description}\n\n[Open ${p.title}](${p.at})\n`
      + (told.length ? `\n## Stories\n\n${told.map((t) => `- [${t.title}](/stories/${slug(t.name)})`).join("\n")}\n` : "")
      + (says.length ? `\n## Links to\n\n${says.map((n) => `- [${by(n).title}](/projects/${n})`).join("\n")}\n` : "")
      + (said.length ? `\n## Mentioned by\n\n${[...new Set(said.map((l) => `- [${by(l.from).title}: ${l.page}](${l.url})`))].join("\n")}\n` : ""));
  }
  for (const t of stories) page(`stories/${slug(t.name)}.mdx`, `${front({ title: t.title, ...(t.of ? { description: `A story from ${t.of.title}` } : {}) })}# ${t.title}\n\nimport Deck from '@site/Deck'\n\n`
    + `<Deck src="/assets/stories/${t.file}" />\n` + explore(t) + (t.of ? `\nFrom [${t.of.title}](/projects/${t.of.name}).\n` : ""));

  cpSync(join(HERE, "../../../../site/components/Deck.jsx"), join(dir, "components/Deck.jsx"));
  write(join(dir, "mndsite.yaml"), yaml.dump({ title: s.title, description: s.description, content: "./docs", output: OUT + "/hub", components: "./components",
    assets: "./assets", ...banner(s), nav_order: { "": ["projects", "stories"], projects: all.map((p) => p.name) },
    display: { crumbs: false, navbar: ["browse", "theme"], ribbon: ribbon(s) }, footer: s.title }));
  await run([join(MNDSITE, "scripts/cli.js"), "build", "--config", join(dir, "mndsite.yaml")], { BASE_PATH: "" });
}

async function build(only) {
  const s = space();
  write(join(WORK, ".gitignore"), "*\n");
  for (const p of s.projects.filter((x) => x.folder && (!only.length || only.includes(x.name) || !existsSync(join(OUT, x.name))))) {
    const from = Date.now();
    await site(s, p);
    console.log(`  built    ${p.name}  ${Math.round((Date.now() - from) / 1000)}s`);
  }
  const all = await Promise.all(s.projects.map(known));
  const found = links(all);
  await hub(s, all, found);
  write(join(OUT, "space.json"), JSON.stringify({ version: 1, title: s.title, description: s.description,
    projects: all.map(({ name, title, description, live, at, pages }) => ({ name, title, description, live, at, pages: pages.length })), links: found }, null, 1));
  write(join(WORK, "known.json"), JSON.stringify(all.map(({ name, title, at, live, folder, pages, search }) => ({ name, title, at, live, local: !!folder, pages: pages.map(({ name, url, desc }) => ({ name, url, desc })), search }))));
  console.log(`  hub      ${all.length} projects, ${all.reduce((n, p) => n + p.pages.length, 0)} pages, ${found.length} links between them`);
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
  /** Here, a link to a project's live site opens the copy on this machine. */
  const here = all.filter((p) => p.local && p.live).map((p) => [p.live, p.at]);
  const homing = `<script>addEventListener("click",(e)=>{const a=e.target.closest?.("a[href]");if(!a)return;for(const [l,h] of ${JSON.stringify(here)})if(a.href.startsWith(l))a.href=h+a.href.slice(l.length)},true)</script>`;
  createServer((request, reply) => {
    const url = new URL(request.url, HOME);
    const send = (code, type, body) => { reply.writeHead(code, { "content-type": type, "access-control-allow-origin": "*" }); reply.end(body); };
    if (url.pathname === "/api/mndsearch") return send(200, "application/json", JSON.stringify({ version: 1,
      results: search(all, url.searchParams.get("q") ?? "", Math.min(50, Number(url.searchParams.get("limit")) || 20)) }));
    const path = decodeURIComponent(url.pathname);
    const mine = all.some((p) => p.local && (path === `/${p.name}` || path.startsWith(`/${p.name}/`))) || path === "/space.json";
    const root = mine ? OUT : join(OUT, "hub");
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
  if (space().projects.some((x) => x.name === p.name)) throw new Error(`${p.name} is in the list already`);
  appendFileSync(LIST, `  - ${entry}\n`);
  console.log(`added ${p.name}`);
} else if (command === "build") await build(args);
else if (command === "serve") serve(Number(args[0] ?? PORT));
else { console.error("space.mjs add <folder or address> | build [name ...] | serve"); process.exit(1); }
