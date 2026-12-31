/** What stands under the words of a front page's wide sections (docs/_parts/), and in the tour: a deck to edit, posts and themes. */
import dynamic from 'next/dynamic'
import Themes_ from './Themes'
import Posts_ from './Posts'
import css from './home.module.css'

// The deck's reader loads after the page, in the browser alone
const Deck = dynamic(() => import('./Playground'), { ssr: false, loading: () => <div className={css.waiting} /> })
const as_part = Part => props => <div className={css.home}><Part {...props} /></div>

export const [Playground, Posts, Themes] = [Deck, Posts_, Themes_].map(as_part)
