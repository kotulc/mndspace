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
a slide, a page, a grid of learning units and, last, the mnd mark. No block is added or removed along the
way, though a couple hide behind others at the end.

The idea comes from mndmap, where a block that stays between two slides moves to its new place. The home
page applies it to the whole story. The drawing is a canvas that reads its colors from the shared theme, so
it changes with the rest of the page when you switch themes.

If your system asks for reduced motion, the blocks stop drifting and change places at once. There is also a
pause button in the corner of the stage.

## A deck you can edit

Further down is a text box beside a deck. The text box holds the entire source, and mndmap reads it again as
you type. If you make a mistake, the last good deck stays up and the problem is named by its section.

It took one small component, because the reader and the player are already separate parts of mndmap.

## What it changed in mndsite

Three things were missing, and each one went into mndsite instead of being worked around here:

- **Landing pages.** `layout: landing` gives a page the full width, with only its own components.
- **Text links in the navbar.** Until now it only took icons.
- **A page index for components.** The home page lists recent posts from it when the site is built.

Using it this way also turned up two smaller problems, now fixed: a font in a site's components folder broke
the build, and several links to GitHub all looked the same in the sidebar.

Any mndsite project can use these. That is the arrangement from here on: when this site needs something, the
tools get it first.
