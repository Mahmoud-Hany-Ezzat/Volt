---
version: 1
slug: "src-pages-checkout-tsx"
primary_target: "src/pages/Checkout.tsx"
related_targets: ["src/data/checkout.ts", "src/pages/Cart.tsx"]
---

# Checkout

Scope: `/:lang/checkout`, with the step in `?step=`. Visitor mode: Operate. Inherits The Downtown Sign.

Job: enter delivery details and a payment method, check the order, and finish.

Structure: three steps on one page. The details form or the entered details sit in a black frame, with the order and its red price plate beside them. On phones the order comes after the form, and before the details on the review step.

Constraints: this is a trial. Every step says no order is sent, and the last page doesn't look like a real confirmation: no order number, no delivery date. The cart is kept. Never ask for card or wallet numbers. Details stay in memory only, never in storage or the address. The delivery fee shows as not set. Mistakes use yellow notes and a heavier frame, because red is for prices.
