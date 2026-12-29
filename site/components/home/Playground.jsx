/** A deck (`src`, a Markdown file under `_assets/`) beside its own text: edit the Markdown and mndmap plays it as it is typed. While the
 *  text has a problem the last good deck stays, with the problem named under the editor. */
import { useEffect, useState } from 'react'
import { Player, readPage } from 'mndmap'
import 'mndmap/style.css'
import css from './home.module.css'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || ''


export default function Playground({ src, start = 1 }) {
  const [source, setSource] = useState('')
  const [text, setText] = useState('')
  const [deck, setDeck] = useState(null)
  const [problems, setProblems] = useState([])

  // The deck's file, as the site publishes it
  useEffect(() => {
    fetch(BASE + src).then(response => {
      if (!response.ok) throw new Error(`No deck at ${src}`)
      return response.text()
    }).then(file => { setSource(file); setText(file) }, error => setProblems([error.message]))
  }, [src])

  // Read the text once the typing rests
  useEffect(() => {
    if (!text) return
    const timer = setTimeout(() => {
      try {
        setDeck(readPage(text))
        setProblems([])
      } catch (error) {
        setProblems(error.problems ?? [error.message])
      }
    }, deck ? 250 : 0)
    return () => clearTimeout(timer)
  }, [text])

  return (
    <div className={css.playground}>
      <div className={css.editor}>
        <div className={css.editorBar}>
          <label htmlFor="deck-source">{src.split('/').at(-1)}</label>
          <button type="button" onClick={() => setText(source)} disabled={text === source}>Start over</button>
        </div>
        <textarea id="deck-source" value={text} onChange={event => setText(event.target.value)}
          spellCheck="false" autoCapitalize="off" autoCorrect="off" aria-describedby="deck-problems" />
        <p id="deck-problems" role="status" className={css.problems}>{problems[0]}</p>
      </div>
      <div className={`site-deck ${css.player}`}>{deck && <Player deck={deck} start={start} playing={false} embed />}</div>
    </div>
  )
}
