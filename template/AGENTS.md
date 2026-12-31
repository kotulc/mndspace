# Writing system cards

This folder describes a system in cards. A card is a short Markdown file in `cards/`. The diagrams are made from the cards
alone. Write cards; do not draw the diagrams.

## Steps

1. Make one file in `cards/` for each part of the system. Start with 3 to 9.
2. Run `npm run -s mnd check`. Fix everything under **To fix**. Do what **Could say more** says where you know the answer.
3. Repeat until it says **Ready to publish**.
4. Run `npm start`, and open `http://localhost:4200/cards/`.

Add `--json` to `check` to get `{ ok, errors, advice, cards, lines }`. The command fails while there are errors.

To learn what a system is made of, run `npm run -s mnd read`. It prints every card, how they relate (`lines`) and what
passes between them (`flow`) as JSON. `npm run -s mnd read "Checkout"` prints one card and the cards next to it.

## A card

```md
# Checkout

type: service
status: active
description: Takes the order and the payment.
purpose: One place where a sale is made.
inputs: basket, card details
outputs: paid orders
maintains: open baskets
depends on: Payments
tags: sales

Anything else worth saying, in plain Markdown.
```

| Line | Says |
|---|---|
| `description` | What it is, in one sentence. **The only line a card must have** |
| `purpose` | Why it exists |
| `inputs`, `outputs` | What goes in and what comes out, with commas between. They [join the cards](#flow) |
| `depends on`, `embeds`, … | How it relates to another card ([below](#lines-between-cards)) |
| `maintains` | What it keeps |
| `type` | One or two words. Cards of a type share a color and an icon |
| `status` | `done`, `active`, `blocked` or `planned` |
| `tags` | Words to group cards by |
| `contains`, `part of` | The cards inside it, or the card it is inside. Say it on one side only |
| `icon`, `color` | Its own look, from `npm run -s mnd looks` |
| `url`, `repo` | Where to open it, and its source |
| `presentation` | A page that plays a presentation of it |
| any other line | Kept, and shown as written |

## Lines between cards

`cards/relations.md` lists how cards may relate here. **Use only those.** Write one as a line, then the other card's exact
name:

```md
embeds: Search
depends on: Payments, Ledger
```

- `check` tells you when a line is none of them, and when a name is no card. A name you mean, with no card of its own, is
  drawn as something outside the system.
- To add a relation, when asked to, add a heading to `cards/relations.md`:

```md
## replaces

description: Takes the place of the other.
color: green
```

## Flow

The main drawing follows the work through the cards. It comes from `inputs` and `outputs`, so **use the same words on both
sides**: `outputs: paid orders` on one card joins `inputs: paid orders` on another.

- Brackets add detail without changing the name: `docs (Markdown pages)` joins `docs`.
- Put the main cards inside one card for the whole system, with `contains: Checkout, Warehouse`. Its `inputs` are what a
  person supplies, and its `outputs` are what they get.
- `check` tells you when that card promises something no card inside it takes or gives.

## Parts

A heading with its own lines, inside a card, is a part of it:

```md
# Checkout
description: Takes the order and the payment.

## Basket
description: Holds what the customer picked.
outputs: basket
```

## Colors and icons

`cards/look.yaml` sets the look. Leave it alone unless asked. All of it is optional:

```yaml
color by: type                 # or tag, card, none
types:
  service: blue bolt           # a color, an icon, or both
cards:
  Checkout: green              # one card, by its name
show: [type, description]      # what a card shows under its name: also status, tags, parts
```

## The presentation

`npm run -s mnd deck` drafts one in `docs/_assets/system.md`. Show it on a page with a `stack` block:

````md
```stack
deck: /_assets/system.md
```
````

Then edit the file. Each slide is a `##` heading, a line of text, and one block:

````md
## How a sale is made

Each line says how one works with another.

```mndmap
layout: links
cards: [checkout, payments, ledger]
```
````

`cards` holds the ids that `check --json` lists.

| `layout` | Shows |
|---|---|
| `flow` | The whole pipeline. It takes no `cards`; `inside: shop` shows one card's own |
| `links` | The cards and how they relate |
| `profile` | One card: what goes in, what comes out, what it works with |
| `compare` | 2 to 4 cards, asked the same questions |
| `board` | Columns, with `by: status`, `type` or `tag` |
| `steps` | An order: first to last |
| `layers` | One on top of another |
| `grid`, `cards`, `numbers` | Cards side by side |

## A picture

`npm run -s mnd draw` saves a diagram as an SVG file, for a document or a pull request:

```bash
npm run -s mnd draw                                        # the flow through the whole system
npm run -s mnd draw "Checkout" -- --view connections       # one card and all it works with
npm run -s mnd draw -- --view relations --out docs/relations.svg
```

`--view` is `flow`, `relations`, `connections` (of one card) or `map`. `--theme dark` draws it on a dark ground.

## On a page

The same drawings go in any page in `docs/`, and only there: the cards make no pages. `card: Checkout` in a page's frontmatter
says the page is about that card. Here the block is called `cards`, and `layout` is called `show`:

````md
```cards
show: links
cards: [Checkout, Payments]
title: How a sale is made
```
````

`card: Checkout`, in place of `show`, gives all one card says.

## Rules

- One file for each card, named after it: `cards/checkout.md`.
- Keep a description under 200 letters.
- Say only what you know. Leave a line out rather than guess.
- When there are more than 12 cards side by side, put some inside others with `part of`.
