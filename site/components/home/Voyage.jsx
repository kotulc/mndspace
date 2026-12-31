/**
 * The home page's stage: one set of blocks, drawn on a canvas that stays put while the words
 * scroll past, taking each scene's shape as its words reach the middle of the window
 * (`formations.js`). Blocks keep to a lattice and move along it, one axis and then the other. The
 * colours are the suite's tokens, so the drawing follows the theme.
 *
 * Children are the scenes' words, in the order of `scenes`. The drawing is decoration: everything
 * it says, the words say. It rests off screen, in a hidden tab, when paused, and for a reader who
 * asks for less motion (shapes then change at once and nothing moves by itself).
 *
 * With `at`, a scene's place in `scenes`, it is a drawing alone that fills its holder, and goes to that scene.
 */
import { Children, useEffect, useMemo, useRef, useState } from 'react'
import { PITCH, drifts, formations, plan } from './formations'
import css from './home.module.css'

// The tokens a drawing needs, by the name used here
const TOKENS = {
  ground: '--mnd-ground', ink: '--mnd-ink', dim: '--mnd-dim', line: '--mnd-line', stroke: '--mnd-stroke',
  fill: '--mnd-raised', accent: '--mnd-accent',
  id1: '--mnd-id-1', id2: '--mnd-id-2', id3: '--mnd-id-3', id4: '--mnd-id-4',
}

// Of the way between two steps, how much is spent still in each
const HOLD = .3

const mix = (a, b, t) => a + (b - a) * t
const clamp = t => Math.max(0, Math.min(1, t))
const ease = t => 1 - (1 - t) ** 4
const smooth = t => t * t * (3 - 2 * t)

// What a block carries from one shape to the next
const CARRIED = ['x', 'y', 'w', 'h', 'tone', 'hot', 'fade', 'wave', 'beat']


function palette(host) {
  /** The tokens as colours a canvas takes: derived ones are only worked out on an element. */
  const probe = host.appendChild(document.createElement('i'))
  const colours = {}
  for (const [name, token] of Object.entries(TOKENS)) {
    probe.style.color = `var(${token})`
    colours[name] = getComputedStyle(probe).color
  }
  probe.style.font = '600 13px var(--mnd-mono)'
  colours.font = getComputedStyle(probe).fontFamily
  probe.remove()
  return colours
}


function reached(steps) {
  /** How far the reader is, in steps: 1.5 is halfway from the second's words to the third's. */
  // On an upright window the words sit under the drawing, so their place is lower
  const middle = window.innerHeight * (window.innerWidth < 900 ? .72 : .5)
  const centres = steps.map(step => {
    const box = step.firstElementChild.getBoundingClientRect()
    return box.top + box.height / 2
  })
  if (centres[0] >= middle) return 0
  for (let i = 1; i < centres.length; i++) {
    if (centres[i] >= middle) return i - (centres[i] - middle) / (centres[i] - centres[i - 1])
  }
  return centres.length - 1
}


function reach(ctx, points) {
  /** A line through these points. */
  ctx.beginPath()
  ctx.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
  ctx.stroke()
}


function along(points, t) {
  /** The place `t` of the way (0 to 1) along a line of points. */
  const parts = []
  for (let i = 2; i < points.length; i += 2) parts.push(Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]))
  let left = t * parts.reduce((a, b) => a + b, 0)
  for (const [i, part] of parts.entries()) {
    if (left <= part || i === parts.length - 1) {
      const u = part ? Math.min(left / part, 1) : 0
      return [mix(points[i * 2], points[i * 2 + 2], u), mix(points[i * 2 + 1], points[i * 2 + 3], u)]
    }
    left -= part
  }
}


export default function Voyage({ scenes, options = {}, at: held, children }) {
  const { blocks: asked, palette: paint = 'accent', drift = true, lattice = true } = options
  const cast = useMemo(() => plan(scenes, asked), [scenes, asked])
  const host = useRef(null)
  const canvas = useRef(null)
  const still = useRef(false)
  const wake = useRef(() => {})
  const alone = held !== undefined
  const goal_at = useRef(held)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    still.current = paused
    wake.current()
  }, [paused])

  useEffect(() => {
    goal_at.current = held
    wake.current()
  }, [held])

  useEffect(() => {
    const surface = canvas.current
    const ctx = surface.getContext('2d')
    const steps = [...host.current.querySelectorAll('[data-step]')]
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: -1e4, y: -1e4 }
    let places = []
    let colours = palette(host.current)
    let width = 0
    let height = 0
    const where = () => alone ? goal_at.current : reached(steps)
    let at = where()
    let clock = 0
    let last = 0
    let frame = 0
    let seen = true

    function size() {
      const box = surface.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = box.width
      height = box.height
      surface.width = Math.round(width * ratio)
      surface.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      places = formations(cast, width, height, alone)
      wake.current()
    }

    function block(i, from, to, share) {
      /** Block `i` on its way between two shapes: each leaves in its turn, along one axis and then
       *  the other. */
      const a = places[from].blocks[i]
      const b = places[to].blocks[i]
      const t = clamp((share - (i * 29 % cast.count) / cast.count * .4) / .6)
      const out = {}
      for (const key of CARRIED) out[key] = mix(a[key] || 0, b[key] || 0, smooth(t))
      const first = ease(clamp(t / .55))
      const second = ease(clamp((t - .45) / .55))
      out.x = mix(a.x, b.x, i % 2 ? first : second)
      out.y = mix(a.y, b.y, i % 2 ? second : first)
      // The name of the shape it is nearer to, shown once it is nearly there
      const near = t < .5 ? a : b
      out.name = near.name
      out.said = near.name ? clamp(Math.abs(t - .5) * 6 - 2) : 0

      // Loose blocks step a cell now and then, round a small square and home again
      const free = scenes[from].shape === 'loose' ? 1 - smooth(t) : scenes[to].shape === 'loose' ? smooth(t) : 0
      if (free && drift && drifts(i)) {
        const beat = clock / 1400 + i * .37
        const corner = Math.floor(beat) % 4
        const step = ease(clamp((beat % 1) * 5))
        const [x, y] = [[step, 0], [1, step], [1 - step, 1], [0, 1 - step]][corner]
        out.x += x * PITCH * free
        out.y += y * PITCH * free
      }
      out.x = Math.round(out.x)
      out.y = Math.round(out.y)
      return out
    }

    function draw_lattice() {
      /** Small crosses at every fourth crossing, and the cells round the pointer lit in steps. */
      ctx.fillStyle = colours.line
      ctx.globalAlpha = 1
      for (let x = PITCH * 2; x < width; x += PITCH * 4) {
        for (let y = PITCH * 2; y < height; y += PITCH * 4) {
          ctx.fillRect(x - 3, y, 7, 1)
          ctx.fillRect(x, y - 3, 1, 7)
        }
      }
      ctx.fillStyle = colours.accent
      const [px, py] = [Math.floor(pointer.x / PITCH), Math.floor(pointer.y / PITCH)]
      for (let i = -3; i <= 3; i++) {
        for (let j = -3; j <= 3; j++) {
          const lit = 4 - Math.abs(i) - Math.abs(j)
          if (lit <= 0) continue
          ctx.globalAlpha = lit * .045
          ctx.fillRect((px + i) * PITCH + 1, (py + j) * PITCH + 1, PITCH - 2, PITCH - 2)
        }
      }
    }

    function draw_frames(formation, shown) {
      for (const f of formation.frames) {
        const x = Math.round(f.x - f.w / 2) + .5
        const y = Math.round(f.y - f.h / 2) + .5
        ctx.globalAlpha = shown
        ctx.fillStyle = colours.ground
        ctx.fillRect(x, y, f.w, f.h)
        ctx.strokeStyle = colours.stroke
        ctx.lineWidth = 1
        ctx.strokeRect(x, y, Math.round(f.w), Math.round(f.h))
        ctx.fillStyle = colours.line
        for (const rule of f.rules || []) ctx.fillRect(Math.round(rule.x), Math.round(rule.y), Math.max(1, rule.w), Math.max(1, rule.h))
      }
    }

    function draw_edges(formation, blocks, shown) {
      ctx.lineWidth = 1
      const flows = formation.edges.filter(edge => edge.flow)
      for (const edge of formation.edges) {
        const a = blocks[edge.from]
        const b = blocks[edge.to]
        // Side to side, or top to bottom, whichever way the two lie; one square corner each way
        const across = Math.abs(b.x - a.x) > Math.abs(b.y - a.y)
        const sx = across ? Math.sign(b.x - a.x) : 0
        const sy = across ? 0 : Math.sign(b.y - a.y)
        const gap = edge.flow ? 4 : 0
        const [x1, y1] = [a.x + sx * a.w / 2, a.y + sy * a.h / 2].map(v => Math.round(v) + .5)
        const [x2, y2] = [b.x - sx * (b.w / 2 + gap), b.y - sy * (b.h / 2 + gap)].map(v => Math.round(v) + .5)
        const mx = Math.round((x1 + x2) / 2) + .5
        const my = Math.round((y1 + y2) / 2) + .5
        const line = across ? [x1, y1, mx, y1, mx, y2, x2, y2] : [x1, y1, x1, my, x2, my, x2, y2]
        ctx.globalAlpha = shown
        ctx.strokeStyle = edge.faint ? colours.line : colours.stroke
        reach(ctx, line)
        if (!edge.flow) continue

        ctx.fillStyle = colours.dim
        ctx.beginPath()
        ctx.moveTo(x2 + sx * 4, y2 + sy * 4)
        ctx.lineTo(x2 - sx * 4 + sy * 4, y2 - sy * 4 + sx * 4)
        ctx.lineTo(x2 - sx * 4 - sy * 4, y2 - sy * 4 - sx * 4)
        ctx.fill()

        // One datum, handed along the relations in turn
        const t = clock / 900 % flows.length - flows.indexOf(edge)
        if (t < 0 || t > 1) continue
        const [x, y] = along(line, t)
        ctx.fillStyle = colours.accent
        ctx.fillRect(Math.round(x) - 4, Math.round(y) - 4, 8, 8)
      }
    }

    function draw_block(b, i) {
      const { w, h } = b
      const x = Math.round(b.x - w / 2)
      const y = Math.round(b.y - h / 2)
      let { tone, hot } = b
      if (b.wave > .02) {
        // A wave in four steps: each block answers its neighbours a moment later
        const wave = Math.max(0, Math.sin(clock * .0018 - b.beat * .9)) ** 2
        const level = Math.round(wave * 4) / 4 * b.wave
        tone += level * .88
        hot = Math.max(hot, level === 1 ? 1 : 0)
      }
      const hue = paint === 'identity' ? colours[`id${i % 4 + 1}`] : colours.accent
      ctx.globalAlpha = b.fade
      ctx.fillStyle = colours.fill
      ctx.fillRect(x, y, w, h)
      const ink = paint === 'identity' ? 0 : 1 - hot
      if (tone && ink) {
        ctx.globalAlpha = b.fade * tone * ink * .92
        ctx.fillStyle = colours.ink
        ctx.fillRect(x, y, w, h)
      }
      if (tone && ink < 1) {
        ctx.globalAlpha = b.fade * tone * (1 - ink)
        ctx.fillStyle = hue
        ctx.fillRect(x, y, w, h)
      }
      if (h > 9 && tone < .3) {
        ctx.globalAlpha = b.fade
        ctx.strokeStyle = b.name && hot > .5 ? hue : colours.stroke
        ctx.lineWidth = 1
        ctx.strokeRect(x + .5, y + .5, Math.round(w) - 1, Math.round(h) - 1)
      }
      if (b.said) {
        // A card: a bar down its left edge, its name in the suite's mono
        const small = w < 110
        ctx.globalAlpha = b.fade * b.said
        ctx.fillStyle = hot > .5 || paint === 'identity' ? hue : colours.dim
        ctx.fillRect(x, y, 3, h)
        ctx.fillStyle = colours.ink
        ctx.font = `600 ${small ? 10.5 : 13}px ${colours.font}`
        ctx.textBaseline = 'middle'
        ctx.fillText(b.name, x + (small ? 9 : 14), y + h * (h > 60 ? .34 : .4), w - (small ? 13 : 22))
      }
    }

    function draw(now) {
      frame = 0
      const calm = reduced.matches || still.current
      const lapse = Math.min(now - last, 50)
      last = now
      if (!calm) clock += lapse
      const goal = where()
      at = calm ? (reduced.matches ? Math.round(goal) : goal) : at + (goal - at) * (1 - Math.exp(-lapse / (alone ? 260 : 110)))
      if (Math.abs(goal - at) < .0005) at = goal

      const from = Math.max(0, Math.min(Math.floor(at), places.length - 2))
      const to = Math.min(from + 1, places.length - 1)
      const share = clamp((at - from - HOLD) / (1 - 2 * HOLD))
      ctx.clearRect(0, 0, width, height)
      if (lattice) draw_lattice()
      const blocks = Array.from({ length: cast.count }, (_, i) => block(i, from, to, share))
      const leaving = clamp(1 - share * 4)
      const arriving = clamp(share * 4 - 3)
      if (leaving) draw_frames(places[from], leaving)
      if (arriving) draw_frames(places[to], arriving)
      if (leaving) draw_edges(places[from], blocks, leaving)
      if (arriving) draw_edges(places[to], blocks, arriving)
      // Large blocks first: small ones are their parts, and sit on them
      blocks.map((b, i) => [b, i]).sort(([a], [b]) => b.w * b.h - a.w * a.h).forEach(([b, i]) => { if (b.fade > .01) draw_block(b, i) })
      if (!calm) wake.current()
    }

    wake.current = () => {
      if (!frame && places.length && seen && !document.hidden) frame = requestAnimationFrame(draw)
    }
    const nudge = () => wake.current()
    const point = event => {
      if (event.pointerType !== 'mouse') return
      const box = surface.getBoundingClientRect()
      pointer.x = event.clientX - box.left
      pointer.y = event.clientY - box.top
    }

    const resized = new ResizeObserver(size)
    resized.observe(surface)
    const visible = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; nudge() })
    visible.observe(surface)
    const themed = new MutationObserver(() => { colours = palette(host.current); nudge() })
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    window.addEventListener('scroll', nudge, { passive: true })
    window.addEventListener('pointermove', point, { passive: true })
    document.addEventListener('visibilitychange', nudge)
    reduced.addEventListener('change', nudge)
    return () => {
      cancelAnimationFrame(frame)
      wake.current = () => {}
      resized.disconnect()
      visible.disconnect()
      themed.disconnect()
      window.removeEventListener('scroll', nudge)
      window.removeEventListener('pointermove', point)
      document.removeEventListener('visibilitychange', nudge)
      reduced.removeEventListener('change', nudge)
    }
  }, [cast, scenes, paint, drift, lattice])

  return (
    <div ref={host} className={`${css.voyage} ${alone ? css.alone : ''}`}>
      <div className={css.stage}>
        <canvas ref={canvas} aria-hidden="true" />
        <button type="button" className={`mnd-tool ${css.pause}`} aria-pressed={paused}
          aria-label="Pause the animation" title={paused ? 'Resume the animation' : 'Pause the animation'}
          onClick={() => setPaused(!paused)}>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 3h3v10H4zM9 3h3v10H9z" />}
          </svg>
        </button>
      </div>
      {!alone && <div className={css.steps}>
        {Children.map(children, step => <section data-step="" className={css.step}>{step}</section>)}
      </div>}
    </div>
  )
}
