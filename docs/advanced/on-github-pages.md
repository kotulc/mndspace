---
title: On GitHub Pages
description: A network with no server, its search and its news written as files
related:
  - title: Run your own
    url: /advanced/run-your-own/
  - title: A network published this way
    url: https://kotulc.github.io/
---

# On GitHub Pages

A space can be published as files alone. GitHub Pages is free, needs no upkeep, and serves the search, the feed and the diagram of
all your sites with it.

## Files or a server

| | Files | [A server](/advanced/run-your-own/#put-it-online) |
|---|---|---|
| **One search, one feed, one diagram** | Yes | Yes |
| **What is new on another site shows** | At the next build, once a day unless you change it | Within the hour, or at once when that site publishes |
| **Who can join** | Sites you list yourself | Anyone you allow |
| **Private** | No | Yes |
| **Search** | The whole index is sent to the reader's browser. Fine for some hundreds of pages | Answers one question at a time |

## Set it up

1. Make the space, in the repository that is to be the front: `npx github:kotulc/mndspace init .`
2. In `mnd.yaml`, name the address and the sites. A site must be online already to be read:

   ```yaml
   title: My network
   url: https://example.github.io/
   home: { at: ., name: home }
   projects:
     - https://example.github.io/my-project/
     - { at: ../my-shop, live: https://example.github.io/my-shop/, look: own }
   join: closed
   ```

3. Add `.github/workflows/pages.yml`:

   ```yaml
   name: Publish
   on:
     push: { branches: [main] }
     schedule: [{ cron: "17 9 * * *" }]
     workflow_dispatch:
   jobs:
     publish:
       uses: kotulc/mndspace/.github/workflows/publish.yml@main
       permissions: { contents: read, pages: write, id-token: write }
   ```

4. In the repository's **Settings**, **Pages**, set **Source** to **GitHub Actions**.
5. Push.

## Try it here first

```bash
npm run mnd publish -- --out dist
npx serve dist
```

`npm run dev` still serves the space with everything a server does.

## Let the other sites search it too

A site that names the network has the same search box, and a way back. Two lines in its own `mndsite.yaml`:

```yaml
network: https://example.github.io/
hub: { title: My network, url: https://example.github.io/ }
```

Do this once the network is online.

## Keep a site's own colors

Folders in a space wear the home site's theme. `look: own`, beside a site in `mnd.yaml`, leaves it its own.
