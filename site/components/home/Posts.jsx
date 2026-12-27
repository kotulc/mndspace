/** The latest dated pages of a folder, newest first. */
import Link from 'next/link'
import meta from '@mndsite/meta'
import css from './home.module.css'


function day(date) {
  return new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}


export default function Posts({ folder, limit = 3 }) {
  const root = folder.replace(/\/*$/, '/')
  const posts = meta.pages
    .filter(page => page.published && page.url.startsWith(root))
    .sort((a, b) => b.published.localeCompare(a.published) || a.name.localeCompare(b.name))
    .slice(0, limit)

  return (
    <ul className={css.posts}>
      {posts.map(post => (
        <li key={post.url}>
          <Link href={post.url}>
            <time dateTime={post.published}>{day(post.published)}</time>
            <strong>{post.name}</strong>
            <span>{post.desc}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
