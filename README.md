# mndspace

The hub for the mnd projects: a home page, a page per project, and a blog. A static site built with
[mndsite](https://github.com/kotulc/mndsite), with decks played by [mndmap](https://github.com/kotulc/mndmap).

## Run it

It needs mndsite's `landing-pages` branch (`layout: landing`, navbar links, `@mndsite/meta`), checked out
and installed beside this folder as `../mndsite-landing`. Set `MNDSITE` to use another checkout.

```sh
npm run dev        # http://localhost:3000, rebuilding on save
npm run build      # the static site, in dist/
npm run preview    # serve dist/
```

## Where things are

| Path | Holds |
|---|---|
| `docs/` | the pages: `index.mdx` (home), `projects/`, `how-it-fits.mdx`, `blog/` |
| `docs/_assets/decks/` | the decks played in pages |
| `site/components/home/` | the home page: `Voyage` (the moving stage), `formations.js` (where its blocks stand), `Playground`, `Themes` |
| `site/components/Deck.jsx` | an mndmap deck in a page |
| `mndsite.yaml` | the site's config |

## Write a post

Add a Markdown file to `docs/blog/` with a `title`, `description` and `date`. It appears in the blog, the
RSS feed and, while it is among the latest three, on the home page. `status: draft` keeps it unpublished.

## Publish

`.github/workflows/pages.yml` publishes to GitHub Pages on every push to `main`. The public address is
`rss.site_url` in `mndsite.yaml`.
