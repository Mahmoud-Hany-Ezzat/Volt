---
version: 1
slug: "src-pages-cart-tsx"
primary_target: "src/pages/Cart.tsx"
related_targets: ["src/components/AddToCart.tsx", "src/components/Lintel.tsx"]
---

# Cart page

Scope: `/:lang/cart`. Visitor mode: Operate. Inherits The Downtown Sign.

Job: check what is about to be bought, change quantities, and see the total.

Structure: product lines stacked in one black frame, with the total on a red price plate beside them (below them on phones). Removing a line offers an undo.

Constraints: the cart lives in this browser and stores ids and quantities only. Quantities stop at the stock we have; sold-out lines stay visible and are left out of the total. The checkout button says it is a trial until ordering exists. Say that delivery is not included.
