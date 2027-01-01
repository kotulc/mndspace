---
title: Home
description: Open-source tools that turn a complex system into a model, a presentation and a site
layout: landing
landing:
  template: morph      # morph, thread, journey, map, matrix, depth, statement or notebook
  switch: true         # the bar at the foot, to try the others and the settings below; false takes it away
  colors: accent       # accent, mono, identity, plasma, viridis, ember, or your own: ["#6a1b9a", "#f7b14a"]
  look: lines          # lines, or blocks for ones filled in the colors
  backdrop: lattice    # none, lattice, grid or field
  type: plain          # plain, mono or serif
  pace: 1              # how much scrolling a section takes: 0.5 quick, 3 slow

# The sections of this file come first, then these files', in this order
parts:
  - _parts/try.md
  - _parts/gallery.md
  - _parts/made.md
  - _parts/blog.md
---

# Space for a thought to take shape.

mnd is a family of open-source tools for understanding complex systems. Model one, present it,
publish it. Everything you write stays plain text.

[See the gallery](/gallery/) [How they fit together](/get-started/concepts/)

```section
show: loose
```

## MndFlow draws the system

Say what the parts are and how they relate, in a card for each. MndFlow works out the diagrams, and you walk from
part to part and from one diagram to the next.

[About mndflow](/projects/mndflow/) [GitHub](https://github.com/kotulc/mndflow)

```section
show: flow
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
show: slide
cards: [Customer, Gateway, Storefront]
mark: Gateway
```

## MndSite gives it an address

Point it at a folder of Markdown and get a site with navigation, search, a feed and decks that play in
the page. The output is static files that any host can serve.

[About mndsite](/projects/mndsite/) [GitHub](https://github.com/kotulc/mndsite)

```section
show: page
```

## MndHub brings them together

Sites in a network stay where they are, and keep their owners. One search covers them all, one feed
says what is new, and one map shows how they relate. All of it is files, so there is no server to run.

[About mndhub](/projects/mndhub/) [Add your site](/configure/join/) [GitHub](https://github.com/kotulc/mndhub)

```section
show: flow
nodes:
  Your site: [0, 0]
  A project: [0, 1]
  A shop: [0, 2]
  Hub: [1, 1]
  Search: [2, 0]
  Feed: [2, 1]
  Diagram: [2, 2]
edges:
  - Your site -> Hub
  - A project -> Hub
  - A shop -> Hub
  - Hub -> Search
  - Hub -> Feed
  - Hub -> Diagram
```

## They share one space

The same blocks made every drawing on the way down. The tools work like that too: each stands alone,
and what you make in one carries into the next.

[How they fit together](/get-started/concepts/) [How this page was made](/advanced/how-it-was-made/)

```section
show: pixels
drawing: |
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
