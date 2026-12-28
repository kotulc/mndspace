# Shared features across the mnd projects

A feature the projects share is built once, in mndsite or mndmap, and any site turns it on in Markdown or config. No
project keeps its own copy. This list says what is shared now and what comes next.

## Where a shared feature lives

| Kind | Lives in | A site uses it by |
|---|---|---|
| Page furniture: navbar, ribbon, layouts | mndsite | a config key or frontmatter |
| Something in a page: a stage, a stack | mndsite, as a fenced block | writing the block in any `.md` page |
| Drawing and playing cards | mndmap | nothing: mndsite's blocks use it |
| Colours, type, corners | mndmap's `theme.css` | `theme` in config |
| A list of projects | mndspace | an entry in the space's list |

A shared feature is done when it works on a plain Markdown page, follows every theme, works on a phone and with a
keyboard, and is checked in Safari as well as Chromium.

## Working now, not yet released

| Feature | What it does |
|---|---|
| **Ribbon** | One centred row of the site's own sections. It never leads to another site |
| **App bar in the ribbon** | An app gives its title and controls to the ribbon, so an app page has no second bar. MndMap and MndFlow both do |
| **Icon navbar** | Brand, search and icons only, with a docs icon on each project. A project opens on its app |
| **Stage** | Projects or pages one at a time, large |
| **Stack** | A deck, or a folder of pages, closed as a pile of cards that opens full screen |
| **Search and tags** | The search box answers under itself on any page. Tags are chosen in it (`#` lists them) or from chips, and combine |
| **Plots and figures** | A slide draws a plot from a small table or a CSV file, or shows a picture with notes on it |

## Next

In order. The first two wait on the system card content, so the format is settled on real cards.

1. **System cards.** One format all the projects read: a name, a type, a required one-sentence summary, sections and links.
   A check that names what is missing.
2. **A model-arlu deck** made of real cards, as the test of 1 and of plots and figures.
3. **Stacks everywhere.** MndFlow shows a model's stories as stacks, in place of its in-editor tours.
4. **Embedded players replaced by stacks**, since a player inside a page is often blank and awkward to use.
5. **Deck templates.** Ordered slides with their visuals chosen, and cards left to fill in.
6. **Site identity.** Each site publishes its name, line, icon and preview picture, so a stage fills itself in.
7. **The `mnd` command.** `init`, `add`, `dev` and `publish`, from the prototype.

## Later

- A gallery layout with filters, for more projects than a stage can hold.
- Links between projects in a short form, such as `mnd:mndflow/guide`.
- Search across a space, from mndfeed.
