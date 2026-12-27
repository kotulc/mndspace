---
title: How a checkout works
description: One order, from the cart to a parcel, as a page of notes
---

# How a checkout works

One order, from the cart to a parcel. Everything below is ordinary Markdown: GitHub draws the diagrams,
[mndmap](https://kotulc.github.io/mndmap/) plays them and [mndflow](https://kotulc.github.io/mndflow/) opens them.

## The parts, and the way through them

A request enters at one door and leaves as a payment and a parcel.

```mermaid
flowchart LR
  customer([Customer]) -->|checks out| gateway
  subgraph shop[Shop]
    gateway[Gateway] -->|routes| storefront[Storefront]
    storefront -->|pay| payments[Payments]
    storefront -->|placed| orders[Orders]
    orders -->|reserve| inventory[Inventory]
    orders -->|ship| shipping[Shipping]
  end
  payments -->|charge| card[Card processor]
  shipping -->|book| carrier[Carrier]
```

1. The customer checks out through the gateway.
2. The gateway hands the cart to the storefront.
3. The storefront asks Payments for the money.
4. Payments charges the card processor.
5. The storefront writes the order to Orders.
6. Orders tells Inventory to reserve the stock.
7. Orders tells Shipping to send it.
8. Shipping books the carrier.

## The same checkout, message by message

Read down: each row happens after the one above it.

```mermaid
sequenceDiagram
  actor Customer
  participant Gateway
  participant Storefront
  participant Payments
  participant Inventory
  Customer->>Gateway: check out
  Gateway->>Storefront: start
  Storefront->>Payments: charge
  Payments->>Inventory: reserve
  Inventory-->>Storefront: reserved
```
