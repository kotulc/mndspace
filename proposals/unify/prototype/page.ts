/** **A page with a Mermaid diagram, told and explored**: ordinary Markdown in, an mndmap deck and an
 *  mndflow model out. The page needs nothing added: GitHub already draws it.
 *
 *    npx vite-node <here>/page.ts page.md out-folder        (from an mndflow checkout)
 *
 *  Each `##` with a `mermaid` block is a slide drawing it; the numbered list under it is its steps.
 *  A step lights the line whose two ends it names, else the next line not yet told. What does not
 *  match is said, never guessed at. Reads flowcharts (nodes, labels, subgraphs) and sequences. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { drawn, round, type Box, type Line, type Part } from "./route";

const [file, out] = process.argv.slice(2);
if (!out) throw new Error("page.ts <page.md> <out folder>");
const { stringify } = await import(resolve(process.cwd(), "node_modules/yaml/dist/index.js")).then((m) => m.default ?? m);

type Drawing = { kind: "flow" | "sequence"; parts: Part[]; boxes: Box[]; lines: Line[] };
const notes: string[] = [];

/** A node as Mermaid writes one: `id`, `id[Label]`, `id([Label])`, `id[(Label)]`, `id{Label}`. */
const NODE = /^([\w-]+)\s*(?:(\(\[|\[\(|\[\[|\(\(|\[|\(|\{)\s*"?(.*?)"?\s*(?:\]\)|\)\]|\]\]|\)\)|\]|\)|\}))?$/;
const ARROW = /\s*(-->|---|-\.->|==>)\s*(?:\|([^|]*)\|)?\s*/;

function flowchart(text: string[]): Drawing {
  const parts = new Map<string, Part>();
  const boxes: Box[] = [];
  const lines: Line[] = [];
  let box: string | undefined;
  const seen = (word: string): string | null => {
    const m = NODE.exec(word.trim());
    if (!m) { notes.push(`not read: ${word.trim()}`); return null; }
    const [, id, shape, label] = m;
    const was = parts.get(id!);
    parts.set(id!, { ...was, id: id!, label: label ?? was?.label ?? id!, ...(shape === "([" ? { role: "actor" } : {}),
                     ...(shape === "[(" ? { kind: "database" } : {}), ...(was?.box ?? box ? { box: was?.box ?? box } : {}) });
    return id!;
  };
  for (const line of text) {
    const sub = /^subgraph\s+([\w-]+)(?:\s*\[\s*"?(.*?)"?\s*\])?/.exec(line);
    if (sub) { box = sub[1]!; boxes.push({ id: box, label: sub[2] ?? box }); continue; }
    if (line === "end") { box = undefined; continue; }
    if (/^(direction|classDef|class|style|linkStyle|click)\b/.test(line)) continue;
    const words = line.split(ARROW);
    let from = seen(words[0]!);
    for (let i = 3; i < words.length; i += 3) {
      const to = seen(words[i]!);
      if (from && to) lines.push({ id: `${from}->${to}`, from, to, ...(words[i - 1] ? { label: words[i - 1]!.trim() } : {}) });
      from = to;
    }
  }
  return { kind: "flow", parts: [...parts.values()], boxes, lines };
}

function sequence(text: string[]): Drawing {
  const parts = new Map<string, Part>();
  const lines: Line[] = [];
  const seen = (id: string) => { if (!parts.has(id)) parts.set(id, { id, label: id }); return id; };
  for (const line of text) {
    const who = /^(actor|participant)\s+([\w-]+)(?:\s+as\s+(.*))?$/.exec(line);
    if (who) { parts.set(who[2]!, { id: who[2]!, label: who[3] ?? who[2]!, ...(who[1] === "actor" ? { role: "actor" } : {}) }); continue; }
    const call = /^([\w-]*\w)\s*(--?>>|--?>|--?x|--?\))\s*([\w-]+)\s*:\s*(.*)$/.exec(line);
    if (!call) { notes.push(`not read: ${line}`); continue; }
    const [from, to] = [seen(call[1]!), seen(call[3]!)];
    lines.push({ id: `${from}->${to}: ${call[4]}`, from, to, label: call[4]! });
  }
  return { kind: "sequence", parts: [...parts.values()], boxes: [], lines };
}

/** A sequence placed as one: its parts across the top, a row for each message. */
function messages(d: Drawing) {
  const [STEP, ROW, W, H] = [230, 64, 170, 56];
  const x = new Map(d.parts.map((p, i) => [p.id, i * STEP + W / 2]));
  const foot = H + 40 + d.lines.length * ROW;
  const point = (id: string, px: number, y: number) => ({ id, label: "", at: [px, y], w: 1, h: 1 });
  const nodes = [...d.parts.map((p, i) => ({ ...p, size: 17, at: [i * STEP, 0], w: W, h: H })),
                 ...d.parts.map((p) => point(`${p.id}.foot`, x.get(p.id)!, foot))];
  const life = d.parts.map((p) => ({ id: `${p.id}.life`, from: p.id, to: `${p.id}.foot`, heads: ["none", "none"], dash: "dotted",
                                     points: [[x.get(p.id)!, H], [x.get(p.id)!, foot]] }));
  const edges = d.lines.map((l, i) => {
    const y = H + 40 + i * ROW;
    const [a, b] = [x.get(l.from)!, x.get(l.to)!];
    return { ...l, points: a === b ? [[a, y], [a + 46, y], [a + 46, y + 22], [a, y + 22]] : [[a, y], [b, y]],
             label_at: [a === b ? a + 80 : (a + b) / 2, y - 13] };
  });
  return { nodes, edges: [...life, ...edges], all: [...nodes.map((n) => n.id), ...life.map((e) => e.id), ...edges.map((e) => e.id)] };
}

// ── The page: its sections, each with its line, its diagram and its steps ──
const page = readFileSync(file!, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
const title = /^# (.*)$/m.exec(page)?.[1] ?? basename(file!, ".md");
const slides: object[] = [];
const models: { name: string; text: string }[] = [];
for (const section of page.split(/^## /m).slice(1)) {
  const name = section.slice(0, section.indexOf("\n")).trim();
  const block = /```mermaid\n([\s\S]*?)```/.exec(section);
  const prose = section.slice(section.indexOf("\n")).replace(/```[\s\S]*?```/g, "").trim().split(/\n\s*\n/);
  const text = prose.find((p) => p && !/^(\d+\.|[-*#])/.test(p))?.replace(/\s+/g, " ");
  if (!block) { slides.push({ title: name, ...(text ? { text } : {}) }); continue; }
  const [head, ...body] = block[1]!.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("%%"));
  const d = head!.startsWith("sequenceDiagram") ? sequence(body) : /^(flowchart|graph)\b/.test(head!) ? flowchart(body) : null;
  if (!d) { notes.push(`${name}: ${head} is not read yet`); continue; }
  const { all, ...drawing } = d.kind === "flow" ? await drawn(d.parts, d.boxes, d.lines) : messages(d);

  /** Each step's line: the one whose ends its sentence names, in the order drawn, else the next untold. */
  const left = [...d.lines];
  const label = (id: string) => d.parts.find((p) => p.id === id)!.label.toLowerCase();
  const steps = [...section.matchAll(/^\d+\.\s+(.*(?:\n {2,}.*)*)/gm)].map((m) => m[1]!.replace(/\s+/g, " "));
  const builds = steps.map((step) => {
    const said = step.toLowerCase();
    const l = left.find((x) => said.includes(label(x.from)) && said.includes(label(x.to))) ?? left[0];
    if (!l) { notes.push(`${name}: no line left for "${step}"`); return { text: step }; }
    left.splice(left.indexOf(l), 1);
    return { mark: [l.id, l.from, l.to], ...(d.kind === "flow" ? { focus: round(l, d.lines) } : {}), text: step };
  });
  if (steps.length && left.length) notes.push(`${name}: no step tells ${left.map((l) => l.id).join(", ")}`);
  slides.push({ title: name, ...(text ? { text } : {}), ...drawing, focus: all, transition: "fade",
                builds: steps.length ? builds : d.lines.map((l) => ({ mark: [l.id, l.from, l.to], text: `${d.parts.find((p) => p.id === l.from)!.label} → ${d.parts.find((p) => p.id === l.to)!.label}: ${l.label ?? ""}` })) });

  /** The same drawing as an mndflow model file. A sequence's parts are already in the flow's. */
  if (d.kind !== "flow") continue;
  const entry = (p: Part) => ({ name: p.label, ...(p.role === "actor" ? { type: "actor" } : {}) });
  const path = (id: string) => { const p = d.parts.find((x) => x.id === id)!;
    return p.box ? `${d.boxes.find((b) => b.id === p.box)!.label}.${p.label}` : p.label; };
  models.push({ name, text: stringify({ name, type: "model", ...(text ? { description: text } : {}),
    blocks: [...d.parts.filter((p) => !p.box).map(entry),
             ...d.boxes.map((b) => ({ name: b.label, blocks: d.parts.filter((p) => p.box === b.id).map(entry) }))],
    relations: d.lines.map((l) => ({ [`${path(l.from)} -> ${path(l.to)}`]: l.label ?? "" })).map((r) => {
      const [k, v] = Object.entries(r)[0]!; return v ? { [k]: v } : k; }),
    ...(steps.length ? { presentations: [{ name, stops: [{ title: name, at: d.boxes[0]?.label ?? d.parts[0]!.label, summary: text ?? name,
      steps: builds.filter((b) => "mark" in b).map((b: any) => { const l = d.lines.find((x) => x.id === b.mark[0])!;
        return { relation: `${path(l.from)} -> ${path(l.to)}`, text: b.text }; }) }] }] } : {}),
  }, { lineWidth: 0 }) });
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
mkdirSync(join(out, "model"), { recursive: true });
writeFileSync(join(out, `${basename(file!, ".md")}.deck.json`), JSON.stringify({ title, pace: 0, slides }, null, 1));
writeFileSync(join(out, "model", "package.json"), JSON.stringify({ name: slug(title) }, null, 2));
models.forEach((m, i) => writeFileSync(join(out, "model", `${i + 1}-${slug(m.name)}.yaml`), m.text));
console.log(`${out}: ${slides.length} slides, ${models.length} model file(s)`);
for (const n of notes) console.log(`  ${n}`);
