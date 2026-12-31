# Shop

type: site
status: active
description: Everything between a basket and a parcel.
inputs: baskets, card details
outputs: parcels, receipts
contains: Storefront, Checkout, Payments, Warehouse, Ledger

# Storefront

type: app
status: done
tags: customer
description: Shows what is for sale.
inputs: baskets
outputs: orders
uses: Ledger

# Checkout

type: service
status: active
tags: customer, money
description: Takes the order, once it is paid.
inputs: orders, payments
outputs: paid orders, receipts
depends on: Payments
contains: Cart, Address

# Cart

type: library
description: Holds what was picked.

# Address

type: library
description: Finds where to send it.

# Payments

type: service
status: blocked
tags: money
description: Takes the money, once.
inputs: card details
outputs: payments
depends on: Ledger

# Warehouse

type: service
status: planned
tags: goods
description: Packs and sends.
inputs: paid orders
outputs: parcels
uses: Ledger

# Ledger

type: database
status: done
tags: money, goods
description: Remembers every sale.
