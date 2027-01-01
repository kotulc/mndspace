# mndspace

The home of the mnd projects, and an example of a hub made with [mndhub](https://github.com/kotulc/mndhub), at [mndspace.io](https://mndspace.io): a home page that rearranges itself as you
scroll, a stage of projects, another of studies, and a blog. A static site built with
[mndsite](https://github.com/kotulc/mndsite), with decks played by [mndmap](https://github.com/kotulc/mndmap).

## Run it

```sh
npm install
npm run dev            # this site and the tools beside it, at http://localhost:4200
npm run publish:site   # what is published, in dist/
```

A mndsite checkout beside this folder is used where there is one (`../mndsite`, installed with `npm ci`), or the one `MNDSITE` names.
Else it is fetched.

## Edit it

The words, sections, shapes and colors are all text. The full guide is
[docs/customize/settings.md](docs/customize/settings.md).

| To change | Edit |
|---|---|
| The home page's sections, their order and shapes | `docs/index.md`, `docs/_parts/` |
| Colors, corners, starting theme, navbar, page order | `mndsite.yaml` |
| The deck visitors can edit | `docs/_assets/decks/thought.md` |
| A project, study or post | A Markdown file in `docs/projects/` or `docs/blog/` |

On the home page each `##` is a section, and a fenced block holds its settings:

````markdown
## Our mark

A few words beside it.

```section
show: pixels
drawing: |
  X.X
  .9.
  X.X
```
````

A mistake stops the build and names the section it is in.

## How it works

[docs/advanced/how-it-was-made.md](docs/advanced/how-it-was-made.md) tells the whole story. In the code:

| Path | Holds |
|---|---|
| `site/components/home/` | The editable deck (`Playground`), `Themes`, `Posts` and their styles |
| `site/styles/` | The front page's headings |
| `site/components/gallery/` | Pages with a `cover`, as pictures |
| `site/components/Deck.jsx` | An mndmap deck in a page |

## Publish

`.github/workflows/pages.yml` publishes this site and the network's search to GitHub Pages, on every push to `main` and once a day.
