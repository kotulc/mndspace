---
title: Add your site
moved_from: /network/join/
description: Be found in a network, and leave by asking or by taking a line out
---

# Add your site

A network is a list kept by its hub. To be in it, two things are needed:

1. **The hub lists you.** Ask its owner, or send a pull request that adds your address to the hub's `mnd.yaml`:

   ```yaml
   projects:
     - https://example.org/my-site/
   ```

2. **You name the hub,** so that your readers can search it too. In your `mndsite.yaml`:

   ```yaml
   network: https://hub.example.org/
   hub: { title: The hub, url: "https://hub.example.org/" }
   ```

The first is enough to be found. The second gives your site the globe in the search box, a way back, and `network` blocks:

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

Any site can be listed, whatever it is made with. The hub reads the pages in its sitemap, or the ones its first page links to.

## When your changes show

Publish as you always do. The hub reads your site the next time it is published itself, usually once a day.

## Files the hub shares

A hub can share files, such as a logo. `npx github:kotulc/mndhub pull` copies them into your `assets`, under `shared/`. Commit them with
your site, and run it again when you want the newer ones. The hub never changes your repository.

## What the network reads

Only what you already publish: your pages' titles, summaries, words, tags, links and media. It keeps a copy of the words
to search them, and always sends readers to your site. If your repository is public and your site names it, its Feed page also shows
how many commits there were lately.
