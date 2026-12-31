# Hosting mndspace.io with MndFeed

Today mndspace.io is a set of files on GitHub Pages. Any host of files can serve those. Search over all sites, the network's
activity and `/api/system` need MndFeed, a small server, so the two run together as one container.

## What it needs from a host

Nothing here belongs to one host. It takes any that can:

- build a `Dockerfile` and keep it running, in 512 MB of memory;
- keep a disk at `/data` between versions, 1 GB is plenty;
- send HTTPS to the container's `PORT` (4200 unless set);
- set `MND_URL`, the public address, for the build and when it runs, and `MND_ADMIN_KEY`.

| Host | What there is for it |
|---|---|
| A server of your own, or any rented one, with Docker | `compose.yaml`, and a proxy with HTTPS in front, such as Caddy, with `MND_TRUST_PROXY: 1` |
| Render | `render.yaml` |
| Another that builds from a repository | The list above, in its own settings |

To move: copy `/data`, start the container at the new host, and point the domain there. `render.yaml` is the one file about a
host, and can be deleted.

GitHub Pages keeps publishing throughout, so each step can be undone.

## 1. Start it at the host's own address

1. Start the container as above. On Render: **New**, **Blueprint**, and choose this repository.
2. Wait for the first version. It fetches MndSite and builds this site.
3. From this folder, check it all at once, with the address the host shows:

   ```bash
   npm run hosted -- https://the-address-it-shows
   ```

4. Sign in at `/-/admin` with `MND_ADMIN_KEY`.

## 2. Move the domain

1. At the host: add `mndspace.io` and `www.mndspace.io` as its domains. It says which records to make.
2. In GitHub: this repository's **Settings**, **Pages**, and remove the custom domain.
3. At the domain's DNS: remove the four `A` records to `185.199.…` and any `AAAA` records, and make those the host asked for.
   On Render that is an `ALIAS` or `ANAME` from `mndspace.io` to the `onrender.com` address, or an `A` record to `216.24.57.1` if there is
   neither, and `www` as a `CNAME` to the same address.
4. Set `MND_URL` to `https://mndspace.io` and build again: the pages hold their address.
5. Run the check on `https://mndspace.io`.

To go back, put the `A` records and the custom domain in GitHub back.

## 3. Join the projects

Add one line to `mndsite.yaml` in mndsite, mndmap and mndflow, after step 2 and not before:

```yaml
network: https://mndspace.io/
```

Their search boxes then ask MndFeed, and each publish tells it at once. They are on the list in `mnd.yaml`, so they
need no approval.

## Good to know

- With one disk, a new version usually stops the old one first: expect a few seconds without an answer.
- After a change in MndSite alone, build without the cache (`docker compose build --no-cache`, or Render's **Clear build cache &
  deploy**). Docker otherwise keeps the MndSite it fetched last time.
- The disk holds who joined and what the owner decided. Keep a copy of it. Render makes one each day.
