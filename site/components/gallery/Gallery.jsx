/** The pages of a folder as pictures: each page's `cover`, title, description and tags. Pages come
 *  in the order `mndsite.yaml` gives the folder. */
import Link from 'next/link'
import config from '@mndsite/config'
import meta from '@mndsite/meta'
import css from './gallery.module.css'

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || ''


export default function Gallery({ folder, limit = Infinity }) {
  const root = folder.replace(/\/*$/, '/')
  const order = config.nav_order[root.slice(1, -1)] || []
  const rank = page => order.includes(page.slug) ? order.indexOf(page.slug) : order.length
  const pages = meta.pages
    .filter(page => page.url.startsWith(root) && page.slug !== 'index')
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))
    .slice(0, limit)

  return (
    <ul className={css.gallery}>
      {pages.map(page => (
        <li key={page.url}>
          <Link href={page.url}>
            {page.cover && (
              <span className={css.cover}>
                <img src={/^https?:/.test(page.cover.url) ? page.cover.url : BASE + page.cover.url} alt={page.cover.alt} loading="lazy" />
              </span>
            )}
            <strong>{page.name}</strong>
            <span className={css.said}>{page.desc}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
