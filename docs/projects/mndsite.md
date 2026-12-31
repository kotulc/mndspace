---
title: MndSite
description: Static sites from a folder of Markdown
cover:
  url: /_assets/gallery/mndsite.jpg
  alt: A documentation page built by MndSite, with its sections down the left and related pages down the right
tags: [publishing, static-site]
card: MndSite
moved_from: [/components/mndsite/, /docs/mndsite/]
---

# MndSite

**MndSite turns a folder of Markdown into a website.** Use it when you have writing to publish and want navigation, search and
a feed without building them. You are reading a site it built.

```app
open: https://kotulc.github.io/mndsite/
title: the MndSite docs
image: /_assets/gallery/mndsite.jpg
```

## What makes it different

- **The folder is the structure.** Move a file, and its address and place in the navigation follow.
- **Nothing is made up for you.** It shows the titles, labels and descriptions you wrote, and never generates its own.
- **Static output.** Any host that serves files will do.

## How it fits

```cards
show: around
of: MndSite
title: What MndSite works with
```

```stack
deck: /_assets/decks/mndsite.md
text: From a folder of Markdown to a static site, in one pass
```

## Start

1. Run `npx github:kotulc/mndsite init` in your folder. It writes the settings file.
2. Run `npx github:kotulc/mndsite dev` to see the site, rebuilt each time you save.
3. Run `npx github:kotulc/mndsite build`. The output is static files for any host.

## In the full docs

| | Page | What it covers |
|---|---|---|
| **Get started** | [Your first site](https://kotulc.github.io/mndsite/get-started/first-site/) | A first site, step by step |
|  | [Features](https://kotulc.github.io/mndsite/get-started/features/) | What it does, and where each part is explained |
| **Configure** | [Configuration](https://kotulc.github.io/mndsite/configure/configuration/) | Every setting and its default |
|  | [Frontmatter](https://kotulc.github.io/mndsite/configure/frontmatter/) | What a page can say about itself |
|  | [Deployment](https://kotulc.github.io/mndsite/configure/deployment/) | GitHub Pages, any static host, or a container |
| **Customize** | [Styling](https://kotulc.github.io/mndsite/customize/styling/) | Themes, colors and your own CSS |
|  | [Components](https://kotulc.github.io/mndsite/customize/components/) | What draws each page, and how to add your own |
| **Advanced** | [Site projects](https://kotulc.github.io/mndsite/advanced/site-projects/) | A site in its own repository, with apps and packages |
|  | [Source](https://github.com/kotulc/mndsite) | The code |
