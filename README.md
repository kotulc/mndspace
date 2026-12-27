# mndspace

The hub for the mnd projects, at [mndspace.io](https://mndspace.io): a home page that rearranges itself as you
scroll, a stage of projects, another of studies, and a blog. A static site built with
[mndsite](https://github.com/kotulc/mndsite), with decks played by [mndmap](https://github.com/kotulc/mndmap).

## Run it

It needs a mndsite checkout, installed (`npm ci`), beside this folder as `../mndsite`. Set `MNDSITE` to use
another one.

```sh
npm run dev        # http://localhost:3000, rebuilding on save
npm run build      # the static site, in dist/
npm run preview    # serve dist/
```

## Edit it

The words, sections, shapes and colors are all text. The full guide is
[docs/this-site/configure.md](docs/this-site/configure.md).

| To change | Edit |
|---|---|
| The home page's sections, their order and shapes | `docs/index.md`, `docs/_parts/` |
| Colors, corners, starting theme, navbar, page order | `mndsite.yaml` |
| The deck visitors can edit | `docs/_assets/decks/thought.md` |
| A project, study or post | A Markdown file in `docs/projects/`, `docs/studies/` or `docs/blog/` |

On the home page each `##` is a section, and a fenced block holds its settings:

````markdown
## Our mark

A few words beside it.

```section
shape: pixels
pixels: |
  X.X
  .*.
  X.X
```
````

A mistake stops the build and names the section it is in.

## How it works

[docs/this-site/how-it-was-made.md](docs/this-site/how-it-was-made.md) tells the whole story. In the code:

| Path | Holds |
|---|---|
| `site/components/home/Landing.jsx` | Draws the Markdown sections; the kinds of band |
| `site/components/home/Voyage.jsx` | The canvas: scroll position to blocks, edges and frames |
| `site/components/home/formations.js` | Where every block stands in each shape |
| `site/components/home/` | Also the editable deck (`Playground`), `Themes`, `Posts` and the styles |
| `site/components/gallery/` | Pages with a `cover`, as pictures |
| `site/components/Deck.jsx` | An mndmap deck in a page |

## Publish

`.github/workflows/pages.yml` publishes to GitHub Pages on every push to `main`, building with mndsite's `main`.
