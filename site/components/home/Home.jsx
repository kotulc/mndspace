/** The home page: the projects told by one set of blocks, a deck to edit, what this page is made
 *  of, and the latest posts. */
import dynamic from 'next/dynamic'
import Link from 'next/link'
import meta from '@mndsite/meta'
import Themes from './Themes'
import Voyage from './Voyage'
import css from './home.module.css'

// React Flow and the deck's reader load after the page, in the browser alone
const Playground = dynamic(() => import('./Playground'), { ssr: false, loading: () => <div className={css.waiting} /> })

const POSTS = meta.pages
  .filter(page => page.published && page.url.startsWith('/blog/'))
  .sort((a, b) => b.published.localeCompare(a.published) || a.name.localeCompare(b.name))
  .slice(0, 3)

const MADE = [
  ['The pages, search and blog', 'mndsite', '/projects/mndsite/', 'One folder of Markdown, exported as static files.'],
  ['The deck above', 'mndmap', '/projects/mndmap/', 'The same player that opens decks full screen.'],
  ['The shop in the first drawing', 'mndflow', '/projects/mndflow/', 'Its example model: seven parts and how an order moves through them.'],
]


function Out({ href, children }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
}


function day(date) {
  return new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}


export default function Home() {
  return (
    <div className={css.home}>
      <Voyage>
        <div className={css.hero}>
          <h1><span>Space for</span> <span>a thought to</span> <span>take shape.</span></h1>
          <p>mnd is a family of open-source tools for understanding complex systems. Model one, present it,
            publish it. Everything you write stays plain text.</p>
          <p className={css.actions}>
            <Link className={css.primary} href="/projects/">See the projects</Link>
            <Link className={css.quiet} href="/how-it-fits/">How they fit together</Link>
          </p>
        </div>

        <div className={css.words}>
          <h2>mndflow draws the system</h2>
          <p>Say what the parts are and how they relate. mndflow lays them out, and you look at the same
            model from any side. It is all JSON, so an agent can build a model that you explore.</p>
          <p className={css.links}><Link href="/projects/mndflow/">About mndflow</Link>
            <Out href="https://github.com/kotulc/mndflow">GitHub</Out></p>
        </div>

        <div className={css.words}>
          <h2>mndmap tells it in order</h2>
          <p>A Markdown page becomes a deck: each section a slide, each key press one more thing. A block
            that stays between slides moves to its new place, so nobody loses the thread.</p>
          <p className={css.links}><Link href="/projects/mndmap/">About mndmap</Link>
            <a href="#try">Edit a deck below</a>
            <Out href="https://github.com/kotulc/mndmap">GitHub</Out></p>
        </div>

        <div className={css.words}>
          <h2>mndsite gives it an address</h2>
          <p>Point it at a folder of Markdown and get a site with navigation, search, a feed and decks that
            play in the page. The output is static files that any host can serve.</p>
          <p className={css.links}><Link href="/projects/mndsite/">About mndsite</Link>
            <Out href="https://github.com/kotulc/mndsite">GitHub</Out></p>
        </div>

        <div className={css.words}>
          <h2>model-arlu asks how little a learner needs</h2>
          <p>A research project. One small unit, repeated across a graph, sees only its neighbors and its own
            memory, and learns from its own error. No backprop between units, no replay.</p>
          <p className={css.links}><Link href="/projects/model-arlu/">About model-arlu</Link>
            <Out href="https://kotulc.github.io/model-arlu/">Results so far</Out></p>
        </div>

        <div className={css.words}>
          <h2>They share one space</h2>
          <p>The same blocks made every drawing on the way down. The tools work like that too: each stands
            alone, and what you make in one carries into the next.</p>
          <p className={css.links}><Link href="/how-it-fits/">How they fit together</Link></p>
        </div>
      </Voyage>

      <section id="try" className={css.band}>
        <div className={css.lead}>
          <h2>Edit this deck</h2>
          <p>The text on one side is the whole source. Rename a block, add an edge, then step through with
            the arrows or press Present.</p>
        </div>
        <Playground />
      </section>

      <section className={css.band}>
        <div className={css.lead}>
          <h2>This page is a test of its own tools</h2>
          <p>mndspace is an ordinary mndsite project. When it needs something the tools can't do yet, the
            tools get it first.</p>
        </div>
        <dl className={css.made}>
          {MADE.map(([what, tool, href, how]) => (
            <div key={what}>
              <dt>{what}</dt>
              <dd><Link href={href}>{tool}</Link><span>{how}</span></dd>
            </div>
          ))}
          <div>
            <dt>The look</dt>
            <dd><span>One stylesheet all three tools share, in four themes. Pick one.</span><Themes /></dd>
          </div>
        </dl>
      </section>

      {POSTS.length > 0 && (
        <section className={css.band}>
          <div className={css.lead}><h2>From the blog</h2></div>
          <ul className={css.posts}>
            {POSTS.map(post => (
              <li key={post.url}>
                <Link href={post.url}>
                  <time dateTime={post.published}>{day(post.published)}</time>
                  <strong>{post.name}</strong>
                  <span>{post.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className={css.links}><Link href="/blog/">All posts</Link></p>
        </section>
      )}
    </div>
  )
}
