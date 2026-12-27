/** The suite's four themes as buttons; the one picked spreads over the page from its button. */
import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { useTheme } from 'next-themes'
import css from './home.module.css'

const THEMES = { light: 'Light', dark: 'Dark', modern: 'Modern', neo: 'Neo' }

// Only while a theme spreads: mndmap's players run view transitions of their own
const STILL = `html.home-theming::view-transition-old(root), html.home-theming::view-transition-new(root) {
  animation: none; mix-blend-mode: normal; }`


export default function Themes() {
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
      <style dangerouslySetInnerHTML={{ __html: STILL }} />
      {Object.entries(THEMES).map(([name, label]) => (
        <button key={name} type="button" data-swatch={name} aria-pressed={mounted && theme === name}
          onClick={event => pick(event, name)}>
          <span className={css.swatch} aria-hidden="true"><i /><i /><i /></span>
          {label}
        </button>
      ))}
    </div>
  )
}
