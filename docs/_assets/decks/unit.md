---
title: One unit, repeated
description: What a model-arlu unit reads, decides and learns.
pace: 2.5
---

# One unit, repeated

Every place in the graph runs the same small program.

## A unit sees very little

Its neighbors, and its own memory.

```mndmap
nodes:
  - { id: near, label: Neighbors, colour: 1 }
  - { id: memory, label: Its memory, colour: 4 }
  - { id: unit, label: The unit, colour: 3 }
edges:
  - { from: near, to: unit }
  - { from: memory, to: unit }
```

## It settles four questions

Over several rounds, hearing what its neighbors decided in the last one.

```mndmap
nodes:
  - { id: unit, label: The unit, colour: 3 }
  - { id: move, label: Move, body: Where does my value go? }
  - { id: match, label: Match, body: Which linked node holds what I need? }
  - { id: make, label: Make, body: Should I give my own answer? }
  - { id: doubt, label: Doubt, body: How likely am I wrong? }
edges:
  - { from: unit, to: move }
  - { from: unit, to: match }
  - { from: unit, to: make }
  - { from: unit, to: doubt }
builds:
  - mark: [doubt]
    text: It tells its neighbors its leading answer once its doubt is below 3%.
```

## Then the truth arrives

The error stays inside the unit it came from.

```mndmap
nodes:
  - { id: unit, label: The unit, colour: 3 }
  - { id: forecast, label: Its forecast, colour: 1 }
  - { id: truth, label: What happened, colour: 2 }
  - { id: error, label: Its own error, colour: 4 }
edges:
  - { from: unit, to: forecast }
  - { from: forecast, to: error }
  - { from: truth, to: error }
  - { from: error, to: unit, label: learns, flow: true }
builds:
  - mark: [error, error->unit]
    text: Nothing travels back through other units, earlier rounds or earlier steps.
```
