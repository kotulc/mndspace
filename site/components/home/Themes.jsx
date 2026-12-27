/** The suite's four themes as buttons; the one picked spreads over the page from its button. */
import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useTheme } from 'next-themes'
import config from '@mndsite/config'
import css from './home.module.css'

const THEMES = { light: 'Light', dark: 'Dark', modern: 'Modern', neo: 'Neo' }

// Only while a theme spreads: mndmap's players run view transitions of their own
const STILL = `html.home-theming::view-transition-old(root), html.home-theming::view-transition-new(root) {
  animation: none; mix-blend-mode: normal; }`


// A swatch shows its theme whatever the page's: theme.css's values, then what the site sets
const { tokens, hue, saturation } = config.theme
const HUE = typeof hue === 'object' ? hue : { light: hue, dark: hue }
const LOOKS = {
  light: { ground: '#fff', ink: '#111827', accent: `hsl(${HUE.light} ${saturation}% 42%)` },
  dark: { ground: '#111', ink: '#ededed', accent: `hsl(${HUE.dark} ${saturation}% 60%)` },
  modern: { ground: 'oklch(.225 .0225 245)', ink: 'oklch(.945 .04 245)', accent: 'oklch(.86 .13 230)' },
  neo: { ground: 'oklch(.145 .015 160)', ink: 'oklch(.88 .05 160)', accent: 'oklch(.8 .19 150)' },
}


function swatch(name) {
  const look = { ...LOOKS[name], ...tokens?.all, ...tokens?.[name] }
  return { '--g': look.ground, '--k': look.ink, '--a': look.accent }
}


export default function Themes({ label }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  async function pick(event, name) {
    const root = document.documentElement
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || calm || name === theme) return setTheme(name)

    const box = event.currentTarget.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    root.classList.add('home-theming')
    const change = document.startViewTransition(async () => {
      flushSync(() => setTheme(name))
      root.dataset.theme = name
      await null   // the page's own observer sets its dark class
    })
    try {
      await change.ready
      root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.3, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' })
      await change.finished
    } catch { /* skipped, as by a second pick: the theme is set all the same */ }
    root.classList.remove('home-theming')
  }

  return (
    <div className={css.themes} role="group" aria-label="Theme">
      {label && <p>{label}</p>}
      <style dangerouslySetInnerHTML={{ __html: STILL }} />
      {Object.entries(THEMES).map(([name, label]) => (
        <button key={name} type="button" data-swatch={name} aria-pressed={mounted && theme === name}
          onClick={event => pick(event, name)}>
          <span className={css.swatch} style={swatch(name)} aria-hidden="true"><i /><i /><i /></span>
          {label}
        </button>
      ))}
    </div>
  )
}
