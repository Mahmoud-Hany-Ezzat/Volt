---
version: 1
slug: "src-pages-category-tsx"
primary_target: "src/pages/Category.tsx"
related_targets: ["src/components/ProductBand.tsx"]
---

# Category page

Scope: `/:lang/c/:category`. Visitor mode: Operate. Inherits The Downtown Sign from Home with more restraint.

Job: narrow six or more products to one or two worth opening, starting from a need and a budget.

Structure: a yellow board carries the category name and the "what's it for?" buttons. Below it, filters sit beside the results; on phones they open from a button. Products are full-width bands stacked in one black frame, each with key specs, the catch, and a red price plate.

Constraints: no product photos yet, so each band shows a drawing of its product type on a small yellow board; a `photo` on the product replaces it. Prices, stock and reviews are demo and say so above the results. Up to three products can be ticked to compare; the picks live in the URL too. Filter state lives in the URL and survives the language switch.
