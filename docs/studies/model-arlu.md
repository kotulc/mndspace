---
title: Model-ARLU
description: How far can one kind of node get by learning only from its own error?
cover:
  url: /_assets/gallery/model-arlu.jpg
  alt: A drawing of a neuron with its weights as a grid of purple and orange squares, beside charts of its weights, error and bias
tags: [research, local-learning]
related:
  - title: Project site
    url: https://kotulc.github.io/model-arlu/
---

# Model-ARLU

```stack
deck: /_assets/decks/model-arlu.deck.yaml
text: How one neuron learns on a budget
```

**model-arlu asks how much learning can stay local.** It repeats one small unit at every place in a graph.
Each unit sees only its neighbors and its own memory, forecasts what comes next, and learns from its own
error.

![The cell dashboard: one cell drawn as a neuron, with its weights, error and bias charted as it learns](/_assets/gallery/model-arlu.jpg)

## The question

Most networks learn by passing errors back through every layer. A unit here never does that: no error
travels between nodes, rounds or steps, and nothing is replayed.

The project's site keeps the current scores, along with what doesn't work yet.

## Why it is here

The project publishes its models, studies and archive with mndsite, along with dashboards that run in the
page.

- [Open the project site](https://kotulc.github.io/model-arlu/)
- [Watch one cell learn](https://kotulc.github.io/model-arlu/dashboards/cell/)
- [See the code](https://github.com/kotulc/model-arlu)
