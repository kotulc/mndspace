/** Theme tokens worn by the whole page while their step is open, with a little of everything they colour. */
import { useEffect } from 'react'
import { load } from 'js-yaml'
import css from './tour.module.css'


export default function Worn({ text }) {
  useEffect(() => {
    const { all = {}, ...themes } = load(text)?.theme?.tokens ?? {}
    const root = document.documentElement
    // A theme's own values over those for all, as in mndsite.yaml; followed as the reader changes theme
    const wear = () => {
      const now = { ...all, ...themes[root.dataset.theme] }
      for (const [name, value] of Object.entries(now)) root.style.setProperty(`--mnd-${name}`, value)
      return () => { for (const name of Object.keys(now)) root.style.removeProperty(`--mnd-${name}`) }
    }
    let off = wear()
    const themed = new MutationObserver(() => { off(); off = wear() })
    themed.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    return () => { themed.disconnect(); off() }
  }, [text])

  return (
    <div className={css.sample}>
      <div className={css.ids}>{[1, 2, 3, 4, 5, 6, 7, 8].map(n => <i key={n} style={{ background: `var(--mnd-id-${n})` }} />)}</div>
      <div className="mnd-card"><strong>A card</strong><p>Quiet text on a surface, and <a href="#">a link</a>.</p><p><span className="mnd-chip">a tag</span></p></div>
      <div className={css.press}><button type="button" className={css.first}>First</button><button type="button">Second</button></div>
    </div>
  )
}
