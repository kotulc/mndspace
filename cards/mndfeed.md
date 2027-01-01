# MndFeed

type: server
status: active
icon: feed
tags: network

description: Answers for a network live, where files are not enough.

purpose: Private networks, sites that join by themselves, and news the moment it is published.

inputs: published sites, config (which sites are members), membership requests, search requests

outputs: project activity, search results

maintains: who has joined

depends on: MndHub

## Membership

description: Lets a site join by naming the network, and waits for the owner to say yes.
inputs: membership requests, config (which sites are members)
outputs: member sites

## Answers

description: Reads member sites as they change, and answers each search by itself.
inputs: member sites, published sites, search requests
outputs: project activity, search results
