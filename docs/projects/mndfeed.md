---
title: MndFeed
description: The live server of a network, for what files cannot do
tags: [network, search]
card: MndFeed
moved_from: [/components/mndfeed/, /docs/mndfeed/]
---

# MndFeed

**MndFeed answers for a network live.** A network needs no server: [MndHub](/projects/mndhub/) publishes its search and feed as files.
Add MndFeed when you want what files cannot do.

| | Files, by MndHub | Live, by MndFeed |
|---|---|---|
| **What is new on another site shows** | At the next build, usually once a day | Within the hour, or at once when that site tells it |
| **Who can join** | Sites you list | Anyone you allow |
| **Private** | No | Yes, with a key |
| **Search** | In the reader's browser. Fine for some hundreds of pages | One question at a time, over any number |

## How it fits

```cards
show: around
of: MndFeed
title: What MndFeed works with
```

## Start

It reads the same `mnd.yaml` as MndHub. With a copy of [its repository](https://github.com/kotulc/mndfeed), `npm run demo` answers
for this network on your own machine.

| Page | What it covers |
|---|---|
| [Settings](https://github.com/kotulc/mndfeed/blob/main/docs/settings.md) | Who may join, who may read, and putting it online |
| [What it answers](https://github.com/kotulc/mndfeed/blob/main/docs/api.md) | The same answers as a hub's files, and the ping |
| [How it is kept safe](https://github.com/kotulc/mndfeed/blob/main/docs/security.md) | What is checked, and what to know before going online |
