/** **A tour told as a story**: an mndflow presentation drawn as the one route its steps take, as an
 *  mndmap deck. The model file is read as it is; nothing in it changes.
 *
 *  Run from an mndflow checkout, which has the packages this reads:
 *    npx vite-node <here>/story.ts samples/example.json Overview "Tour the shop" out.deck.json
 *
 *  Today's tour plays a sentence about movement ("the gateway routes it to the storefront") over a
 *  map of boxes inside boxes, which draws no lines. Here:
 *    - each step is a line, drawn and named, so the picture says what the sentence says
 *    - the route is laid out once, for every stop: nothing opens, closes or moves
 *    - a line to a box runs on to the part inside that takes it, by the model's own ports */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { drawn, round, type Line } from "./route";

const at = (path: string) => resolve(process.cwd(), path);
const { fold, read, presentations_of, shown_name, is_model } = await import(at("packages/core/src/index.ts"));
const { FLOOR } = await import(at("packages/defs/src/index.ts"));
const { deck_of, kind_of, look_of } = await import(at("packages/views/src/index.ts"));

type Id = string;
type End = { on: Id; port?: Id };

const [file, model_name, tour_name, out] = process.argv.slice(2);
if (!out) throw new Error("story.ts <workspace.json> <model> <presentation> <out.json>");
const graph = fold(read(readFileSync(file!, "utf8"), FLOOR).log, FLOOR);
const model = Object.keys(graph.blocks).find((id) => is_model(graph, id) && shown_name(graph, id) === model_name);
if (!model) throw new Error(`no model called ${model_name}`);
const tour = presentations_of(graph, model).find((p: { name: string }) => p.name === tour_name);
if (!tour) throw new Error(`${model_name} has no presentation called ${tour_name}`);

const inside = (id: Id, of: Id) => {
  for (let up = graph.blocks[id]?.parent; up; up = graph.blocks[up]?.parent) if (up === of) return true;
  return false;
};
const edges = Object.values(graph.edges) as { id: Id; from: Id; to: Id; fromPort?: Id; toPort?: Id; name?: string }[];

/** What the tour's own lines name: a box is opened only where the tour also names a part in it. */
const told = tour.stops.filter((s: { show?: Id }) => !s.show);
const named = new Set<Id>(told.flatMap((s: any) => (s.steps ?? []).flatMap((x: any) => {
  const e = x.relation && graph.edges[x.relation];
  return e ? [e.from, e.to] : [];
})));
const opened = (id: Id) => [...named].some((n) => inside(n, id));

/** Where a line that meets an opened box really goes: the part inside joined to the same port. */
function innermost(end: End): Id {
  if (!end.port || !opened(end.on)) return end.on;
  for (const e of edges) {
    if (e.from === end.on && e.fromPort === end.port && inside(e.to, end.on)) return innermost({ on: e.to, port: e.toPort });
    if (e.to === end.on && e.toPort === end.port && inside(e.from, end.on)) return innermost({ on: e.from, port: e.fromPort });
  }
  return end.on;
}

// ── The route: every line the steps light, once each, between the parts that take it ──
const lines = new Map<string, Line>();
/** What each step lights: its line, or only a part where the step runs along a line already drawn. */
const lit = new Map<object, string[]>();
for (const stop of told) for (const step of stop.steps ?? []) {
  const e = step.relation && graph.edges[step.relation];
  if (!e) { if (step.mark) lit.set(step, [step.mark]); continue; }
  const [from, to] = [innermost({ on: e.from, port: e.fromPort }), innermost({ on: e.to, port: e.toPort })];
  /** The line that got here, drawn by a step before, is what this step tells more of. */
  if (from === to) { lit.set(step, [...[...lines.values()].filter((l) => l.to === to).map((l) => l.id), to]); continue; }
  const key = `${from}->${to}`;
  const label = e.name ?? lines.get(key)?.label;
  lines.set(key, { id: key, from, to, ...(label ? { label } : {}) });
  lit.set(step, [key, from, to]);
}
const parts = [...new Set([...lines.values()].flatMap((l) => [l.from, l.to]))];
/** The boxes the parts share are drawn round them; one round every part says nothing, so is left out. */
const holders = [...new Set(parts.flatMap((id) => {
  const up: Id[] = [];
  for (let p = graph.blocks[id]?.parent; p && p !== model; p = graph.blocks[p]?.parent) up.push(p);
  return up;
}))].filter((h) => parts.filter((p) => inside(p, h)).length > 1);
/** Regions only file the parts; the story keeps the outermost box, the system itself. */
const boxes = holders.filter((h) => !holders.some((o) => inside(h, o)));
const holder = (id: Id) => boxes.find((h) => inside(id, h));

// ── Laid out once (`route.ts`) ──
const word = (id: Id) => {
  const look = look_of(graph, id);
  const kind = kind_of(graph, id);
  return { id, label: shown_name(graph, id), ...(kind === "actor" ? { role: "actor" } : {}),
           ...(look?.colour !== undefined ? { colour: look.colour } : look?.hue !== undefined ? { hue: look.hue } : {}) };
};
const { all, ...drawing } = await drawn(parts.map((id) => ({ ...word(id), ...(holder(id) ? { box: holder(id) } : {}) })),
  boxes.map(word),
  [...lines.values()]);

// ── The slides: one a stop, all on the one drawing; a stop showing a diagram keeps that diagram ──
const today = await deck_of(graph, model, tour_name);
/** What a later stop opens on: its own steps, so the camera does not fly out and back between stops. */
const near = (stop: any) => [...new Set((stop.steps ?? []).flatMap((s: object) => lit.get(s) ?? []))];
const slides = tour.stops.map((stop: any, i: number) => stop.show ? { ...today.slides[i], transition: "fade" } : {
  title: stop.title, text: stop.summary, use: "all", focus: i ? near(stop) : all, transition: "none",
  builds: (stop.steps ?? []).filter((s: object) => lit.has(s)).map((s: any) => {
    const l = lit.get(s)!.map((id) => lines.get(id)).find(Boolean);
    return { mark: lit.get(s), ...(l ? { focus: round(l, [...lines.values()]) } : {}), text: s.text };
  }),
});
writeFileSync(out, JSON.stringify({ title: tour.name, pace: 0, ...drawing, slides }, null, 1));
writeFileSync(out.replace(/(\.deck)?\.json$/, ".today.deck.json"), JSON.stringify(today, null, 1));
console.log(`${out}: ${slides.length} slides, ${parts.length} parts, ${lines.size} lines`
  + `\n  ${[...lines.values()].map((l) => `${shown_name(graph, l.from)} -${l.label ?? ""}-> ${shown_name(graph, l.to)}`).join("\n  ")}`);
