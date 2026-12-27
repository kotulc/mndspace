/**
 * The home page, drawn from Markdown (docs/index.md and docs/_parts/). mndsite hands over each `##`
 * section's words as a child and its settings in `sections`. A section with a `shape` is a scene of
 * the moving stage; scenes that follow each other share one. Any other is a band, its `kind` naming
 * what goes under its words. To add a kind, add it to KINDS.
 */
import { Children, cloneElement, isValidElement } from 'react'
import dynamic from 'next/dynamic'
import Gallery from '../gallery/Gallery'
import Posts from './Posts'
import Themes from './Themes'
import Voyage from './Voyage'
import css from './home.module.css'

// React Flow and the deck's reader load after the page, in the browser alone
const Playground = dynamic(() => import('./Playground'), { ssr: false, loading: () => <div className={css.waiting} /> })

// What a band holds under its words, given its section's settings; `needs` must be set
const KINDS = {
  words: { draw: () => null },
  deck: { needs: ['deck'], draw: section => <Playground src={section.deck} start={section.start} /> },
  gallery: { needs: ['folder'], draw: section => <Gallery folder={section.folder} limit={section.limit} /> },
  posts: { needs: ['folder'], draw: section => <Posts folder={section.folder} limit={section.limit} /> },
  themes: { draw: section => <Themes label={section.label} /> },
}


function lined(words) {
  /** A section's words, with each paragraph that holds nothing but links marked as a row of them. */
  const only_links = nodes => nodes.length > 0 && nodes.every(node =>
    typeof node === 'string' ? !node.trim() : isValidElement(node) && node.props.href)
  return cloneElement(words, {}, Children.map(words.props.children, node =>
    isValidElement(node) && only_links(Children.toArray(node.props.children))
      ? cloneElement(node, { className: css.links }) : node))
}


function band(section) {
  /** What a band holds; a problem names its section, and fails the build. */
  const { kind = 'words', title } = section
  const known = KINDS[kind]
  if (!known) throw new Error(`the section '${title}': unknown kind '${kind}' (valid: ${Object.keys(KINDS).join(', ')})`)
  const missing = (known.needs || []).find(key => section[key] == null)
  if (missing) throw new Error(`the section '${title}': kind ${kind} needs '${missing}'`)
  return known.draw(section)
}


export default function Landing({ page, sections, children }) {
  const words = Children.toArray(children).map(lined)
  const opening = words.findIndex((_, i) => sections[i].title) // the page's own title leads

  // Scenes in a row share one stage
  const runs = []
  sections.forEach((section, i) => {
    const text = <div className={i === opening ? css.hero : css.words}>{words[i]}</div>
    if (!section.shape) runs.push({ section, text: words[i] })
    else if (runs.at(-1)?.scenes) { runs.at(-1).scenes.push(section); runs.at(-1).texts.push(text) }
    else runs.push({ scenes: [section], texts: [text] })
  })

  return (
    <div className={css.home}>
      {runs.map((run, i) => run.scenes
        ? <Voyage key={i} scenes={run.scenes} options={page.stage}>{run.texts}</Voyage>
        : <section key={i} className={css.band}>
            <div className={css.lead}>{run.text}</div>
            {band(run.section)}
          </section>)}
    </div>
  )
}
