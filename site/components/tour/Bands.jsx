/** What the home page puts under its words, for a page of the tour to show (docs/tour/mndspace/sections.mdx). */
import dynamic from 'next/dynamic'
import Themes_ from '../home/Themes'
import Posts_ from '../home/Posts'
import home from '../home/home.module.css'
import css from './tour.module.css'

const Deck = dynamic(() => import('../home/Playground'), { ssr: false, loading: () => <div className={home.waiting} /> })
const as_home = Part => props => <div className={`${home.home} ${css.part}`}><Part {...props} /></div>

export const [Playground, Posts, Themes] = [Deck, Posts_, Themes_].map(as_home)
