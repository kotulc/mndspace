/** **The card commands**: make a card, check them all, read them as data, draw them, draft a deck, and list the colors and icons. Each works
 *  in the nearest `cards` folder, says what to do next, and with `--json` answers as data, for an agent. */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const GUIDE = join(dirname(fileURLToPath(import.meta.url)), "../template/AGENTS.md");
const say = (text = "") => console.log(text ? `  ${text}` : "");
const read = (file) => readFileSync(file, "utf8").replace(/\r\n?/g, "\n");
const as_list = (all) => all.flatMap((v) => v.split(/\s*,\s*/)).filter(Boolean).join(", ");

/** What a new card may be given, each a line of it. */
export const LINES = { type: "a word for what kind of thing it is", description: "one sentence that says what it is", purpose: "why it exists",
  inputs: "what goes in", outputs: "what comes out", maintains: "what it keeps", uses: "the cards it uses", relations: "how it relates to others: \"embeds Search\"",
  status: "done, active, blocked or planned", tags: "words to group it by", icon: "", color: "", url: "its address", repo: "its source", presentation: "a page that plays a presentation of it", contains: "the cards inside it", in: "the card it is part of" };
const MANY = ["inputs", "outputs", "maintains", "uses", "relations", "tags", "contains"];
export const OPTIONS = { ...Object.fromEntries(Object.keys(LINES).map((k) => [k, { type: "string", multiple: true }])), json: { type: "boolean" }, force: { type: "boolean" } };

const folder = (dir) => join(resolve(dir), "cards");
/** Where a deck of the cards is drafted: beside the pages, one of which shows it. */
const DECK = "_assets/system.md";
function deck_at(dir, kit) {
  const file = join(resolve(dir), "mndsite.yaml");
  return join(resolve(dir), existsSync(file) && kit.read_yaml(read(file))?.content || "docs", DECK);
}

/** The files of a cards folder, as the reader takes them. */
function files_of(dir, kit) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true }).map((f) => f.replaceAll("\\", "/")).filter((f) => !/(^|\/)(node_modules|\.)/.test(f) && kit.is_card_file(f) && statSync(join(dir, f)).isFile())
    .map((name) => ({ name, text: read(join(dir, name)) }));
}

export function make(name, values, dir, kit) {
  if (!name) throw new Error('Say what to call it: mnd card "Checkout" --description "Takes the order and the payment."');
  const at = folder(dir);
  const file = join(at, `${kit.card_slug(name)}.md`);
  const here = relative(process.cwd(), file) || file;
  if (existsSync(file) && !values.force) throw new Error(`There is a card at ${here} already. Edit it, or write over it with --force`);
  const line = (k) => values[k] && `${k === "in" ? "part of" : k}: ${MANY.includes(k) ? as_list(values[k]) : values[k].at(-1).replace(/\s+/g, " ").trim()}`;
  // Without a description it is a form to fill in
  const usual = values.description ? [] : ["description: One sentence that says what it is.", "purpose: Why it exists.", "inputs: what goes in", "outputs: what comes out"];
  const lines = [...Object.keys(LINES).map(line).filter(Boolean)];
  mkdirSync(at, { recursive: true });
  writeFileSync(file, `# ${name.trim()}\n\n${[...lines, ...usual.filter((l) => !lines.some((x) => x.split(":")[0] === l.split(":")[0]))].join("\n")}\n`);
  if (values.json) return void console.log(JSON.stringify({ file: here, ...told(system_in(dir, kit)) }, null, 2));
  say(`Wrote ${here}`);
  if (!values.description) say("Fill it in, then run: mnd check");
  else report(system_in(dir, kit), here.replace(/[^/\\]+$/, ""), false);
}

/** A folder's cards as one system. */
export function system_in(dir, kit) {
  const file = join(resolve(dir), "mndsite.yaml");
  const said = existsSync(file) ? kit.read_yaml(read(file)) ?? {} : {};
  return { system: kit.read_system(files_of(folder(dir), kit), { title: said.title || basename(resolve(dir)), description: said.description }), noted: kit.noted };
}

const told = ({ system }) => ({ ok: !system.notes.some((n) => n.level === "error"),
  errors: system.notes.filter((n) => n.level === "error").map(({ level: _, ...n }) => n), advice: system.notes.filter((n) => n.level !== "error").map(({ level: _, ...n }) => n),
  cards: system.cards.filter((c) => !c.outside).map((c) => ({ id: c.id, name: c.name, file: c.file, ...(c.parent && { in: c.parent }) })),
  outside: system.cards.filter((c) => c.outside).map((c) => c.name),
  lines: system.lines.filter((l) => l.kind !== "mention").map((l) => ({ from: l.from, to: l.to, label: l.label })) });

/** What is wrong and what would be better; whether nothing is wrong. */
function report({ system, noted }, at, whole = true) {
  const of = (level) => system.notes.filter((n) => n.level === level);
  const own = system.cards.filter((c) => !c.outside);
  const lines = system.lines.filter((l) => l.kind !== "mention");
  if (whole) {
    const name = (id) => system.cards.find((c) => c.id === id).name;
    const wide = Math.max(0, ...own.map((c) => c.name.length + (c.parent ? 2 : 0)));
    for (const c of own.filter((c) => !c.parent).flatMap(function under(c) { return [c, ...own.filter((k) => k.parent === c.id).flatMap(under)]; })) {
      const out = lines.filter((l) => l.from === c.id).map((l) => l.kind === "data" ? `${l.type} ${name(l.to)}: ${l.label}` : `${l.label} ${name(l.to)}`.trim());
      say(`${`${c.parent ? "  " : ""}${c.name}`.padEnd(wide + 2)}${out.join("; ")}`);
    }
    const outside = system.cards.filter((c) => c.outside).map((c) => c.name);
    if (outside.length) say(`\n  Named, with no card of their own: ${outside.join(", ")}`);
  }
  for (const [level, title] of [["error", "To fix"], ["advice", "Could say more"]]) {
    if (!of(level).length) continue;
    say(`\n  ${title}`);
    for (const n of of(level)) say(`  ${noted({ ...n, file: n.file && `${at}${n.file}` })}`);
  }
  if (whole) say(`\n  ${own.length} card${own.length === 1 ? "" : "s"}, ${lines.length} line${lines.length === 1 ? "" : "s"} between them. ${of("error").length ? "Fix the above, then check again" : "Ready to publish"}`);
  return !of("error").length;
}

/** A file of the MndMap that comes with MndSite: its own, or beside it. */
const mndmap = (engine, file) => ["node_modules/mndmap", "../mndmap"].map((at) => join(engine, at, "dist/lib", file)).find((f) => existsSync(f));

/** The author's deck checked by MndMap itself, where mndsite is here; its problems, one a line. */
function deck_problems(deck, system, engine) {
  const player = engine && mndmap(engine, "cli.js");
  if (!existsSync(deck) || !player) return [];
  const work = mkdtempSync(join(tmpdir(), "mnd-deck-"));
  try {
    cpSync(deck, join(work, DECK), { recursive: true });
    writeFileSync(join(work, "system.json"), JSON.stringify(system));
    execFileSync(process.execPath, [player, "check", DECK], { cwd: work, stdio: ["ignore", "ignore", "pipe"], encoding: "utf8" });
    return [];
  } catch (error) { return String(error.stderr || error.message).trim().split("\n").map((l) => l.replace(/^\S*system\.md: /, "")); }
  finally { rmSync(work, { recursive: true, force: true }); }
}

/** Every folder of cards checked: this one's, or those of the space's projects too. */
export function check(places, values, kit, engine) {
  const found = places.filter((p) => existsSync(folder(p.dir)));
  if (!found.length) throw new Error('There are no cards yet. Make one with: mnd card "Checkout" --description "Takes the order and the payment."');
  const all = found.map(({ name, dir }) => {
    const got = system_in(dir, kit);
    for (const text of deck_problems(deck_at(dir, kit), got.system, engine)) got.system.notes.unshift({ level: "error", file: DECK, text });
    return { name, dir, got };
  });
  const ok = all.every(({ got }) => told(got).ok);
  if (values.json) console.log(JSON.stringify(all.length === 1 ? told(all[0].got) : { ok, sites: all.map(({ name, got }) => ({ name, ...told(got) })) }, null, 2));
  else for (const { name, dir, got } of all) {
    say(all.length > 1 ? `\n  ${name}` : "");
    report(got, `${relative(process.cwd(), folder(dir)) || "."}/`);
  }
  if (!values.json) say();
  return ok;
}

/** The card called `name` here; undefined when none is asked for. */
function named(system, name, kit) {
  if (!system.cards.length) throw new Error('There are no cards yet. Make one with: mnd card "Checkout" --description "Takes the order and the payment."');
  if (!name) return undefined;
  const card = kit.find_card(system, name);
  if (!card) throw new Error(`There is no card called "${name}". There are ${system.cards.filter((c) => !c.outside).map((c) => c.name).join(", ")}`);
  return card;
}

/** The system as data, for an agent to answer from: every card, or one with those next to it, and what joins them. */
export function data(name, dir, kit) {
  const { system } = system_in(dir, kit);
  const one = named(system, name, kit);
  const mine = (l) => !one || l.from === one.id || l.to === one.id;
  const lines = system.lines.filter((l) => l.kind !== "data" && mine(l)).map((l) => ({ from: l.from, to: l.to, ...(l.kind === "mention" ? { mentions: true } : { how: l.label }) }));
  const flow = (system.flow ?? []).filter(mine).map((l) => ({ from: l.from, to: l.to, passes: l.label }));
  const next = one && new Set([one.parent, ...one.kids, ...[...lines, ...flow].flatMap((l) => [l.from, l.to])]);
  const full = (c) => Object.fromEntries(Object.entries({ id: c.id, name: c.name, type: c.type, status: c.status, description: c.description, purpose: c.purpose, inputs: c.inputs, outputs: c.outputs, maintains: c.maintains,
    in: c.parent, contains: c.kids, tags: c.tags, facts: c.facts, body: c.body, sections: c.sections, url: c.url, repo: c.repo, outside: c.outside, file: c.file && `cards/${c.file}` }).filter(([, v]) => v && v.length !== 0));
  const brief = (c) => ({ id: c.id, name: c.name, ...(c.description && { description: c.description }) });
  console.log(JSON.stringify(one ? { card: full(one), next: system.cards.filter((c) => c !== one && next.has(c.id)).map(brief), lines, flow }
    : { title: system.title, ...(system.description && { description: system.description }), cards: system.cards.map(full), lines, flow }, null, 2));
}

/** What a drawing can show, and MndMap's name for it. */
export const VIEWS = { flow: "what goes in, what each part passes on, and what comes out", relations: "how the parts relate", connections: "one card, and all it works with", map: "what holds what" };
/** The colors of a picture that stands alone: MndMap's own, of a light page and a dark one. */
const PAPER = { light: { ground: "#fff", ink: "#111827", accent: "#0064d6", l: .6 }, dark: { ground: "#111", ink: "#ededed", accent: "#33a0ff", l: .72 } };

/** A diagram of the cards, saved as a picture: of the whole system, or of what is inside one card. */
export async function picture(name, { view, out, theme = "light", json }, dir, kit, engine) {
  const { system } = system_in(dir, kit);
  const card = named(system, name, kit);
  if (view && !Object.hasOwn(VIEWS, view)) throw new Error(`--view is one of ${Object.keys(VIEWS).join(", ")}`);
  if (!Object.hasOwn(PAPER, theme)) throw new Error("--theme is light or dark");
  if (view === "connections" && !card) throw new Error('Say whose connections: mnd draw "Checkout" --view connections');
  if (card && !card.kids.length && view && view !== "connections") throw new Error(`${card.name} holds no other cards. To draw what it works with: mnd draw "${card.name}"`);
  const file = mndmap(engine, "mndmap.js");
  if (!file) throw new Error(`The MndSite in ${engine} has no MndMap to draw with. Run npm install there`);
  const { visual, whole } = await import(pathToFileURL(file).href);
  const top = card?.id ?? system.cards.find((c) => !c.outside && !c.parent && c.kids.length && system.cards.every((o) => o === c || o.outside || o.parent))?.id;
  const asked = { flow: { layout: "flow", inside: top }, connections: { layout: "around", of: card?.id }, map: { layout: "map", inside: top },
    relations: { layout: "links", cards: system.cards.filter((c) => !c.outside && c.parent === top).map((c) => c.id) } };
  // Unsaid, the first of these there is something to show in
  const tries = view ? [view] : card && !card.kids.length ? ["connections"] : ["flow", "relations"];
  let [svg, shown] = [];
  for (const v of tries) try { svg = whole(visual(system, { ...asked[v], title: card?.name ?? system.title }).slides[0], "drawing"); shown = v; break; } catch { /* the next, or none */ }
  if (!svg) throw new Error(`There is no ${tries.join(" or ")} to draw ${card ? `for ${card.name}` : "here"}. ${tries.includes("connections") ? "Relate it to another card first" : "Give the cards inputs and outputs, or relate them"}: mnd guide`);
  // It stands on its own, so it brings the colors a page would give it
  const { ground, ink, accent, l } = PAPER[theme];
  svg = svg.replace(/<svg ([^>]*?)style="/, `<svg $1style="color:${ink};background:${ground};--mm-ink:${ink};--mm-ground:${ground};--mm-accent:${accent};--mnd-id-l:${l};`);
  if (out === "-") return void console.log(svg);
  const to = resolve(out ?? `${card?.id ?? kit.card_slug(system.title)}-${shown}.svg`);
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, `${svg}\n`);
  const here = relative(process.cwd(), to);
  if (json) console.log(JSON.stringify({ file: here, view: shown, ...(card && { card: card.id }) }, null, 2));
  else say(`Drew ${shown === "connections" ? `the connections of ${card.name}` : `the ${shown} of ${card?.name ?? system.title}`} in ${here}`);
}

/** A deck of the cards, written down to be its author's from then on. */
export function draft(values, dir, kit) {
  const file = deck_at(dir, kit);
  const { system } = system_in(dir, kit);
  if (!system.cards.length) throw new Error('A deck is drafted from cards, and there are none yet. Make one with: mnd card "Checkout"');
  if (existsSync(file) && !values.force) throw new Error(`There is a deck at ${relative(process.cwd(), file)} already. Edit it, or draft it again with --force`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, kit.deck_of(system, { source: "../system.json" }));
  say(`Wrote ${relative(process.cwd(), file)}. It names your cards, so it stays right as they change. Reorder, reword or cut slides`);
  say(`Show it on a page:\n\n    \`\`\`stack\n    deck: /${DECK}\n    \`\`\``);
}

export function looks(values, kit) {
  const icons = Object.keys(kit.ICONS);
  if (values.json) return console.log(JSON.stringify({ colors: kit.COLORS, icons }, null, 2));
  say(`Colors  ${kit.COLORS.join(", ")}`);
  for (let i = 0; i < icons.length; i += 9) say(`${i ? "       " : "Icons  "} ${icons.slice(i, i + 9).join(", ")}`);
  say("\n  On a card: icon: store, color: blue. For every card of a type or tag, in cards/look.yaml:\n    types:\n      service: blue bolt");
}

/** How cards relate: those this folder defines, and the common ones to pick from. Names given are written into its file. */
export function relations(names, values, dir, kit) {
  const file = join(folder(dir), "relations.md");
  const here = relative(process.cwd(), file) || file;
  const own = existsSync(file) ? kit.read_relations(read(file)) : null;
  const same = (a, b) => a.toLowerCase() === b.toLowerCase();
  const color = (ink) => "hue" in ink ? `hue ${ink.hue}` : kit.COLORS[ink.colour - 1];
  const wanted = names.join(" ").split(/\s*,\s*/).filter(Boolean).filter((n) => !own?.relations.some((r) => same(r.name, n)));
  if (wanted.length) {
    const made = wanted.map((n) => kit.STANDARD.find((r) => same(r.name, n)) ?? { name: n, text: "Say what it means, in one sentence" });
    const text = kit.relations_file(made, color);
    mkdirSync(folder(dir), { recursive: true });
    writeFileSync(file, own ? `${read(file).trimEnd()}\n\n${text.replace(/^[\s\S]*?(?=^## )/m, "")}` : text);
    if (!values.json) say(`Wrote ${wanted.join(", ")} to ${here}. Edit it to say what each means to you`);
  }
  const now = existsSync(file) ? kit.read_relations(read(file)).relations : null;
  const more = kit.STANDARD.filter((r) => !now?.some((o) => same(o.name, r.name)));
  if (values.json) return console.log(JSON.stringify({ file: now ? here : null, relations: now ?? kit.STANDARD, more: now ? more : [] }, null, 2));
  const wide = Math.max(...[...now ?? [], ...more].map((r) => r.name.length)) + 2;
  const row = (r) => say(`  ${r.name.padEnd(wide)}${r.text ?? ""}`);
  say(now ? `Yours, in ${here}` : "There is no relations.md here, so these are used");
  (now ?? kit.STANDARD).forEach(row);
  if (now && more.length) { say("\n  Common ones, to add"); more.forEach(row); }
  say(`\n  Add some, or one of your own, with: mnd relations ${more[0]?.name ?? "replaces"}, my own words`);
}

export const guide = () => console.log(read(GUIDE));
