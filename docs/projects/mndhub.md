---
title: MndHub
description: One search, one feed and one map over many separate sites, as plain files
cover:
  url: /_assets/gallery/mndfeed.jpg
  alt: The network page, with a card for each member site and what is new on them
tags: [network, search]
card: MndHub
moved_from: [/components/mndhub/, /docs/mndhub/]
---

# MndHub

**MndHub brings separate sites together and publishes the result as files.** Use it when you have more than one site and want them
found together. Each site stays where it is, with its own owner and its own repository.

```app
open: /get-started/network/
title: the network
image: /_assets/gallery/mndfeed.jpg
```

## What makes it different

- **A network is a list.** One file names the sites. Adding one is adding a line.
- **No server.** The search, the feed and the map are files. Git is how anything changes.
- **Members owe it nothing.** It reads what a site publishes anyway, and never writes to one.

## How it fits

```cards
show: around
of: MndHub
title: What MndHub works with
```

## Start

1. [Run your own](/advanced/run-your-own/): a home site and a list of the others.
2. [Publish it](/advanced/on-github-pages/) on GitHub Pages, or any host of files.
3. Need private sites, or answers the moment something changes? Add [MndFeed](/projects/mndfeed/).

## In the full docs

| | Page | What it covers |
|---|---|---|
| **Get started** | [The network](/get-started/network/) | What joining gives, and who is in this one |
| **Configure** | [Add your site](/configure/join/) | Be listed by a hub |
|  | [Settings](https://github.com/kotulc/mndhub/blob/main/docs/settings.md) | Everything `mnd.yaml` can hold |
| **Advanced** | [The network's files](https://github.com/kotulc/mndhub/blob/main/docs/files.md) | What a hub publishes, for your own tools to read |
|  | [Source](https://github.com/kotulc/mndhub) | The code |
