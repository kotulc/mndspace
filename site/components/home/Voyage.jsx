/**
 * The home page's stage: one set of blocks, drawn on a canvas that stays put while the words
 * scroll past, taking each step's formation as its words reach the middle of the window
 * (`formations.js`). Its colours are the suite's tokens, so it follows the theme.
 *
 * Children are the steps, one per formation, in order. The drawing is decoration: everything it
 * says, the steps say in words. It rests off screen, in a hidden tab, when paused, and for a
 * reader who asks for less motion (formations then change at once and nothing drifts).
 */
import { Children, useEffect, useRef, useState } from 'react'
import { COUNT, NAMES, formations } from './formations'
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
const ease = t => t * t * t * (t * (6 * t - 15) + 10)


function palette(host) {
  /** The tokens as colours a canvas takes: derived ones are only worked out on an element. */
  const probe = host.appendChild(document.createElement('i'))
  const colours = {}
  for (const [name, token] of Object.entries(TOKENS)) {
    probe.style.color = `var(${token})`
    colours[name] = getComputedStyle(probe).color
  }
  probe.style.font = '600 13px var(--mnd-font)'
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


export default function Voyage({ children }) {
  const host = useRef(null)
  const canvas = useRef(null)
  const still = useRef(false)
  const wake = useRef(() => {})
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    still.current = paused
    wake.current()
  }, [paused])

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
    let at = reached(steps)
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
      places = formations(width, height)
      wake.current()
    }

    function block(i, from, to, share) {
      /** Block `i` on its way between two formations: later blocks leave later, along a curve. */
      const a = places[from].blocks[i]
      const b = places[to].blocks[i]
      const t = ease(clamp((share - (i * 29 % COUNT) / COUNT * .4) / .6))
      const out = { t }
      for (const key of ['x', 'y', 'w', 'h', 'r', 'tint', 'fade', 'card', 'unit']) out[key] = mix(a[key] || 0, b[key] || 0, t)
      const bend = Math.sin(t * Math.PI) * .12 * (i % 2 ? 1 : -1)
      out.x += (b.y - a.y) * bend
      out.y -= (b.x - a.x) * bend

      // Loose blocks drift, and make way for the pointer
      const free = (from ? 0 : 1 - t)
      out.x += Math.sin(clock * .00035 + i * 1.7) * 9 * free
      out.y += Math.cos(clock * .00042 + i * 2.3) * 11 * free
      out.turn = Math.sin(clock * .0002 + i) * .35 * free + Math.sin(t * Math.PI) * .5 * (i % 2 ? 1 : -1) * (1 - out.card)
      const dx = out.x - pointer.x
      const dy = out.y - pointer.y
      const near = Math.hypot(dx, dy) || 1
      const push = Math.max(0, 1 - near / 150) ** 2 * mix(12, 70, free)
      out.x += dx / near * push
      out.y += dy / near * push
      return out
    }

    function draw_frames(formation, shown) {
      for (const f of formation.frames) {
        ctx.globalAlpha = shown
        ctx.fillStyle = colours.ground
        ctx.strokeStyle = colours.stroke
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.roundRect(f.x - f.w / 2, f.y - f.h / 2, f.w, f.h, f.r)
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = colours.line
        for (const rule of f.rules || []) ctx.fillRect(rule.x, rule.y, rule.w, rule.h)
      }
    }

    function draw_edges(formation, blocks, shown) {
      ctx.lineWidth = 1.5
      for (const [n, edge] of formation.edges.entries()) {
        const a = blocks[edge.from]
        const b = blocks[edge.to]
        const across = Math.abs(b.x - a.x) > Math.abs(b.y - a.y)
        // From side to side, or top to bottom, whichever way the two lie
        const sx = across ? Math.sign(b.x - a.x) : 0
        const sy = across ? 0 : Math.sign(b.y - a.y)
        const x1 = a.x + sx * (a.w / 2 + 3)
        const y1 = a.y + sy * (a.h / 2 + 3)
        const x2 = b.x - sx * (b.w / 2 + 5)
        const y2 = b.y - sy * (b.h / 2 + 5)
        const mx = (x1 + x2) / 2
        const my = (y1 + y2) / 2
        const c = across ? [mx, y1, mx, y2] : [x1, my, x2, my]
        ctx.globalAlpha = shown
        ctx.strokeStyle = colours.stroke
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.bezierCurveTo(...c, x2, y2)
        ctx.stroke()
        if (!edge.flow) continue

        ctx.fillStyle = colours.stroke
        ctx.beginPath()
        ctx.moveTo(x2 + sx * 3, y2 + sy * 3)
        ctx.lineTo(x2 - sx * 5 + sy * 4, y2 - sy * 5 + sx * 4)
        ctx.lineTo(x2 - sx * 5 - sy * 4, y2 - sy * 5 - sx * 4)
        ctx.fill()

        // One datum, handed along the relations in turn
        const t = clock / 900 % formation.edges.length - n
        if (t < 0 || t > 1) continue
        const u = 1 - t
        const px = u ** 3 * x1 + 3 * u * u * t * c[0] + 3 * u * t * t * c[2] + t ** 3 * x2
        const py = u ** 3 * y1 + 3 * u * u * t * c[1] + 3 * u * t * t * c[3] + t ** 3 * y2
        ctx.fillStyle = colours.accent
        ctx.beginPath()
        ctx.arc(px, py, 4, 0, 7)
        ctx.fill()
      }
    }

    function draw_block(b, i) {
      const hue = colours[`id${i % 4 + 1}`]
      let tint = b.tint
      if (b.unit) {
        // Units light as a wave passes: each one answers its neighbours a moment later
        const wave = Math.sin(clock * .0016 - Math.hypot(i % 8 - 2, Math.floor(i / 8) - 3) * .9)
        tint += Math.max(0, wave) ** 3 * .75 * b.unit
      }
      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.rotate(b.turn)
      ctx.beginPath()
      ctx.roundRect(-b.w / 2, -b.h / 2, b.w, b.h, Math.min(b.r, b.w / 2, b.h / 2))
      ctx.globalAlpha = b.fade
      ctx.fillStyle = b.tint < .05 ? colours.dim : colours.fill
      ctx.fill()
      ctx.globalAlpha = b.fade * clamp(tint)
      ctx.fillStyle = hue
      ctx.fill()
      if (b.card > .02) {
        // The suite's card: a hair of border, its hue down the left edge, its name
        ctx.globalAlpha = b.card
        ctx.strokeStyle = colours.stroke
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.save()
        ctx.clip()
        ctx.fillStyle = hue
        ctx.fillRect(-b.w / 2, -b.h / 2, 3, b.h)
        ctx.fillStyle = colours.ink
        ctx.globalAlpha = clamp(b.card * 3 - 2)
        ctx.font = `600 ${b.w < 110 ? 11 : 14}px ${colours.font}`
        ctx.textBaseline = 'middle'
        ctx.fillText(NAMES[i], -b.w / 2 + (b.w < 110 ? 9 : 14), b.h > 60 ? -b.h * .16 : -4)
        ctx.restore()
      }
      ctx.restore()
    }

    function draw(now) {
      frame = 0
      const calm = reduced.matches || still.current
      const lapse = Math.min(now - last, 50)
      last = now
      if (!calm) clock += lapse
      const goal = reached(steps)
      at = calm ? (reduced.matches ? Math.round(goal) : goal) : at + (goal - at) * (1 - Math.exp(-lapse / 110))
      if (Math.abs(goal - at) < .0005) at = goal

      const from = Math.min(Math.floor(at), places.length - 2)
      const share = clamp((at - from - HOLD) / (1 - 2 * HOLD))
      ctx.clearRect(0, 0, width, height)
      const blocks = Array.from({ length: COUNT }, (_, i) => block(i, from, from + 1, share))
      const leaving = clamp(1 - share * 4)
      const arriving = clamp(share * 4 - 3)
      if (leaving) draw_frames(places[from], leaving)
      if (arriving) draw_frames(places[from + 1], arriving)
      if (leaving) draw_edges(places[from], blocks, leaving)
      if (arriving) draw_edges(places[from + 1], blocks, arriving)
      // Named blocks first: their parts sit on them
      blocks.forEach((b, i) => { if (b.fade > .01) draw_block(b, i) })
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
  }, [])

  return (
    <div ref={host} className={css.voyage}>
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
      <div className={css.steps}>
        {Children.map(children, step => <section data-step="" className={css.step}>{step}</section>)}
      </div>
    </div>
  )
}
