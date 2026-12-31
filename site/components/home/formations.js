/**
 * The shapes the home page's blocks can take. A scene is a section's settings (`shape` and what
 * that shape reads, see docs/customize/settings.md); a formation is where its blocks stand:
 *
 *   { blocks, edges, frames }
 *
 * There is one block per index in every formation, so a block keeps its identity from scene to
 * scene, and a name (`Customer`) is the same block wherever it is said. A block is
 * `{ x, y, w, h, tone, hot, fade, name }`: its centre and size in pixels, how strongly it is
 * filled, how much of that is the accent, its opacity, and the name it wears as a card. `frames`
 * are outlines behind the blocks.
 */
const EDGE = /^\s*(.+?)\s*->\s*(.+?)\s*$/

// The mnd mark, for `shape: pixels` without a drawing of its own
const MARK = `
XX.....XX
XXX...XXX
XXXX.XXXX
XX.XXX.XX
XX..X..XX
XX.....XX
XX.....XX
XX.....XX
XX.....XX`

export const PITCH = 24   // the lattice, in pixels

// The loose blocks that step about, each within one cell to its right and one below
export const drifts = i => i % 4 === 1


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

const snap = value => Math.round(value / PITCH) * PITCH


function cells(drawing) {
  /** A text drawing's marks: `.` and spaces are empty, `*` is in the accent, all else is ink. */
  const rows = String(drawing || MARK).split('\n').filter(row => row.trim())
  const marks = rows.flatMap((row, y) => [...row].map((c, x) => /[.\s]/.test(c) ? null : { x, y, hot: c === '*' ? 1 : 0 }).filter(Boolean))
  return { marks, across: Math.max(...rows.map(row => row.trimEnd().length)), down: rows.length }
}


function named(scene) {
  /** The names a scene says, in order: a map of places, or a list. */
  return Array.isArray(scene.nodes) ? scene.nodes.map(String) : Object.keys(scene.nodes || {})
}


/** Each shape: what it needs (`check` returns a problem, or nothing) and where it puts the blocks. */
const SHAPES = {
  loose: { place: loose },
  model: {
    place: model,
    check(scene) {
      const names = named(scene)
      if (!names.length || Array.isArray(scene.nodes)) return "needs 'nodes', each a name and its [column, row]"
      const bad = names.find(name => !(Array.isArray(scene.nodes[name]) && scene.nodes[name].length === 2 && scene.nodes[name].every(Number.isFinite)))
      if (bad) return `node '${bad}' needs a [column, row]`
      for (const edge of scene.edges || []) {
        const ends = EDGE.exec(edge)
        if (!ends) return `edge '${edge}' should read 'From -> To'`
        const lost = [ends[1], ends[2]].find(name => !names.includes(name))
        if (lost) return `edge '${edge}' names no node '${lost}'`
      }
    },
  },
  slide: {
    place: slide,
    check(scene) {
      const names = named(scene)
      if (names.length < 1 || names.length > 4) return "needs 1 to 4 'nodes'"
      if (scene.mark && !names.includes(scene.mark)) return `marks no node '${scene.mark}'`
    },
  },
  page: { place: page },
  grid: { place: grid },
  pixels: { place: pixels },
}


export function plan(sections, asked) {
  /** The scenes checked, with how many blocks they take and which block wears each name. A problem
   *  names its section, and fails the build. */
  const names = []
  let count = Number.isInteger(asked) && asked > 0 ? asked : 48
  for (const scene of sections) {
    const place = `the section '${scene.title}'`
    const shape = SHAPES[scene.shape]
    if (!shape) throw new Error(`${place}: unknown shape '${scene.shape}' (valid: ${Object.keys(SHAPES).join(', ')})`)
    const problem = shape.check?.(scene)
    if (problem) throw new Error(`${place}: shape ${scene.shape} ${problem}`)
    for (const name of named(scene)) if (!names.includes(name)) names.push(name)
    if (scene.shape === 'pixels') count = Math.max(count, cells(scene.pixels).marks.length)
  }
  count = Math.max(count, names.length * 3)
  if (count > 400) throw new Error(`the home page's scenes take ${count} blocks; 400 is the most`)
  return { scenes: sections, count, names }
}


export function formations({ scenes, count, names }, width, height, alone = false) {
  /** Every scene's formation on a stage of this size, in the middle of it where it stands `alone`, without words. */
  const at = Object.fromEntries(names.map((name, i) => [name, i]))
  return scenes.map(scene => {
    const own = named(scene).map(name => at[name])
    const rest = Array.from({ length: count }, (_, i) => i).filter(i => !own.includes(i))
    const formation = SHAPES[scene.shape].place({ scene, count, at, own, rest, width, height, alone, room: room(width, height, alone) })
    // A block a shape has no use for waits, unseen, in the middle of the drawing
    const { x, y } = room(width, height, alone)
    for (let i = 0; i < count; i++) formation.blocks[i] ??= { x, y, w: 4, h: 4, tone: 0, hot: 0, fade: 0 }
    return formation
  })
}


function room(width, height, alone) {
  /** The part of the stage the drawings use: beside the words, or above them on an upright one. */
  if (alone) return { x: width / 2, y: height / 2, w: Math.min(width - 48, 640), h: height * .8 }
  if (width < 900) {
    const w = Math.min(width - 40, 560)
    return { x: width / 2, y: height * .25, w, h: Math.min(height * .37, w * .9) }
  }
  const w = Math.min(width * .5, 760)
  return { x: width * .71, y: height * .5, w, h: Math.min(height * .72, w * .82) }
}


function loose({ count, width, height, alone }) {
  /** Memory before it means anything: blocks on the lattice in runs, thinning toward the words. */
  const next = random(7)
  const upright = width < 900
  const across = Math.floor(width / PITCH)
  const down = Math.floor(height / PITCH)
  const taken = new Set()
  const blocks = []
  const free = (x, y, w, h) => {
    if (x < 1 || y < 1 || x + w > across || y + h > down) return false
    const words = !alone && (upright ? y + h > down * .36 : x < across * .56)
    if (words) return false
    for (let i = -1; i <= w; i++) for (let j = 0; j < h; j++) if (taken.has(`${x + i},${y + j}`)) return false
    return true
  }
  for (let n = 0; blocks.length < count && n < 6000; n++) {
    // Rows of the lattice are busy or quiet, and the far side is fuller than the near one
    const y = Math.floor(next() * down)
    const x = Math.floor((1 - next() ** 1.7 * (upright ? 1 : .46)) * across)
    if (Math.sin(y * 2.4) + Math.sin(y * .9 + 1) < next() * 1.7 - .9) continue
    const big = blocks.length < (width < 600 ? 2 : 6)
    const w = big ? 3 + Math.floor(next() * 3) : next() < .3 ? 2 : 1
    const h = big ? 2 : 1
    const spare = drifts(blocks.length) ? 1 : 0
    if (!free(x, y, w + spare, h + spare)) continue
    for (let i = 0; i < w + spare; i++) for (let j = 0; j < h + spare; j++) taken.add(`${x + i},${y + j}`)
    const hot = blocks.length % 13 === 8 ? 1 : 0
    blocks.push({
      x: (x + w / 2) * PITCH, y: (y + h / 2) * PITCH, w: w * PITCH - 4, h: h * PITCH - 4,
      tone: hot ? 1 : big ? 0 : [.1, .22, .45, .8][Math.floor(next() ** 1.6 * 4)], hot, fade: 1,
    })
  }
  // Traces between blocks near each other in the order they were laid
  const edges = []
  for (let i = 0; i < blocks.length; i++) {
    const near = blocks.map((b, j) => [Math.hypot(b.x - blocks[i].x, b.y - blocks[i].y), j])
      .filter(([far, j]) => j > i && far > PITCH * 3 && far < PITCH * 9).sort((a, b) => a[0] - b[0])[0]
    if (near && i % 3 === 0) edges.push({ from: i, to: near[1], faint: true })
  }
  return { blocks, edges, frames: [] }
}


function model({ scene, at, own, rest, room: { x, y, w, h } }) {
  /** Named cards by column and row, their parts along the foot of each. */
  const spots = named(scene).map(name => scene.nodes[name])
  const span = axis => {
    const all = spots.map(spot => spot[axis])
    return [Math.min(...all), Math.max(1, Math.max(...all) - Math.min(...all))]
  }
  const [left, across] = span(0)
  const [top, down] = span(1)
  const cw = Math.min(w / (across + 1) * .76, 220)
  const ch = Math.max(42, Math.min(h / (down + 1) * .6, cw * .56))
  const blocks = []
  own.forEach((index, i) => {
    blocks[index] = {
      x: Math.round(x + ((spots[i][0] - left) / across - .5) * (w - cw)),
      y: Math.round(y + ((spots[i][1] - top) / down - .5) * (h - ch)),
      w: cw, h: ch, tone: 0, hot: scene.mark === named(scene)[i] ? 1 : 0, fade: 1, name: named(scene)[i],
    }
  })
  const part = Math.max(5, Math.round(ch * .13))
  const fits = Math.floor((cw - 24) / (part * 1.6))
  rest.forEach((index, k) => {
    const owner = blocks[own[k % own.length]]
    const place = Math.floor(k / own.length)
    if (place >= fits) return
    blocks[index] = {
      x: owner.x - cw / 2 + 14 + part / 2 + place * part * 1.6, y: owner.y + ch / 2 - 11 - part / 2,
      w: part, h: part, tone: [.75, .4, .2][(k * 7 + place) % 3], hot: 0, fade: 1,
    }
  })
  const edges = (scene.edges || []).map(edge => {
    const [, from, to] = EDGE.exec(edge)
    return { from: at[from], to: at[to], flow: true }
  })
  return { blocks, edges, frames: [] }
}


function slide({ scene, own, rest, room: { x, y, w, h } }) {
  /** Up to four cards on a stage with their line of text, and the slides to come in a strip. */
  const sh = Math.min(h * .74, w * .58)
  const top = y - sh * .635
  const middle = top + sh * .46
  const names = named(scene)
  const step = w / own.length
  const cw = Math.min(step * .72, w * .235)
  const ch = Math.max(40, sh * .24)
  const blocks = []
  own.forEach((index, i) => {
    const hot = scene.mark === names[i] ? 1 : 0
    blocks[index] = { x: x + (i - (own.length - 1) / 2) * Math.min(step, w * .32), y: middle, w: cw, h: ch, tone: 0, hot, fade: 1, name: names[i] }
  })
  const queue = [...rest]
  const thumb = { y: top + sh * 1.15, w: w * .19, h: sh * .2 }
  for (let i = 0; i < 4 && queue.length; i++) {
    blocks[queue.shift()] = { x: x + (i - 1.5) * w * .27, y: thumb.y, w: thumb.w, h: thumb.h, tone: 0, hot: 0, fade: 1 }
  }
  // The line under the drawing, in words
  const words = [5, 3, 7, 4, 6, 2, 5, 8, 4]
  const unit = w * .012
  let along = x - (words.reduce((a, b) => a + b + 1.2, -1.2) * unit) / 2
  for (const word of words) {
    if (!queue.length) break
    blocks[queue.shift()] = { x: along + word * unit / 2, y: top + sh * .84, w: word * unit, h: 4, tone: .55, hot: 0, fade: 1 }
    along += (word + 1.2) * unit
  }
  // And small drawings in the strip's slides
  const size = Math.round(thumb.w * .12)
  queue.slice(0, 32).forEach((index, n) => {
    const spot = Math.floor(n / 4)
    blocks[index] = {
      x: x + (n % 4 - 1.5) * w * .27 + (spot % 4 - 1.5) * size * 1.6, y: thumb.y + (Math.floor(spot / 4) - .5) * size * 1.6,
      w: size, h: size, tone: [.2, .4, .7][(n * 5 + spot) % 3], hot: 0, fade: 1,
    }
  })
  const edges = own.slice(1).map((to, i) => ({ from: own[i], to, flow: true }))
  return { blocks, edges, frames: [{ x, y: top + sh / 2, w, h: sh }] }
}


function page({ count, room: { x, y, w, h } }) {
  /** A site's page: its bar, sidebar, title, text round a figure, and contents. */
  const ph = Math.min(h, w * .8)
  const left = x - w / 2
  const top = y - ph / 2
  const line = Math.max(3, Math.round(ph * .013))
  const box = (bx, by, bw, bh, more) => ({ x: left + (bx + bw / 2) * w, y: top + (by + bh / 2) * ph, w: bw * w, h: bh * ph, tone: 0, hot: 0, fade: 1, ...more })
  const text = (bx, by, bw, more) => ({ x: left + (bx + bw / 2) * w, y: top + by * ph, w: bw * w, h: line, tone: .45, hot: 0, fade: 1, ...more })
  const widths = [.46, .44, .4, .46, .3]
  const blocks = [
    box(.27, .16, .34, .06, { tone: 1 }),                    // the title
    box(.27, .43, .46, .27),                                 // the figure, and the drawing in it
    box(.33, .52, .09, .09, { tone: .25 }), box(.455, .52, .09, .09, { tone: 1, hot: 1 }), box(.58, .52, .09, .09, { tone: .25 }),
    box(.03, .035, .035, .045, { tone: 1 }),                 // the site's mark, and its search
    box(.8, .035, .17, .045),
    ...widths.map((wide, i) => text(.27, .29 + i * .027, wide)),
    ...widths.map((_, i) => text(.27, .76 + i * .032, widths[4 - i])),
    ...Array.from({ length: 11 }, (_, i) => {
      const inset = [0, 1, 1, 1, 0, 1, 1, 0, 0, 1, 1][i] * .025
      return text(.03 + inset, .165 + i * .062, .15 - inset - (i * 7 % 3) * .015, i === 2 ? { hot: 1, tone: 1 } : {})
    }),
    ...Array.from({ length: 7 }, (_, i) => text(.8, .165 + i * .05, .15 - (i * 5 % 4) * .02, i === 1 ? { hot: 1, tone: 1 } : { tone: .3 })),
    ...Array.from({ length: 5 }, (_, i) => box(.27 + i * .066, .242, .05, .022)),
  ].slice(0, count)
  return {
    blocks, edges: [],
    frames: [{ x, y, w, h: ph, rules: [{ x: left, y: top + .11 * ph, w, h: 1 }, { x: left + .22 * w, y: top + .11 * ph, w: 1, h: ph * .89 }] }],
  }
}


function grid({ scene, count, room: { x, y, w, h } }) {
  /** One block repeated, each joined to its neighbours, answering them in turn. */
  const cols = Math.max(2, Math.min(scene.columns || Math.round(Math.sqrt(count * w / h)), count))
  const rows = Math.ceil(count / cols)
  const step = Math.min(w / cols, h / rows)
  const blocks = []
  const edges = []
  for (let i = 0; i < count; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    blocks.push({
      x: Math.round(x + (col - (cols - 1) / 2) * step), y: Math.round(y + (row - (rows - 1) / 2) * step),
      w: step * .46, h: step * .46, tone: .12, hot: 0, fade: 1, wave: 1, beat: Math.hypot(col - cols * .3, row - rows * .5),
    })
    if (col < cols - 1 && i + 1 < count) edges.push({ from: i, to: i + 1 })
    if (i + cols < count) edges.push({ from: i, to: i + cols })
  }
  return { blocks, edges, frames: [] }
}


function pixels({ scene, count, room: { x, y, w, h } }) {
  /** A drawing in text, one block a mark. */
  const { marks, across, down } = cells(scene.pixels)
  const step = Math.floor(Math.min(w / (across + 2), h / (down + 2)))
  // Steps through the marks out of order, so neighbours come from all over
  const order = marks.map((mark, i) => [random(i + 3)(), mark]).sort((a, b) => a[0] - b[0]).map(([, mark]) => mark)
  const blocks = order.slice(0, count).map(mark => ({
    x: Math.round(x + (mark.x - (across - 1) / 2) * step), y: Math.round(y + (mark.y - (down - 1) / 2) * step),
    w: step - 3, h: step - 3, tone: 1, hot: mark.hot, fade: 1,
  }))
  return { blocks, edges: [], frames: scene.frame === false ? [] : [{ x, y, w: (across + 2) * step, h: (down + 2) * step }] }
}
