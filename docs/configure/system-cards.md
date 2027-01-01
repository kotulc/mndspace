---
title: System cards
moved_from: /network/system-cards/
description: Write short cards, and get diagrams to explore and to put on any page
---

# System cards

A system card says what one thing is: a service, a tool, a team, a step. You write the cards. The diagrams
are made from them, and so is a first draft of a presentation.

```md
# MndMap

type: player
description: Animated presentation of informative slides and stories.
purpose: Provide a surface for visual narrative and storytelling.
inputs: docs (Markdown pages and system cards)
outputs: presentations
```

Here is what this site's own cards say, drawn:

```cards
show: flow
title: How mndspace works
```

## Write some

Put one file for each card in a `cards` folder, in a space or in any project. Only a name and a description are needed.

```bash
npm run mnd card "Checkout" -- --description "Takes the order and the payment." --relations "depends on Payments"
npm run mnd check
npm run dev
```

| Command | Does |
|---|---|
| `mnd card "<name>"` | Makes a card, with any line given as an option |
| `mnd check` | Lists the cards and lines, and says what to fix and where |
| `mnd read` | Prints the system as data. `mnd read "Checkout"` prints one card and what is next to it |
| `mnd draw` | Saves a diagram as a picture (SVG). [Draw a diagram](#draw) |
| `mnd deck` | Drafts a presentation of the cards, to change and to [show on a page](#pages) |
| `mnd looks` | Lists the colors and icons |
| `mnd relations` | Lists how cards can relate, and adds the ones you name |
| `mnd guide` | Shows everything a card can say |

With `npm run dev`, a saved card shows in a few seconds.

## Put them on your pages [#pages]

The cards make no pages by themselves. A `cards` block draws them where you want them, and a drawing opens at the same place in
the diagram:

````md
```cards
show: links
title: How they relate
```
````

| To | Write |
|---|---|
| Say that a page is about a card | `card: Checkout` in its frontmatter. Drawings of the card then lead there |
| Show the presentation | A `stack` block with `deck: /_assets/system.md`, once `mnd deck` has made it |
| Explore all of it | Nothing: the diagram is at `/cards/` |

[Every drawing](https://kotulc.github.io/mndsite/advanced/specifications/system-cards/#blocks) a block can show is in MndSite's docs.

## Join them up

`inputs` and `outputs` make the drawing above. Where one card's output has the same name as another's input, a line joins them.

| Write | To |
|---|---|
| `outputs: published sites` on one card, `inputs: published sites` on another | Pass something from the first to the second |
| `docs (system cards)` | Say more about `docs`, and still join every other `docs` |
| `contains: MndFlow, MndMap` | Put cards inside this one. What it takes and gives stands at either end |

A card with a thick border opens: there is more inside. Give one `presentation: /a/page/` and it has **Present** on it; with nothing inside to open, it is drawn as a stack of slides.

`mnd check` says where a card promises something that no card inside it takes or gives.

## Choose how they look

`cards/look.yaml` holds the colors and what a card shows:

```yaml
color by: card
cards:
  MndMap: purple                 # a color, an icon, or both
show: [type, description, tags, parts]
```

| Setting | Does |
|---|---|
| `cards`, `types`, `tags` | Give a look to one card, or to all of a type or a tag. A card's own `color` and `icon` lines win |
| `show` | What a card shows under its name and icon. |

## Choose how they relate

Which relations matter depends on what you are describing, so you define them. `cards/relations.md` has a heading for each:

```md
# Relations

## depends on

description: Cannot do its work without the other.
color: blue

## embeds

description: Shows or holds the other inside itself.
also: includes, bundles
```

Then a card says `embeds: MndMap`. Start from common ones, or use words of your own:

```bash
npm run mnd relations                              # yours, and common ones to add
npm run mnd relations "extends, watches over"      # adds them to the file
```

| Line | Says |
|---|---|
| `description` | What it means. Readers see it in the legend |
| `color` | The color of its lines |
| `also` | Other words for the same thing |
| `found in: page links` | Draws it wherever pages of one site link to another |

## Have an agent write them

A new space holds `AGENTS.md`, a short guide an agent reads by itself. Ask for what you want:

> Read AGENTS.md, then write system cards for the code in ../my-project.

`mnd check --json` tells the agent what is wrong, so it can finish without you. `mnd read` gives it the whole system as
data, so it can answer questions about it without opening every file.

## Draw a diagram [#draw]

A page draws your cards with a `cards` block. For a document or a pull request, save a diagram as a picture:

```bash
npm run mnd draw                                       # the flow through the whole system
npm run mnd draw "Checkout" -- --view connections      # one card, and all it works with
npm run mnd draw -- --view relations --theme dark
```

`--view` is `flow`, `relations`, `connections` or `map`, and `--out` names the file.

## Across a network

Each project keeps its own cards. The network joins them:

- A project called the same as one of your cards is that card, with its own cards inside.
- `depends on: Ledger` finds the card called Ledger on any other site.
- A site with no cards is still a card. Links between two sites' pages join them where no card says more.
- This space's `relations.md` holds for every site.
- **Explore the network as a diagram**, on [the network's page](/get-started/network/), shows them all.
