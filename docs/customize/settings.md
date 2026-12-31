---
title: Configure it
moved_from: /this-site/configure/
description: Change the home page's words, sections, drawings and colors without touching code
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
| Words, sections, drawings and motion of the home page | `docs/index.md` and `docs/_parts/` |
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
show: page
```
````

- **Move a section** by moving its text.
- **Remove a section** by deleting it.
- **Split the page** by listing more files under `parts` at the top of `docs/index.md`. Their sections follow
  in that order, so reordering the list reorders the page.
- **Make a row of links** by writing a paragraph that holds only links. In the opening section they become
  buttons, the first one filled.

`show` names a drawing, and the settings beside it are that drawing's: a `flow` takes `nodes` and `edges`, a `chart` takes `bars`.
[Scenes](/tour/mndspace/scenes/) steps through six of them, and [MndSite's docs](https://kotulc.github.io/mndsite/customize/landing/#illustrations) have all thirteen.

The last sections are `wide: true`. They stand still, under all that moves, and hold a table or a component:

| Component | Shows | Settings |
|---|---|---|
| `<Playground>` | A deck beside its text, to edit | `src`, `start` |
| `<Gallery>` | Pages with a `cover`, as pictures, from one folder or a list of them | `folder`, `limit` |
| `<Posts>` | A folder's latest dated pages | `folder`, `limit` |
| `<Themes>` | The theme picker | `label` |

[Sections](/tour/mndspace/sections/) shows each one with its line. A file that uses one imports it at the top, as those in
`docs/_parts/` do.

## How it moves [#stage]

These go under `landing` at the top of `docs/index.md`:

| Key | Now | Changes |
|---|---|---|
| `template` | `morph` | How a reader goes from one section to the next: `morph`, `thread`, `journey`, `map`, `matrix`, `depth`, `statement` or `notebook` |
| `switch` | `true` | The bar at the foot of the page. A list, `[morph, notebook]`, offers only those, and `false` takes the bar away |
| `colors` | `accent` | `accent`, `mono`, `identity`, `plasma`, `viridis`, `ember`, or a list of your own |
| `look` | `lines` | `lines`: outlined cards, loose blocks with lines between them, and the accent for what is lit. `blocks`: all of it filled in the colors |
| `backdrop` | `lattice` | `none`, `lattice`, `grid` or `field` |
| `type` | `plain` | The headings: `plain` for this site's own face, `mono` or `serif` |
| `pace` | `1` | How much scrolling a section takes, from `0.5` to `3` |

The quickest way to choose is on the page itself. Try things with the bar, open **Settings**, and copy the YAML it shows into the file.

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
index.md: 'MndFlow draws the system': a section block shows flow, which has the edge 'Orders -> Shiping', and no node 'Shiping'
```

## What still takes code [#code]

- **A new drawing or template** goes in MndSite, in `components/landing/`, so that every site has it.
- **A new component** for a wide section goes in `site/components/`, and is imported by the page that uses it.
- **The headings' face** is in `site/styles/landing.css`.
