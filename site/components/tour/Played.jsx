/** A step of the tour in mndmap's player: its Markdown as a deck, or system cards read with the files it gives. */
import { useEffect, useState } from 'react'
import { gather, placed, Player, Problems, readPage, read_system, visual } from 'mndmap'
import 'mndmap/style.css'
import { load } from 'js-yaml'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || ''
// What a step's files are beside
const FROM = '/_assets/tour/'


async function slides({ name, code }) {
  const base = new URL(`${BASE}${FROM}`, window.location.href).href
  const text = code[0].text
  const page = /^---\n/.test(text) ? text : `---\ntitle: ${JSON.stringify(name)}\n---\n\n${text}`
  return placed(readPage(page, await gather(page, base)), base, BASE)
}

async function drawing({ code }, cards) {
  const answer = await fetch(BASE + cards)
  if (!answer.ok) throw new Error(`${cards}: not found`)
  // Each card as a file of its own, as a folder of cards would have it
  const files = Object.fromEntries((await answer.text()).split(/^(?=# )/m).filter(text => text.trim()).map((text, i) => [`card-${i}.md`, text]))
  let how = {}
  for (const { name, text } of code) {
    if (name === 'cards') how = load(text)
    else if (name) files[name] = text
  }
  const system = read_system(Object.entries(files).map(([name, text]) => ({ name, text })), { title: 'The shop' })
  const { show = 'links', cards: named, ...rest } = how
  return visual(system, { title: system.title, ...rest, layout: show, ...(named && { cards: named }) })
}


export default function Played({ step, cards }) {
  const [got, setGot] = useState()
  useEffect(() => {
    let live = true
    const read = cards ? drawing(step, cards) : slides(step)
    read.then(deck => live && setGot({ deck }), e => live && setGot({ problems: e.problems ?? [e.message] }))
    return () => { live = false }
  }, [])
  if (got?.problems) return <Problems problems={got.problems} />
  return got ? <Player deck={got.deck} embed /> : null
}
