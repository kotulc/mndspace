# One package from the mnd projects

Status: agreed in outline on 2026-12-27, with working prototypes. Nothing here is published or merged. The features the
projects share, and their order, are in [the roadmap](ROADMAP.md).

## The proposal in short

1. **A card is the unit.** One small Markdown file about one thing, or a page of a site. Everything else shows cards.
2. **mndmap puts cards in order.** A deck lists cards and picks a visual for each slide: a grid, steps, a comparison,
   layers, numbers or a diagram.
3. **mndflow explores how cards relate.** It stays about diagrams and systems, and the reader chooses where to go.
4. **mndspace presents the projects.** A list of projects becomes a hub with one theme, templates and a gallery.

| Project | Owns | Hands on |
|---|---|---|
| **mndmap** | Decks: ordered cards, the visuals, the movement between them, the editor | A link to a part, to mndflow |
| **mndflow** | Exploring: structures, cards, diagrams and plots, and moving between them | A route through a model, to mndmap |
| **mndspace** | The list of projects, the hub, themes, deck templates and the gallery | The space's manifest, to mndfeed |
| **mndfeed** (now trendly) | Feeds, the blog reader, search across published sites | Search results, to every site's search bar |
| **mndsite** | The engine: one folder in, one site out | Pages, links and search text, to the others |

### Decided

- Tours leave mndflow's editor and play in mndmap.
- mndsite is presented as the engine behind mndspace.
- Each project keeps its own address, and the hub links to them.
- The `mnd` command lives in the mndspace repository. mndflow's own command becomes `mnd flow`.
- Plots and images are the next visuals.
- Every card has a one-sentence summary.
- The next example deck is about model-arlu, with real content.
- Projects are shown on a stage. Studies have their own, apart from the projects.
- The ribbon moves between the sections of one site and never leaves it. A docs icon in each project's navbar opens its docs.
- Names are written MndSpace, MndFlow, MndMap and MndSite. Commands and repositories stay in lower case.
- The navbar holds the brand, search and icons. Text links go in the ribbon.

### Set aside for now

- **The shop and checkout examples.** They say nothing of value. They give way to real subjects.
- **The embedded player.** It often looks blank and is awkward to use in a page. One way forward: a person writes the
  cards, and ready-made visual templates and themes present them.

## Cards and visuals: the part to work on together

![One set of cards shown six ways](images/visuals.png)

This works now, on mndmap's `card-visuals` branch. The first four pictures use the same card files. Changing a slide from one to
another is one word in its Markdown, and cards that stay glide to their new places.

- **A link in a card is a line in a diagram.** `[payments](payments.md "pay")` reads as a normal link, and draws a line
  named "pay". The words and the picture cannot drift apart.
- **Pages of a live site work as cards too**, with their titles, summaries and links.
- **mndflow reads nearly the same file.** It already takes Markdown cards with a name, a type and text. It does not yet
  turn their links into lines.

### How a person and an agent share the work

![The editing panel beside a slide](images/editor.png)

My starting idea is that an agent drafts and you direct. The agent writes cards and picks visuals. You open the deck,
press Edit, and:

- change the visual, with a suggestion for what fits these cards
- reorder the cards and slides, or fix the words
- leave a note, such as "too much text on payments". It is kept in the page as a comment, which readers never see, and
  the agent works through the notes next time.

Everything you do is a small change to a Markdown file, so either of you can pick it up from there.

## Why the tours lose people

The sentences describe movement, but the picture shows boxes. "The gateway routes it to the storefront" plays over a
map that draws no lines, so two boxes get a blue ring and the reader has to work out the rest. Boxes also open and
close between stops, which moves everything else, while the panel on the right changes its title, card and small map
at every step. mndflow's own checker already warns about this: "steps lines on the treemap, which draws none".

![The same three sentences in today's tour and in the prototype story](images/tour-before-after.png)

The prototype reads the same presentation from the same model file and follows three rules:

- **The picture shows what the sentence says.** Each step lights one named line and the parts at both ends.
- **Nothing moves except the camera.** The whole route is laid out once, for every stop.
- **One thing changes at a time.** There is one caption and no side panel.

### Where the hand-off is

- **Being led through something in order** is mndmap's job. **Choosing where to look** is mndflow's.
- mndflow's ▶ opens the story in mndmap's player. Closing it returns to the model.
- A story links to `app/?open=<part>`, and mndflow opens at that part. The prototype includes this
  as a small patch ([screenshot](images/story-to-model.png)).
- Presentations stay written in the model file, so renaming a part still renames it in the story.

This replaces the decision that a tour plays inside the editor (2026-12-13). The story is still the first thing a new
reader of a model sees (2026-11-21), just in the player.

## What Mermaid does better, and what to take from it

![The same diagrams drawn by Mermaid and by mndflow](images/mermaid-mndflow.png)

| | Mermaid | mndflow today |
|---|---|---|
| Line names | On every line | Some missing ("checkout" and "charge" in the saga), some overlapping |
| Text size | Fills the space it has | Small, with large empty margins |
| Contrast | Light lines on dark | Green on near-black |
| Extras | None | Grid, badges and a legend, needed or not |
| Writing one | A few lines of text in a page | A model file, or the editor |
| One model, many diagrams | No, each is drawn separately | **Yes** |
| Opening a part to see inside | No | **Yes** |

mndflow should keep the last two and adopt these rules for every diagram, in mndmap too:

1. Every line that has a name shows it, and names never overlap or get cut off.
2. A diagram opens at a readable size. If it cannot fit, it opens on its main part rather than shrinking.
3. Lines are as easy to see as text. Color marks a kind or the current step, never the background structure.
4. A legend appears only when two or more colors need explaining.
5. The same kind of thing looks the same in Mermaid, mndmap and mndflow.

mndmap broke rule 3 as well. Its lines are clearer on the `card-visuals` branch.

## Diagrams from documentation

![One Markdown page read, played and explored](images/one-page-three-ways.png)

[The example page](prototype/space/checkout/index.md) has two Mermaid diagrams and a numbered list. GitHub draws it
as it is. The prototype turns the same file into a story, where each list item lights the line it names, and into a
model that passes mndflow's checks without errors.

Mermaid is the way in, not a replacement for the model format. It cannot say what a part *is*, so a model started
from a page is added to in mndflow. I recommend the page stays the source until someone chooses to continue in
mndflow, because syncing both ways is where this would get hard.

## A space from a list

```yaml
home: ../mndspace                               # the marketing site, at the root
projects:
  - ../mndflow                                  # a folder on this machine
  - at: https://kotulc.github.io/mndsite/       # a site that is already live
studies:
  - at: https://kotulc.github.io/model-arlu/
```

![The projects stage](images/space-hub.png)

From this list the prototype joins six sites, three local and three live:

- **the real home page at the root**, with the three tools on a stage at `/projects/` and the research on its own at
  `/studies/`. Decks sit under them as stacks that open full screen. Both are blocks any mndsite page can use
- **one banner:** every local site gets the home's theme and search
- **one search** over all of them, in mndsite's existing search bar ([screenshot](images/space-search.png))

Every site already publishes its pages, links and search text, and mndsite's "search all sites" button accepts any
service that answers in the same format. Locally the space answers it. Once published, mndfeed does.

The commands I would ship, as one `mnd` tool:

| Command | Does |
|---|---|
| `mnd init` | Starts a space |
| `mnd add <folder or address>` | Adds a project |
| `mnd dev` | Runs the whole space on this machine and rebuilds on change |
| `mnd publish` | Publishes the hub. Each project keeps its own repository and address |

### What is missing today

- **Sites do not say who they are.** They publish their pages but not their own title, description or icon.
  model-arlu's description came out wrong until I put it in the list. This is the first thing to fix.
- **The projects barely link to each other.** mndflow and mndmap link only to mndspace.
- **Links between projects are full web addresses.** A short form such as `mnd:mndflow/guide` could point to the local
  copy while you work and to the live site once published.

### One banner, without crowding the header

![The ribbon under the navbar](images/ribbon.png)

The ribbon is in mndsite as an option, on the `app-chrome` branch. `display.ribbon: pages` shows a site's
main sections. A list of links shows a chosen few. It never leads to another site. The header keeps the brand,
search and icons. With `ribbon: app` it carries an app's title and controls and
no links, as in MndFlow and MndMap, lined up under the brand and the icons.

### Themes and templates

Most of mndspace can be a template. mndsite already takes its colors, corners and font style from the config, over
four base themes (light, dark, modern, neo). What is left is packaging. A template would be a folder that
`mnd init --template <name>` copies:

| Part | Is |
|---|---|
| Theme | A base theme and the few values that differ from it |
| Home page | A Markdown landing page, or a plain hub |
| Deck templates | Ordered slides with their visuals chosen and cards left to fill in |

I would start with three: a **product suite** (mndspace itself), a **research notebook** (model-arlu) and a **portfolio**.
The moving blocks on mndspace's home page are its own component, so a template would include them as an option.

## Order of work

Each step is useful by itself.

1. **Cards and visuals.** Settle the card format, the set of visuals and the editing loop with you. Everything after
   this depends on them.
2. **Stories.** mndflow's ▶ opens a story in mndmap's player, and `?open=` brings a reader back to the part.
   Remove the in-editor tour once the story has replaced it.
3. **mndflow for exploring.** Read the same cards, turn their links into lines, and apply the diagram rules above.
4. **Site identity.** mndsite publishes each site's title, description, icon and address.
5. **The space.** Turn the prototype into `mnd init`, `add`, `dev` and `publish`, with the first templates.
6. **mndfeed.** Rename trendly and have it read a space's manifest, so adding a project to a space also adds it to search.

Reading Mermaid from Markdown fits in step 1 or 3, whichever needs it first.

## Still open

**Where should cards be edited?** The panel edits the slide. Editing a card's own file there is possible, but it changes
every deck that uses the card.

## Try the prototype

From `proposals/unify/prototype/space`:

```bash
export MNDSITE=../../../../../mndsite-landing   # until its app-chrome branch is merged
node space.mjs build                            # about a minute
node space.mjs serve                            # http://localhost:4200
```

For cards and visuals, open http://localhost:4200/mndmap/play/?deck=../samples/shop/deck.md and press **Edit**. This
needs mndmap on its `card-visuals` branch, with `npm run build:site` run once.

The space no longer shows the generated stories, as both are about the invented shop. Their files are still in `stories/`.

To regenerate the stories, from the mndflow folder:

```bash
P=../mndspace/proposals/unify/prototype
npx vite-node $P/story.ts samples/example.json Overview "Tour the shop" shop.deck.json
npx vite-node $P/page.ts $P/space/checkout/index.md out
```

### What the prototype does not do

- The editor saves by downloading the page. It does not write to the folder, and it cannot add a card yet.
- On a phone, a comparison lists its cards but does not line up what is inside them.
- mndmap has no automated tests, so the visuals and the editor were checked only by driving them in a browser.
- Stories were tried on one tour and one page. Long or heavily branching routes are untested.
- The Mermaid reader knows simple flowcharts and sequence diagrams. It reports other diagram types and most lines it
  cannot read, and skips them.
- Its sequence slide has no phone layout.
- A route's opening view is small when embedded in a page, and readable once presented.
- `space.mjs` has no watch mode, no `publish`, and no automated tests.
