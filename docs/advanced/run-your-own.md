---
title: Run your own
moved_from: /network/run-your-own/
description: A home page and a search for all your sites, published as files
---

# Run your own

A hub is a site with a list of others. It is published as files, and brings them all into one search, one feed and one map.

You need [Node](https://nodejs.org) 22.16 or later, and [Git](https://git-scm.com).

## Start

```bash
npx github:kotulc/mndhub init my-space
cd my-space
npm install
npm run dev
```

Open `http://localhost:4200`.

## Say how it works

The new folder has three starter [system cards](/configure/system-cards/) in `cards/`. Change them to your own, and the
diagrams follow.

## Add sites

```bash
npm run mnd add https://example.org/my-project/  # a site that is online
npm run mnd add ../my-project                    # a folder on this machine
```

The list is in `mnd.yaml`, which you can also edit by hand. A folder can be an MndSite project, a folder of Markdown, a folder with
only a `cards` folder in it, or a site that is already built. Folders are for working here: give each its published address too, and
the hub reads it there once it is online.

```yaml
projects:
  - { at: ../my-project, live: https://example.org/my-project/ }
```

| Command | Does |
|---|---|
| `npm run dev` | Builds the whole network here and serves it, and again when you change a file |
| `npm run mnd list` | Shows every site |
| `npm run mnd remove <name>` | Takes a site out |
| `npm run mnd publish` | Writes the home site and the network's files |
| `npm run mnd check` | Checks every card, and says what to fix |
| `npm run mnd read` | Prints the system as data, for a tool or an agent |
| `npm run mnd draw` | Saves a diagram as a picture |

## Put it online

[On GitHub Pages](/advanced/on-github-pages/) takes a push. Any other host of files will do too: it needs what `mnd publish` writes.

## When files are not enough

[MndFeed](/projects/mndfeed/) answers for the same list live: a private network, sites that join by themselves, and news at once.
