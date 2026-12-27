/** A deck beside its own text: edit the Markdown and mndmap plays it as it is typed. While the
 *  text has a problem the last good deck stays, with the problem named under the editor. */
import { useEffect, useState } from 'react'
import { Player, readPage } from 'mndmap'
import 'mndmap/style.css'
import css from './home.module.css'

const SOURCE = `# A thought, told

Change this text and watch the deck.

## It starts loose

An idea and a question.

\`\`\`mndmap
nodes:
  - { id: idea, label: An idea, colour: 1 }
  - { id: ask, label: A question, colour: 2 }
edges:
  - { from: idea, to: ask }
\`\`\`

## Then it takes shape

What was there moves; what is new fades in.

\`\`\`mndmap
nodes:
  - { id: idea, label: An idea, colour: 1 }
  - { id: ask, label: A question, colour: 2 }
  - { id: model, label: A model, colour: 3 }
  - { id: site, label: A page, colour: 4 }
edges:
  - { from: idea, to: model }
  - { from: ask, to: model }
  - { from: model, to: site, flow: true }
builds:
  - show: [site, model->site]
    mark: [site]
    text: One key press shows one thing.
\`\`\`
`

const FIRST = readPage(SOURCE)


export default function Playground() {
  const [text, setText] = useState(SOURCE)
  const [deck, setDeck] = useState(FIRST)
  const [problems, setProblems] = useState([])

  // Read the text once the typing rests
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        setDeck(readPage(text))
        setProblems([])
      } catch (error) {
        setProblems(error.problems ?? [error.message])
      }
    }, 250)
    return () => clearTimeout(timer)
  }, [text])

  return (
    <div className={css.playground}>
      <div className={css.editor}>
        <div className={css.editorBar}>
          <label htmlFor="deck-source">thought.md</label>
          <button type="button" onClick={() => setText(SOURCE)} disabled={text === SOURCE}>Start over</button>
        </div>
        <textarea id="deck-source" value={text} onChange={event => setText(event.target.value)}
          spellCheck="false" autoCapitalize="off" autoCorrect="off" aria-describedby="deck-problems" />
        <p id="deck-problems" role="status" className={css.problems}>{problems[0]}</p>
      </div>
      <div className={`site-deck ${css.player}`}><Player deck={deck} start={2} embed /></div>
    </div>
  )
}
