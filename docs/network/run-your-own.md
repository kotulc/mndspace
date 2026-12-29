---
title: Run your own
description: A home page and a search for all your projects, on your machine or online
---

# Run your own

A space is a folder with a list of your projects. It builds them, serves them at one address and searches them all.

You need [Node](https://nodejs.org) 22.16 or later, and [Git](https://git-scm.com).

## Start

```bash
npx github:kotulc/mndspace init my-space
cd my-space
npm install
npm start
```

Open `http://localhost:4200`. The first start also shows a **key**, which signs you in to manage the space at
`http://localhost:4200/-/admin`.

## Say how it works

The new folder has three starter [system cards](/network/system-cards/) in `cards/`. Change them to your own, and the diagram,
the presentation and the pages follow.

## Add projects

```bash
npm run mnd add ../my-project                    # a folder on this machine
npm run mnd add https://example.org/my-project/  # a site that is already online
```

A folder can be an MndSite project, a folder of Markdown, a folder with only a `cards` folder in it, or a
site that is already built. The list is in `mnd.yaml`,
which you can also edit by hand.

| Command | Does |
|---|---|
| `npm start` | Builds what changed and serves the space |
| `npm run dev` | The same, and builds again when you change a file |
| `npm run mnd check` | Checks every card, and says what to fix |
| `npm run mnd list` | Shows every site and who is waiting to join |
| `npm run mnd approve <name>` | Lets a waiting site in |
| `npm run mnd remove <name>` | Takes a site out |

## Put it online

Others can only join a space they can reach, so it needs a public address. Folders outside the space do not go
online with it. Give those projects a `live` address, and the space reads them there:

```yaml
projects:
  - { at: ../my-project, live: https://example.org/my-project/ }
```

**On Render:** put the folder in a GitHub repository. In [Render](https://render.com), choose **New**, then
**Blueprint**, then your repository. The folder's `render.yaml` sets up the rest. Your admin key is under
**Environment**, as `MND_ADMIN_KEY`. It uses a paid plan, since a free one has no disk to remember who joined.

**On any machine with Docker:**

```bash
MND_URL=https://space.example.org docker compose up --build -d
docker compose exec space cat /data/admin.key
```

Put a proxy with HTTPS in front of it, such as Caddy, and set `MND_TRUST_PROXY: 1` beside `MND_URL` in `compose.yaml`.

## Let friends in

Send them the address and [Add your site](/network/join). In `mnd.yaml`, `join` says what happens when they ask:

| `join` | Means |
|---|---|
| `approve` | They wait until you approve them at `/-/admin` |
| `open` | They are in at once |
| `closed` | Only you add sites |

A site can only join if it names your space itself, so nobody can add a site that is not theirs. To let some in
without waiting, list where their addresses start: `trust: https://friend.github.io/`.

## Keep it inside a team

```yaml
access: private
join: closed
```

Nothing is shown without a key. `npm run mnd key reader` prints the one to give your team; yours still manages the
space. Sites on your own network can be added by address, such as `http://wiki.local/`. Search works on the sites
the space serves and on its own page, not from sites elsewhere, which cannot sign in.
