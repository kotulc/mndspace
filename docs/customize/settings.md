---
title: Configure it
moved_from: /this-site/configure/
description: Change the home page's words, sections, shapes and colors without touching code
tags: [configuration, markdown]
related:
  - title: How it was made
    url: /advanced/how-it-was-made
---

# Configure it

Everything you read on this site is Markdown, and most of what you see can be changed there too. Run
`npm run dev` while you edit, and the page rebuilds as you save.

| To change | Edit |
|---|---|
| Words, sections and shapes on the home page | `docs/index.md` and `docs/_parts/` |
| Colors, corners, starting theme, navbar | `mndsite.yaml` |
| The deck people can edit | `docs/_assets/decks/thought.md` |
| Applications and posts | The files in `docs/projects/` and `docs/blog/` |

## Sections [#sections]

Each `##` heading on the home page starts a section. A fenced `section` block says how to show it:

````markdown
## mndsite gives it an address

Point it at a folder of Markdown and get a site.

[About mndsite](/projects/mndsite/)

```section
shape: page
```
````

- **Move a section** by moving its text.
- **Remove a section** by deleting it.
- **Split the page** by listing more files under `parts` at the top of `docs/index.md`. Their sections follow
  in that order, so reordering the list reorders the page.
- **Make a row of links** by writing a paragraph that holds only links. In the opening section they become
  buttons, the first one filled.

A section with a `shape` is a scene on the moving stage. Any other section is a plain band, and its `kind`
adds something under the words.

[The tour](/tour/mndspace/sections/) shows each one.

| `kind` | Shows | Settings |
|---|---|---|
| none | The words alone; a table becomes rows | |
| `deck` | A deck beside its text, to edit | `deck`, `start` |
| `gallery` | Pages with a `cover`, as pictures, from one folder or a list of them | `folder`, `limit` |
| `posts` | A folder's latest dated pages | `folder`, `limit` |
| `themes` | The theme picker | `label` |

## Shapes [#shapes]

[The tour](/tour/mndspace/scenes/) steps through them.

| `shape` | Draws | Settings |
|---|---|---|
| `loose` | Scattered blocks, thinning toward the words | |
| `model` | Named cards joined by arrows | `nodes`, `edges`, `mark` |
| `slide` | Up to four cards on a slide | `nodes`, `mark` |
| `page` | A web page | |
| `grid` | Blocks answering their neighbors | `columns` |
| `pixels` | Anything you can type | `pixels`, `frame` |

A model gives each node a column and a row. Halves are fine:

```yaml
shape: model
nodes:
  Idea: [0, 0.5]
  Draft: [1, 0]
  Review: [1, 1]
edges:
  - Idea -> Draft
  - Draft -> Review
mark: Draft          # outlined in the accent
```

A name used in two scenes is the same block in both, so it moves from one place to the other.

With `pixels` you draw in text. A dot is empty, `*` is in the accent, and any other character is a block:

```yaml
shape: pixels
frame: false
pixels: |
  ..X..
  .XXX.
  XX*XX
```

## The stage [#stage]

These go under `stage` at the top of `docs/index.md`:

| Key | Default | Changes |
|---|---|---|
| `blocks` | `48` | How many blocks there are. Scenes that need more get them, up to 400 |
| `palette` | `accent` | `accent` for one color, `identity` for the four hues of the diagrams |
| `drift` | `true` | Whether loose blocks step about by themselves |
| `lattice` | `true` | The crosses, and the cells that light up under the pointer |

## Colors [#colors]

The color scheme is in `mndsite.yaml`:

```yaml
theme:
  default: dark          # the theme a new visitor sees
  color: default         # an accent by name: blue, teal, rose, …
  tokens:
    all: { radius: 2px }
    dark: { ground: "#0c0e11", accent: "#4da3ff" }
```

`tokens` sets exact values for one theme, or for `all` of them. Pages, decks, the home page's drawing and
the theme picker all follow. Quote colors that start with `#`. You can set `ground`, `surface`, `ink`,
`dim`, `faint`, `accent`, `accent-strong`, `id-1` to `id-8`, and three corner radii.

## Pages [#pages]

- **A blog post** is a file in `docs/blog/` with a `title`, a `description` and a `date`.
- **An application** is one file in `docs/projects/`, with a `title`, a `description` and a `cover` image kept in
  `docs/_assets/gallery/`. `card` names the system card it stands for, so diagrams lead to it. With a `cover` it joins the
  home page's pictures.
- **The gallery** is `docs/gallery/index.md`, with a `stage` block for the applications and one for the examples.
- **The collections** in the ribbon are `display.ribbon` in `mndsite.yaml`. The list beside a page shows its own collection. **Docs**
  has `pages: all`, which is every page no other link has. [How collections work](https://kotulc.github.io/mndsite/configure/organize/)
- **The tour** is `docs/tour/`. Between `<Tour>` and `</Tour>` each `##` is a step, and what a step shows is made from the code
  under it. `show` says how: `slides`, `cards`, `scenes`, `tokens` or `app`. The cards it draws are in `docs/_assets/tour/`.
- **The order** of pages in a folder is `nav_order` in the same file.
- `status: draft` keeps any page unpublished.

## When something is wrong [#problems]

A mistake stops the build with the section's name in the message, so a broken page is never published:

```text
the section 'mndflow draws the system': shape model edge 'Orders -> Shiping' names no node 'Shiping'
```

## What still takes code [#code]

- **A new shape** is one function in `site/components/home/formations.js`, added to its `SHAPES` list.
- **A new kind of section** is one entry in `KINDS`, in `site/components/home/Landing.jsx`.
- **Spacing and type** on the home page are in `site/components/home/home.module.css`.
