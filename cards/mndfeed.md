# MndFeed

type: index
status: active
icon: feed
tags: backend, network

description: The search index and backend supporting MndSpace, member feeds, and site cross-linking and association.

purpose: The "brains" behind mndspace. Supports association between projects and enables the mndspace to integrate new member projects.

inputs: published sites, config (which sites are members), membership requests, search requests

outputs: project activity, search results

maintains: ordered index of member sites

depends on: MndFlow

## Membership

description: Lets a site join by naming the index, and waits for the owner to say yes.
inputs: membership requests, config (which sites are members)
outputs: member sites

## Search

description: Finds pages, cards and decks across every member site.
inputs: search requests, page index
outputs: search results
depends on: Reader

## Reader

description: Visits each member site and keeps what it publishes: pages, cards, decks and news.
inputs: member sites, published sites
outputs: page index, project activity
depends on: Membership
