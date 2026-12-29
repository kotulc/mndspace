/** **The card commands**: make a card, check them all, draft a deck, and list the colors and icons. Each works
 *  in the nearest `cards` folder, says what to do next, and with `--json` answers as data, for an agent. */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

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

/** The author's deck checked by MndMap itself, where mndsite is here; its problems, one a line. */
function deck_problems(dir, system, engine) {
  const deck = join(folder(dir), "deck.md");
  const player = engine && join(engine, "node_modules/mndmap/dist/lib/cli.js");
  if (!existsSync(deck) || !player || !existsSync(player)) return [];
  const work = mkdtempSync(join(tmpdir(), "mnd-deck-"));
  try {
    cpSync(deck, join(work, "deck.md"));
    writeFileSync(join(work, "system.json"), JSON.stringify(system));
    execFileSync(process.execPath, [player, "check", "deck.md"], { cwd: work, stdio: ["ignore", "ignore", "pipe"], encoding: "utf8" });
    return [];
  } catch (error) { return String(error.stderr || error.message).trim().split("\n").map((l) => l.replace(/^deck\.md: /, "")); }
  finally { rmSync(work, { recursive: true, force: true }); }
}

/** Every folder of cards checked: this one's, or those of the space's projects too. */
export function check(places, values, kit, engine) {
  const found = places.filter((p) => existsSync(folder(p.dir)));
  if (!found.length) throw new Error('There are no cards yet. Make one with: mnd card "Checkout" --description "Takes the order and the payment."');
  const all = found.map(({ name, dir }) => {
    const got = system_in(dir, kit);
    for (const text of deck_problems(dir, got.system, engine)) got.system.notes.unshift({ level: "error", file: "deck.md", text });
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

/** The generated deck written down, to be its author's from then on. */
export function draft(values, dir, kit) {
  const file = join(folder(dir), "deck.md");
  const { system } = system_in(dir, kit);
  if (!system.cards.length) throw new Error('A deck is drafted from cards, and there are none yet. Make one with: mnd card "Checkout"');
  if (existsSync(file) && !values.force) throw new Error(`There is a deck at ${relative(process.cwd(), file)} already. Edit it, or draft it again with --force`);
  writeFileSync(file, kit.deck_of(system));
  say(`Wrote ${relative(process.cwd(), file)}. It names your cards, so it stays right as they change. Reorder, reword or cut slides; delete the file to have it made for you again`);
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
