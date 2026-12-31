---
title: Add your site
moved_from: /network/join/
description: Join a network with one line, and leave by taking it out
---

# Add your site

You need the address of the network, such as `https://index.example.org/`. Whoever runs it can tell you.

## A site made with MndSite

Add one line to `mndsite.yaml`, then publish as you always do:

```yaml
network: https://index.example.org/
```

Publishing asks the network to let you in. Its owner may have to approve you first. After that:

- the globe in your search box searches the whole network
- each time you publish, the network reads your site again
- a `network` block on any page lists its projects, news or charts

````md
```network
show: activity
limit: 5
```
````

| Setting | Can be |
|---|---|
| `show` | `projects`, `activity` or `charts` |
| `title` | a heading over the list |
| `limit` | the most to list |
| `kind` | with `projects`: `project`, `study` or `site` |
| `play` | with `charts`: the page of your site that holds MndMap, such as `/app/` |

## Any other site

Put this inside the `<head>` of your first page:

```html
<link rel="mnd-network" href="https://index.example.org/">
```

Then open the network's address followed by `/-/`, and send yours under **Add your site**. The network reads the
pages in your sitemap, or the ones your first page links to.

## Leaving

Take the line out and publish. The network drops your site the next time it reads it, within about an hour.

## What the network reads

Only what you already publish: your pages' titles, summaries, words, tags and links. It keeps a copy of the words
to search them, and always sends readers to your site.
