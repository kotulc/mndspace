# MndHub

type: hub
status: active
icon: hub
tags: publishing, network

description: Lists the sites of a network, and publishes one search, one feed and one map of them all.

purpose: Independent sites are found together, with no server to run.

inputs: published sites, config (which sites are members), assets

outputs: project activity, search results

maintains: list of member sites

depends on: MndSite, MndFlow

## List

description: Names each member site by its address. Adding a site is adding a line.
inputs: config (which sites are members)
outputs: member sites

## Reader

description: Visits each member site and keeps what it publishes: pages, cards, media and news.
inputs: member sites, published sites
outputs: page index

## Publisher

description: Writes what was read as files, for any host: search, feed, and everything there is with its relations.
inputs: page index, assets
outputs: project activity, search results
