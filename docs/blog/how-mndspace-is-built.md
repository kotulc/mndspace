---
title: How mndspace is built
description: The home of the mnd projects is one of their users. Here is what it is made of, and what it changed.
date: 2026-12-26
tags: [mndsite, mndmap]
related:
  - title: mndsite
    url: /projects/mndsite
  - title: mndmap
    url: /projects/mndmap
---

# How mndspace is built

mndspace has two jobs. It introduces the mnd projects, and it uses them in a way their own docs don't.
A documentation site is easy ground for mndsite. A home page with a moving stage is not.

## One set of blocks

The home page has a single drawing with 48 blocks. They start scattered. As you scroll they become a model,
a slide, a page and, last, the mnd mark. No block is added or removed along the way, though a few hide when
a shape has no use for them.

The idea comes from mndmap, where a block that stays between two slides moves to its new place. The home
page applies it to the whole story. [How it was made](/this-site/how-it-was-made) explains the drawing,
including the first version that looked like confetti.

## A page you can edit as text

The home page is a Markdown file. Each heading starts a section, and a few lines of settings say which shape
the blocks should take. You can even draw a shape by typing it. [Configure it](/this-site/configure) lists
everything that can change.

Visitors can edit something too. Further down is a text box beside a deck, and mndmap reads the text again as
you type. If you make a mistake, the last good deck stays up and the problem is named by its section.

## What it changed in mndsite

Several things were missing, and each one went into mndsite instead of being worked around here:

- **Landing pages.** A page can take the full width, and its sections can be written in Markdown.
- **Your own colors.** A site can set the exact colors and corners of each theme in its config.
- **Text links in the navbar.** Until now it only took icons.
- **A page index for components.** The gallery and the list of recent posts are read from it when the site is
  built.

Using it this way also turned up two smaller problems, now fixed. A font in a site's components folder broke
the build, and several links to GitHub all looked the same in the sidebar.

Any mndsite project can use these. That is the arrangement from here on: when this site needs something, the
tools get it first.
