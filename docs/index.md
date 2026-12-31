---
title: Home
description: Open-source tools that turn a complex system into a model, a presentation and a site
layout: landing
sections: home/Landing

# The sections of this file come first, then these files', in this order
parts:
  - _parts/try.md
  - _parts/gallery.md
  - _parts/made.md
  - _parts/blog.md

# The moving stage behind the sections that have a `shape`
stage:
  blocks: 48
  palette: accent      # accent, or identity for the four hues of the diagrams
  drift: true          # loose blocks step about by themselves
  lattice: true        # the crosses, and the cells that light under the pointer
---

# Space for a thought to take shape.

mnd is a family of open-source tools for understanding complex systems. Model one, present it,
publish it. Everything you write stays plain text.

[See the gallery](/gallery/) [How they fit together](/get-started/concepts/)

```section
shape: loose
```

## MndFlow draws the system

Say what the parts are and how they relate, in a card for each. MndFlow works out the diagrams, and you walk from
part to part and from one diagram to the next.

[About mndflow](/projects/mndflow/) [GitHub](https://github.com/kotulc/mndflow)

```section
shape: model
nodes:
  Customer: [0, 0]
  Gateway: [0, 1]
  Storefront: [0, 2]
  Payments: [1, 2]
  Orders: [1, 1]
  Inventory: [2, 0.5]
  Shipping: [2, 1.5]
edges:
  - Customer -> Gateway
  - Gateway -> Storefront
  - Storefront -> Payments
  - Payments -> Orders
  - Orders -> Inventory
  - Orders -> Shipping
```

## MndMap tells it in order

A Markdown page becomes a deck: each section a slide, each key press one more thing. A block that
stays between slides moves to its new place, so nobody loses the thread.

[About mndmap](/projects/mndmap/) [Edit a deck below](#try) [GitHub](https://github.com/kotulc/mndmap)

```section
shape: slide
nodes: [Customer, Gateway, Storefront]
mark: Gateway
```

## MndSite gives it an address

Point it at a folder of Markdown and get a site with navigation, search, a feed and decks that play in
the page. The output is static files that any host can serve.

[About mndsite](/projects/mndsite/) [GitHub](https://github.com/kotulc/mndsite)

```section
shape: page
```

## MndFeed finds it again

Sites that join a network stay where they are, and keep their owners. One search covers them all, one feed
says what is new, and one diagram shows how they relate.

[About mndfeed](/projects/mndfeed/) [Add your site](/configure/join/) [GitHub](https://github.com/kotulc/mndfeed)

```section
shape: model
nodes:
  Your site: [0, 0]
  A project: [0, 1]
  A shop: [0, 2]
  Index: [1, 1]
  Search: [2, 0]
  Feed: [2, 1]
  Diagram: [2, 2]
edges:
  - Your site -> Index
  - A project -> Index
  - A shop -> Index
  - Index -> Search
  - Index -> Feed
  - Index -> Diagram
```

## They share one space

The same blocks made every drawing on the way down. The tools work like that too: each stands alone,
and what you make in one carries into the next.

[How they fit together](/get-started/concepts/) [How this page was made](/advanced/how-it-was-made/)

```section
shape: pixels
pixels: |
  XX.....XX
  XXX...XXX
  XXXX.XXXX
  XX.XXX.XX
  XX..X..XX
  XX.....XX
  XX.....XX
  XX.....XX
  XX.....XX
```
