/**
 * A page of the tour: each `##` between its tags is a step, and one shows at a time. What a step's code says is
 * what is shown over it, read from that code, so an example is never apart from its picture. `show` says how:
 *
 *   slides   a step's Markdown, played as a deck
 *   cards    the system cards of `cards` (a Markdown file), with the files a step gives in place of theirs,
 *            each fence named by `filename` (look.yaml, relations.md), drawn as the fence named `cards` says
 *   scenes   each step's YAML as an illustration of the front page, one becoming the next
 *   tokens   the theme's tokens in a step's YAML, worn by the page while the step is open
 *   app      the diagram explorer, at the address a step gives
 *
 * Without `show`, a step shows what it holds: a block with `source` after its kind, or a component.
 */
import { Children, isValidElement, useEffect, useMemo, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { load } from 'js-yaml'
import Scenes from '@mndsite/scenes'
import css from './tour.module.css'

// The player and what reads cards load after the page, in the browser alone
const Played = dynamic(() => import('./Played'), { ssr: false })
const Worn = dynamic(() => import('./Worn'), { ssr: false })
const Explorer = dynamic(() => import('./Explorer'), { ssr: false })


function text_of(node) {
  /** The text in an element, as it was written. */
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(text_of).join('')
  return isValidElement(node) ? text_of(node.props.children) : ''
}

function steps_of(children) {
  /** The steps, each from its heading to the next, with the code it holds. */
  const all = Children.toArray(children)
  const heading = all.find(node => isValidElement(node) && typeof node.props.id === 'string')?.type
  const steps = []
  for (const node of all) {
    if (isValidElement(node) && node.type === heading) steps.push({ id: node.props.id, name: text_of(node.props.children), held: [], code: [] })
    if (!steps.length) continue
    const step = steps.at(-1)
    step.held.push(node)
    const code = isValidElement(node) && Children.toArray(node.props.children).find(kid => isValidElement(kid) && kid.props['data-language'])
    if (code) step.code.push({ name: node.props.filename, text: text_of(code) })
  }
  return steps
}


function Live({ show, step, at, steps, cards }) {
  const scenes = useMemo(() => show === 'scenes' ? steps.map(s => ({ ...load(s.code[0].text), title: s.name })) : null, [show])
  if (show === 'scenes') return <Scenes scenes={scenes} at={at} look="lines" />
  if (show === 'tokens') return <Worn text={step.code[0]?.text ?? ''} />
  if (show === 'app') return <Explorer at={step.code[0].text.trim()} />
  return <Played key={step.id} step={step} cards={show === 'cards' ? cards : undefined} />
}


export default function Tour({ show, cards, children }) {
  const steps = useMemo(() => steps_of(children), [children])
  const [at, setAt] = useState(0)
  const top = useRef(null)

  // A step has an address: the sidebar, a search result or a link opens it
  useEffect(() => {
    const follow = () => {
      const i = steps.findIndex(s => s.id === decodeURIComponent(window.location.hash.slice(1)))
      if (i < 0) return
      setAt(i)
      requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }))
    }
    follow()
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])

  // The sidebar marks the section being read by where the shown headings stand
  useEffect(() => { window.dispatchEvent(new Event('scroll')) }, [at])

  const go = i => {
    setAt(i)
    window.history.replaceState(window.history.state, '', `#${steps[i].id}`)
  }

  return (
    <section ref={top} className={css.tour} aria-label="Steps">
      <div className={css.bar}>
        <div className={css.names}>
          {steps.map((s, i) => <button key={s.id} type="button" aria-pressed={i === at} onClick={() => go(i)}>{s.name}</button>)}
        </div>
        <div className={css.turn}>
          <button type="button" aria-label="The step before" disabled={!at} onClick={() => go(at - 1)}>←</button>
          <span aria-live="polite">{at + 1} / {steps.length}</span>
          <button type="button" aria-label="The next step" disabled={at === steps.length - 1} onClick={() => go(at + 1)}>→</button>
        </div>
      </div>
      {show && <div className={css.live} data-show={show}><Live show={show} step={steps[at]} at={at} steps={steps} cards={cards} /></div>}
      {/* What a step shows by itself starts when it is opened */}
      {steps.map((s, i) => <div key={s.id} className={css.step} hidden={i !== at}>{show || i === at ? s.held : s.held[0]}</div>)}
    </section>
  )
}
