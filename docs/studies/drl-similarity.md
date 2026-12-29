---
title: DRL-Similarity
description: What does a Frogger agent learn to see as its play improves?
cover:
  url: /_assets/gallery/drl-similarity.jpg
  alt: Line charts of similarity across an episode, above a frame of the game Frogger and a ranked list of scores
tags: [research, reinforcement-learning]
related:
  - title: Read the study
    url: https://kotulc.github.io/drl-similarity/
---

# DRL-Similarity

**drl-similarity studies how an agent's inner picture of a game changes as it gets better at playing.**
It replays the same short clips of Atari Frogger through checkpoints of one training run and compares
what each checkpoint makes of them.

![Similarity across an episode, with a frame of the game](/_assets/gallery/drl-similarity.jpg)

## The question

The clips show ordinary play, danger, and a goal being reached. Does a stronger checkpoint treat similar
moments more alike, and different ones more apart?

The first study uses a single training run, so the project calls it exploratory. It isn't evidence about
learning in general.

## Why it is here

The study is a mndsite site with interactive pages. You pick frames, compare checkpoints and follow a
whole episode through the agent's layers.

- [Read the study](https://kotulc.github.io/drl-similarity/)
- [See the code](https://github.com/kotulc/drl-similarity)
