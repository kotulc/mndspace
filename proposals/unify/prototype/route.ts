/** **A route, laid out once**: parts, the boxes round them and the named lines between, placed wide and
 *  upright for an mndmap deck whose every slide `use`s it, so nothing moves while a story is told. */
import ELK from "elkjs/lib/elk.bundled.js";

type Id = string;
export type Line = { id: Id; from: Id; to: Id; label?: string };
export type Part = { id: Id; label: string; kind?: string; role?: string; colour?: number; hue?: number; box?: Id };
export type Box = { id: Id; label: string; colour?: number; hue?: number };

const SIZE = { w: 150, h: 60 };
const elk = new ELK();
type Laid = { nodes: Map<Id, { at: [number, number]; w: number; h: number }>;
              edges: Map<Id, { points: [number, number][]; label_at?: [number, number] }> };

async function lay(way: "RIGHT" | "DOWN", parts: Part[], boxes: Box[], lines: Line[]): Promise<Laid> {
  /** As wide as its name and kind ask, within reason. */
  const leaf = (p: Part) => ({ id: p.id, height: SIZE.h,
    width: Math.max(SIZE.w, Math.min(230, 48 + p.label.length * 11.5 + (p.kind?.length ?? 0) * 6.6)) });
  const got: any = await elk.layout({
    id: "root",
    layoutOptions: { "elk.algorithm": "layered", "elk.direction": way, "elk.hierarchyHandling": "INCLUDE_CHILDREN",
                     "elk.edgeRouting": "ORTHOGONAL", "elk.spacing.nodeNode": "64",
                     "elk.layered.spacing.nodeNodeBetweenLayers": "26", "elk.spacing.edgeLabel": "8",
                     "elk.json.edgeCoords": "ROOT", "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX" },
    children: [...parts.filter((p) => !p.box).map(leaf),
               ...boxes.map((b) => ({ id: b.id, layoutOptions: { "elk.padding": "[top=60,left=22,bottom=30,right=22]" },
                                      children: parts.filter((p) => p.box === b.id).map(leaf) }))],
    edges: lines.map((l) => ({ id: l.id, sources: [l.from], targets: [l.to],
      ...(l.label ? { labels: [{ text: l.label, width: l.label.length * 8 + 10, height: 22 }] } : {}) })),
  } as never);
  const nodes: Laid["nodes"] = new Map();
  const walk = (n: any, x: number, y: number) => { for (const c of n.children ?? []) {
    nodes.set(c.id, { at: [Math.round(x + c.x), Math.round(y + c.y)], w: Math.round(c.width), h: Math.round(c.height) });
    walk(c, x + c.x, y + c.y);
  } };
  walk(got, 0, 0);
  const edges: Laid["edges"] = new Map();
  for (const e of got.edges) {
    const s = e.sections[0];
    const l = e.labels?.[0];
    edges.set(e.id, { points: [s.startPoint, ...(s.bendPoints ?? []), s.endPoint].map((p: any) => [Math.round(p.x), Math.round(p.y)]),
                      ...(l ? { label_at: [Math.round(l.x + l.width / 2), Math.round(l.y + l.height / 2)] } : {}) });
  }
  return { nodes, edges };
}

/** The deck's one drawing: its nodes and edges as mndmap writes them. */
export async function drawn(parts: Part[], boxes: Box[], lines: Line[]) {
  const [wide, tall] = [await lay("RIGHT", parts, boxes, lines), await lay("DOWN", parts, boxes, lines)];
  const placed = (id: Id) => ({ ...wide.nodes.get(id)!, portrait: tall.nodes.get(id)! });
  const nodes = [...boxes.map((b) => ({ ...b, size: 18, ...placed(b.id) })),
                 ...parts.map(({ box, ...p }) => ({ ...p, size: 20, ...(box ? { parent: box } : {}), ...placed(p.id) }))];
  const edges = lines.map((l) => ({ ...l, ...wide.edges.get(l.id)!, portrait: tall.edges.get(l.id)! }));
  return { nodes, edges, all: [...nodes.map((n) => n.id), ...edges.map((e) => e.id)] };
}

/** What the camera frames while line `l` is told: its two ends and the parts one line away, so a step
 *  is seen large and still in its place. */
export const round = (l: Line, lines: Line[]): Id[] =>
  [...new Set(lines.filter((o) => [o.from, o.to].some((e) => e === l.from || e === l.to)).flatMap((o) => [o.from, o.to]))];
