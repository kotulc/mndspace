---
title: Run your own
moved_from: /network/run-your-own/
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

The new folder has three starter [system cards](/configure/system-cards/) in `cards/`. Change them to your own, and the
diagrams follow.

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
| `npm run mnd read` | Prints the system as data, for a tool or an agent |
| `npm run mnd draw` | Saves a diagram as a picture |
| `npm run mnd publish` | Writes the home site and its search as files, for [GitHub Pages](/advanced/on-github-pages/) |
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

**With no server at all,** a space can be files on GitHub Pages: [On GitHub Pages](/advanced/on-github-pages/) says what that gives up.

A space is one container, so it runs wherever containers do and moves by copying one folder. Whatever the host, it needs:

| Needs | Because |
|---|---|
| To build the `Dockerfile`, and send HTTPS to port `4200` (or to the `PORT` it sets) | That is all there is to run |
| A disk at `/data` | It holds who joined, and the keys. Copy it to move the space |
| `MND_URL`, such as `https://space.example.org`, for the build and when it runs | Search results and invitations carry it |
| `MND_TRUST_PROXY: 1`, behind a proxy | The space then knows one visitor from another |
| `MND_ADMIN_KEY`, if you want to choose it | Left out, the space makes one: `/data/admin.key` |

**On a machine of yours, or any rented one,** with Docker:

```bash
MND_URL=https://space.example.org docker compose up --build -d
docker compose exec space cat /data/admin.key
```

Put a proxy with HTTPS in front of it, such as Caddy, and set `MND_TRUST_PROXY: 1` beside `MND_URL` in `compose.yaml`.

**On a host that builds from a repository:** put the folder on GitHub, point the host at it, and set the table above. For
[Render](https://render.com) that is written down already, in `render.yaml`: choose **New**, **Blueprint**, then your repository. Delete the
file if you go elsewhere; nothing else reads it. Choose a plan with a disk, since free ones forget who joined.

Build the space again when its own pages change. Sites that live elsewhere are read about once an hour, and each time
they publish.

## Let friends in

Send them the address and [Add your site](/configure/join). In `mnd.yaml`, `join` says what happens when they ask:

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
