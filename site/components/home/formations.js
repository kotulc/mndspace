/**
 * Where the home page's blocks stand at each step of the scroll. Every formation places the same
 * COUNT blocks, by index, so a block keeps its identity from one to the next; that is the point.
 *
 * | Step | Formation |
 * |---|---|
 * | 0 | loose: scattered round the headline |
 * | 1 | model: seven named blocks and their parts, related (mndflow's example shop) |
 * | 2 | slide: three of the seven on a stage, the rest in its strip (mndmap) |
 * | 3 | page: a sidebar, a heading, lines of text and a figure (mndsite) |
 * | 4 | units: one small node repeated, linked to its neighbours (model-arlu) |
 * | 5 | mark: the M |
 *
 * A formation is `{ blocks, edges, frames }`. A block is `{ x, y, w, h, r, tint, fade, card }`: its
 * centre and size in pixels, corner radius, how much of its hue it wears, its opacity, and whether
 * it is drawn as a card with its name. `frames` are outlines drawn behind the blocks.
 */
export const COUNT = 48

// The first seven blocks are the shop's parts; the rest are what the parts hold
export const NAMES = ['Customer', 'Gateway', 'Storefront', 'Payments', 'Orders', 'Inventory', 'Shipping']
const NAMED = NAMES.length

// Relations of the model, by block
const RELATIONS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6]]

const MARK = [
  'XX.....XX',
  'XXX...XXX',
  'XXXX.XXXX',
  'XX.XXX.XX',
  'XX..X..XX',
  'XX.....XX',
  'XX.....XX',
  'XX.....XX',
  'XX.....XX',
]


function random(seed) {
  /** A repeatable stream of numbers in 0..1 (mulberry32). */
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}


function room(width, height) {
  /** The part of the stage the drawings use: beside the words, or above them on an upright one. */
  if (width < 900) {
    const w = Math.min(width - 40, 560)
    return { x: width / 2, y: height * .25, w, h: Math.min(height * .37, w * .9) }
  }
  const w = Math.min(width * .5, 760)
  return { x: width * .71, y: height * .5, w, h: Math.min(height * .72, w * .82) }
}


function loose(width, height) {
  const next = random(11)
  const upright = width < 900
  const blocks = []
  // Best of several tries, away from the blocks already placed and from the headline
  for (let i = 0; i < COUNT; i++) {
    let best = null
    for (let n = 0; n < 24; n++) {
      const x = (.02 + next() * .96) * width
      const y = (.03 + next() * .94) * height
      const words = upright ? y > height * .33 : x < width * .57 && y > height * .14 && y < height * .88
      const gap = Math.min(...blocks.map(b => Math.hypot(b.x - x, b.y - y)), 400)
      const score = gap - (words ? 1000 : 0)
      if (!best || score > best.score) best = { x, y, score }
    }
    const size = (i < NAMED ? 46 : 12 + next() * 26) * (upright ? .62 : 1)
    blocks.push({ x: best.x, y: best.y, w: size, h: size, r: size * .18, tint: i < NAMED ? .9 : .25 + next() * .5, fade: 1 })
  }
  return { blocks, edges: [], frames: [] }
}


function model(width, height) {
  const { x, y, w, h } = room(width, height)
  const cw = w * .25
  const ch = Math.max(42, Math.min(h * .19, cw * .62))
  // Three columns: the way in, taking the order, what follows it
  const at = [[-.375, -.36], [-.375, 0], [-.375, .36], [0, .36], [0, 0], [.375, -.18], [.375, .18]]
  const blocks = at.map(([px, py]) => ({ x: x + px * w, y: y + py * h, w: cw, h: ch, r: 8, tint: .16, fade: 1, card: 1 }))
  const part = Math.max(5, ch * .13)
  for (let i = NAMED; i < COUNT; i++) {
    const k = i - NAMED
    const owner = blocks[k % NAMED]
    const place = Math.floor(k / NAMED)
    blocks.push({
      x: owner.x - cw / 2 + 14 + part / 2 + place * part * 1.7, y: owner.y + ch / 2 - 10 - part / 2,
      w: part, h: part, r: 1.5, tint: .85, fade: 1,
    })
  }
  return { blocks, edges: RELATIONS.map(([from, to]) => ({ from, to, flow: true })), frames: [] }
}


function slide(width, height) {
  const { x, y, w, h } = room(width, height)
  const sw = w
  const sh = Math.min(h * .74, w * .58)
  const top = y - h * .5 + (h - sh * 1.27) / 2
  const cy = top + sh / 2
  const blocks = []
  const cw = sw * .235
  const ch = Math.max(40, sh * .24)
  const strip = { y: top + sh * 1.15, w: sw * .19, h: sh * .2 }
  for (let i = 0; i < NAMED; i++) {
    // Three on the stage; four in the strip below, as the slides still to come
    if (i < 3) blocks.push({ x: x + (i - 1) * sw * .315, y: cy - sh * .04, w: cw, h: ch, r: 8, tint: i === 1 ? .34 : .16, fade: 1, card: 1 })
    else blocks.push({ x: x + (i - 4.5) * sw * .2675, y: strip.y, w: strip.w, h: strip.h, r: 6, tint: .1, fade: 1 })
  }
  for (let i = NAMED; i < COUNT; i++) {
    const k = i - NAMED
    if (k < 9) {
      // The line under the drawing, in words
      const word = [5, 3, 7, 4, 6, 2, 5, 8, 4]
      const before = word.slice(0, k).reduce((a, b) => a + b + 1.2, 0)
      const unit = sw * .012
      const total = word.reduce((a, b) => a + b + 1.2, -1.2) * unit
      blocks.push({ x: x - total / 2 + (before + word[k] / 2) * unit, y: top + sh * .84, w: word[k] * unit, h: 5, r: 2.5, tint: 0, fade: .7 })
    } else {
      // Small drawings inside the strip's slides
      const n = k - 9
      const col = n % 4
      const spot = Math.floor(n / 4)
      const inner = strip.w * .13
      blocks.push({
        x: x + (col - 1.5) * sw * .2675 + (spot % 4 - 1.5) * inner * 1.55,
        y: strip.y + (Math.floor(spot / 4) - .5) * inner * 1.6,
        w: inner, h: inner, r: 2, tint: .7, fade: 1,
      })
    }
  }
  return {
    blocks,
    edges: [{ from: 0, to: 1, flow: true }, { from: 1, to: 2, flow: true }],
    frames: [{ x, y: cy, w: sw, h: sh, r: 12 }],
  }
}


function page(width, height) {
  const { x, y, w, h } = room(width, height)
  const pw = w
  const ph = Math.min(h, w * .8)
  const left = x - pw / 2
  const top = y - ph / 2
  const line = Math.max(4, ph * .016)
  const box = (bx, by, bw, bh, more) => ({ x: left + (bx + bw / 2) * pw, y: top + (by + bh / 2) * ph, w: bw * pw, h: bh * ph, r: 4, tint: .1, fade: 1, ...more })
  const text = (bx, by, bw, more) => ({ x: left + (bx + bw / 2) * pw, y: top + by * ph, w: bw * pw, h: line, r: line / 2, tint: 0, fade: .55, ...more })
  const blocks = [
    box(.27, .15, .34, .075, { tint: 0, fade: .95 }),       // the title
    box(.27, .43, .46, .27, { tint: .14, r: 8 }),           // the figure
    box(.33, .52, .09, .09, { tint: .8 }),                  // and the drawing in it
    box(.455, .52, .09, .09, { tint: .8 }),
    box(.58, .52, .09, .09, { tint: .8 }),
    box(.03, .035, .035, .045, { tint: .9 }),               // the site's mark
    box(.8, .035, .17, .045, { tint: .05, r: 5 }),          // its search
  ]
  const widths = [.46, .44, .4, .46, .3]
  widths.forEach((width_, i) => blocks.push(text(.27, .29 + i * .027, width_)))
  widths.forEach((width_, i) => blocks.push(text(.27, .76 + i * .032, widths[4 - i])))
  for (let i = 0; i < 11; i++) {
    const inset = [0, 1, 1, 1, 0, 1, 1, 0, 0, 1, 1][i] * .025
    blocks.push(text(.03 + inset, .165 + i * .062, .15 - inset - (i * 7 % 3) * .015, i === 2 ? { tint: .9, fade: 1 } : {}))
  }
  for (let i = 0; i < 7; i++) blocks.push(text(.8, .165 + i * .05, .15 - (i * 5 % 4) * .02, i === 1 ? { tint: .9, fade: 1 } : { fade: .4 }))
  // What is left are the letters' neighbours: chips under the title
  while (blocks.length < COUNT) {
    const n = blocks.length - 35
    blocks.push(box(.27 + (n % 7) * .066, .247 + Math.floor(n / 7) * .001, .05, .022, { tint: .5, fade: n < 7 ? 1 : 0, r: 6 }))
  }
  return {
    blocks, edges: [],
    frames: [{ x, y, w: pw, h: ph, r: 12, rules: [{ x: left, y: top + .11 * ph, w: pw, h: 1 }, { x: left + .22 * pw, y: top + .11 * ph, w: 1, h: ph * .89 }] }],
  }
}


function units(width, height) {
  const { x, y, w, h } = room(width, height)
  const cols = 8
  const rows = COUNT / cols
  const step = Math.min(w / cols, h / rows)
  const blocks = []
  const edges = []
  for (let i = 0; i < COUNT; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    blocks.push({ x: x + (col - (cols - 1) / 2) * step, y: y + (row - (rows - 1) / 2) * step, w: step * .44, h: step * .44, r: step * .1, tint: .22, fade: 1, unit: 1 })
    if (col < cols - 1) edges.push({ from: i, to: i + 1 })
    if (row < rows - 1) edges.push({ from: i, to: i + cols })
  }
  return { blocks, edges, frames: [] }
}


function mark(width, height) {
  const { x, y, w, h } = room(width, height)
  const cells = MARK.flatMap((row, j) => [...row].map((c, i) => c === 'X' && [i, j]).filter(Boolean))
  const step = Math.min(w, h) * .76 / MARK.length
  const blocks = []
  for (let i = 0; i < COUNT; i++) {
    // Steps through the cells out of order, so neighbours come from all over
    const [col, row] = cells[(i * 17) % cells.length]
    blocks.push({ x: x + (col - 4) * step, y: y + (row - 4) * step, w: step * .84, h: step * .84, r: step * .12, tint: .8, fade: i < cells.length ? 1 : 0 })
  }
  const side = MARK.length * step * 1.32
  return { blocks, edges: [], frames: [{ x, y, w: side, h: side, r: 2 }] }
}


export function formations(width, height) {
  return [loose, model, slide, page, units, mark].map(place => place(width, height))
}
