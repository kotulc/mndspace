---
title: How it was made
moved_from: /this-site/how-it-was-made/
description: One canvas, a fixed set of blocks, and a page that decides their shape as you scroll
tags: [canvas, motion, mndsite]
related:
  - title: Configure it
    url: /customize/settings
---

# How it was made

The home page looks like an animation, but nothing on it is prerecorded. A small program redraws a fixed
set of blocks in every frame, and your scroll position tells it which shape they should make.

## Blocks that keep their identity [#identity]

There is one set of blocks. Block 12 on the first screen is still block 12 in the last one. Each shape is a function
that answers one question for every block: where do you stand, how big are you, how bright?

That is why the movement makes sense to the eye. A block isn't faded out and replaced by another. It goes
somewhere. The idea comes from [mndmap](/projects/mndmap), where a box that appears on two slides moves
between them.

## Scroll is the clock [#scroll]

The drawing stays in place while the text passes over it. The program measures where each section's words
are, and turns that into a number: 1.5 means halfway from the second section to the third.

- **A pause at each shape.** The middle part of every section holds still, so you can read.
- **A little lag.** The drawing eases toward your position, which smooths out a mouse wheel's jumps.
- **Staggered departures.** Blocks leave one after another, not all at once.

Scroll back and it all runs in reverse, because nothing is remembered. The position alone decides the picture.

## Why it looks digital [#digital]

The first version had tilted, colorful squares that floated around the headline. It looked like confetti.
The blocks were fine; the rules they followed were wrong. These replaced them:

| Before | Now |
|---|---|
| Tilted, rounded squares | Square corners, never rotated |
| Placed anywhere | Placed on a 24-pixel lattice |
| Four bright colors | Shades of one accent |
| Drifting on curves | Stepping one cell at a time |
| Flying in arcs | Moving along one axis, then the other |

Lines follow the same rules, so they turn at right angles like the traces on a circuit board.

## From Markdown to a moving page [#pipeline]

1. The home page is [a Markdown file](https://github.com/kotulc/mndspace/blob/main/docs/index.md). Each
   section carries a few lines of settings.
2. [mndsite](/projects/mndsite) splits it at the headings and hands each section's words and settings to a
   template.
3. The template decides how you go from one section to the next. The bar at the foot of the page changes it, with the same words.
4. The words are real HTML in the exported page, so search engines and screen readers get all of them.

The drawing itself needs no animation library. It began here, and is now part of MndSite, so any site can have a page like it.
[Landing pages](https://kotulc.github.io/mndsite/customize/landing/) lists every setting.

## The smaller touches [#touches]

- **The headline** opens from narrow to wide. It is set in Archivo, a typeface whose width can be animated.
- **The theme picker** spreads the new theme out from the button with the browser's view transitions.
  Where a browser lacks them, the theme simply changes.
- **Colors** come from the theme, so the drawing changes with the page.
- **The deck you can edit** is mndmap's own player. It reads the text again when you stop typing.

## Good manners [#manners]

- If your system asks for reduced motion, shapes change at once and nothing moves by itself.
- A button in the corner pauses the drawing for everyone else.
- It stops drawing when it is off screen or in a hidden tab.

To change any of this, see [Configure it](/customize/settings).
