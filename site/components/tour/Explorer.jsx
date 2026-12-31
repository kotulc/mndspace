/** The site's own diagram explorer in a page, at the address a step of the tour gives. It follows the page's theme. */
import { useEffect, useRef } from 'react'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || ''
const theme = () => document.documentElement.dataset.theme || 'dark'


export default function Explorer({ at }) {
  const frame = useRef(null)
  const { search, hash } = new URL(at, window.location.href)
  const query = new URLSearchParams(search)
  query.set('theme', theme())
  useEffect(() => {
    const themed = new MutationObserver(() => frame.current?.contentWindow?.postMessage({ type: 'mnd:theme', theme: theme() }, window.location.origin))
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => themed.disconnect()
  }, [])
  return <iframe key={at} ref={frame} src={`${BASE}/_reader/index.html?${query}${hash}`} title="The diagram explorer" />
}
