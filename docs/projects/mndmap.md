---
title: MndMap
description: Presentations that move, written as Markdown pages
cover:
  url: /_assets/gallery/mndmap.jpg
  alt: The MndMap app, with the slides of a presentation beside the one picked
tags: [presentations, motion]
card: MndMap
moved_from: [/components/mndmap/, /docs/mndmap/]
---

# MndMap

**MndMap plays a Markdown page as a presentation.** Use it to explain something in order, one point at a time.

```app
open: https://kotulc.github.io/mndmap/
title: MndMap
image: /_assets/gallery/mndmap.jpg
```

## What makes it different

- **Movement carries meaning.** A block on two slides glides to its new place. Only what is new fades in.
- **One point at a time.** Each key press reveals or marks one thing, and the camera eases to it.
- **It checks your deck.** `mndmap check` lists every problem by its place in the file, which helps an agent write one and fix it.

## How it fits

```cards
show: around
of: MndMap
title: What MndMap works with
```

```stack
deck: /_assets/decks/mndmap/deck.md
text: How a page of writing becomes slides, shown in slides
```

## Start

1. Write a page. Each `##` section is a slide, and a fenced `mndmap` block is its drawing.
2. [Open the app](https://kotulc.github.io/mndmap/) and give it the file, or [edit a deck](/#try) on the home page.
3. Put it in a page of your site with a `stack` block.

## In the full docs

| | Page | What it covers |
|---|---|---|
| **Get started** | [Introduction](https://kotulc.github.io/mndmap/) | What it is, and the way into the app |
|  | [Tell a story](https://kotulc.github.io/mndmap/get-started/stories/) | Start from a template, or from a system's cards |
| **Configure** | [Deck format](https://kotulc.github.io/mndmap/configure/format/) | How a page or a YAML file becomes slides |
|  | [Cards and visuals](https://kotulc.github.io/mndmap/configure/visuals/) | Grids, steps, comparisons, layers and diagrams |
|  | [Plots and figures](https://kotulc.github.io/mndmap/configure/plots/) | A table's numbers, or a picture with notes on it |
| **Customize** | [Change the look](https://kotulc.github.io/mndmap/customize/look/) | Colors, icons and pace |
| **Advanced** | [Embed a deck](https://kotulc.github.io/mndmap/advanced/embedding/) | Play a deck in your own React page |
|  | [Publish as pages](https://kotulc.github.io/mndmap/advanced/pages/) | Pages with pictures, from the command line |
|  | [Source](https://github.com/kotulc/mndmap) | The code and the command line |
