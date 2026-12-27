# A thought, told

Change this text and watch the deck.

## It starts loose

An idea and a question.

```mndmap
nodes:
  - { id: idea, label: An idea }
  - { id: ask, label: A question }
edges:
  - { from: idea, to: ask }
```

## Then it takes shape

What was there moves; what is new fades in.

```mndmap
nodes:
  - { id: idea, label: An idea }
  - { id: ask, label: A question }
  - { id: model, label: A model }
  - { id: site, label: A page, colour: 1 }
edges:
  - { from: idea, to: model }
  - { from: ask, to: model }
  - { from: model, to: site, flow: true }
builds:
  - show: [site, model->site]
    mark: [site]
    text: One key press shows one thing.
```
