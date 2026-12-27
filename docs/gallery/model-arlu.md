---
title: model-arlu
description: How far can one kind of node get by learning only from its own error?
cover:
  url: /_assets/gallery/model-arlu.jpg
  alt: A circuit of small cells joined by orange and purple lines, beside charts of each cell's output and weights
tags: [research, local-learning]
related:
  - title: Project site
    url: https://kotulc.github.io/model-arlu/
---

# model-arlu

**model-arlu asks how much learning can stay local.** It repeats one small unit at every place in a graph.
Each unit sees only its neighbors and its own memory, forecasts what comes next, and learns from its own
error.

![The circuit dashboard, with a cell's output and weights charted as it learns](/_assets/gallery/model-arlu.jpg)

## The question

Most networks learn by passing errors back through every layer. A unit here never does that: no error
travels between nodes, rounds or steps, and nothing is replayed.

The project's site keeps the current scores, along with what doesn't work yet.

## Why it is here

The project publishes its models, studies and archive with mndsite, along with dashboards that run in the
page.

- [Open the project site](https://kotulc.github.io/model-arlu/)
- [Watch a circuit learn](https://kotulc.github.io/model-arlu/dashboards/circuit/)
- [See the code](https://github.com/kotulc/model-arlu)
