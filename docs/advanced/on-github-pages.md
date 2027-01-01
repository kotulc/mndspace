---
title: On GitHub Pages
description: A network with no server, published by a push
related:
  - title: Run your own
    url: /advanced/run-your-own/
  - title: A network published this way
    url: https://kotulc.github.io/
---

# On GitHub Pages

GitHub Pages is free, needs no upkeep, and serves the search, the feed and the map of all your sites.

## Set it up

1. Make the hub, in the repository that is to be the front: `npx github:kotulc/mndhub init .`
2. In `mnd.yaml`, name the address and the sites. A site must be online already to be read:

   ```yaml
   title: My network
   url: https://example.github.io/
   home: .
   projects:
     - https://example.github.io/my-project/
     - { at: ../my-shop, live: https://example.github.io/my-shop/, look: own }
   ```

3. In the repository's **Settings**, **Pages**, set **Source** to **GitHub Actions**.
4. Push. `.github/workflows/publish.yml` is there already.

It is published on each push, and once a day to see what is new on the other sites. GitHub stops a daily run after 60 days with no
change to the repository; a push, or **Enable workflow** under **Actions**, starts it again.

## Another host

The workflow only runs one command, so any Git host with a build step and a file host will do:

```bash
npm install
npx mnd publish --out dist
```

Keep `.mnd/published.db` between runs. It is how a run knows what is new since the last.

## Let the other sites search it too

A site that names the network has the same search box, and a way back. Two lines in its own `mndsite.yaml`:

```yaml
network: https://example.github.io/
hub: { title: My network, url: https://example.github.io/ }
```

Do this once the network is online.

## Keep a site's own colors

Here, with `npm run dev`, the sites wear the home site's theme. `look: own`, beside a site in `mnd.yaml`, leaves it its own. Online, every
site has the look it was published with.
