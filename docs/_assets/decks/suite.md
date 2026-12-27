---
title: Model it, present it, publish it
description: Three tools that pass one idea along.
pace: 2.5
---

# Model it, present it, publish it

One idea, three tools, the same blocks all the way.

## It starts with a system

Something with too many parts to hold in your head.

```mndmap
nodes:
  - { id: code, label: Code, colour: 1 }
  - { id: notes, label: Notes, colour: 2 }
  - { id: plan, label: A plan, colour: 4 }
  - { id: model, label: One model, kind: mndflow, colour: 3 }
edges:
  - { from: code, to: model }
  - { from: notes, to: model }
  - { from: plan, to: model }
builds:
  - show: [model, code->model, notes->model, plan->model]
    mark: [model]
    text: mndflow brings them into one model of blocks and relations.
```

## The model becomes a story

A tour picks what to show, and in what order.

```mndmap
nodes:
  - { id: model, label: One model, kind: mndflow, colour: 3 }
  - { id: deck, label: A deck, kind: mndmap, colour: 1 }
  - { id: page, label: A Markdown page, colour: 2 }
edges:
  - { from: model, to: deck, label: a tour, flow: true }
  - { from: page, to: deck, label: sections }
builds:
  - show: [page, page->deck]
    text: You can also write a deck by hand, as a Markdown page.
```

## The story gets an address

A page can hold the deck, and anyone can play it.

```mndmap
nodes:
  - { id: deck, label: A deck, kind: mndmap, colour: 1 }
  - { id: page, label: Markdown pages, colour: 2 }
  - { id: site, label: A static site, kind: mndsite, colour: 4 }
  - { id: reader, label: A reader, role: actor }
edges:
  - { from: deck, to: site, flow: true }
  - { from: page, to: site }
  - { from: site, to: reader }
builds:
  - show: [reader, site->reader]
    mark: [reader]
    text: This is that page, and you are that reader.
```
