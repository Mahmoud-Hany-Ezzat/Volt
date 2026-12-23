---
version: 1
slug: "src-pages-compare-tsx"
primary_target: "src/pages/Compare.tsx"
related_targets: ["src/components/CompareBar.tsx"]
---

# Compare page

Scope: `/:lang/compare?p=slug&p=slug`. Visitor mode: Operate. Inherits The Downtown Sign.

Job: choose between two or three products from the same category.

Structure: a yellow board says which to pick, then one table with a column per product. On phones each label sits above its values, so three columns fit without sideways scrolling.

Constraints: three products at most, one category, picks in the URL. The advice comes only from the data (lowest price, uses only one of them suits) and never recommends a sold-out product. A dash means unknown or not applicable. AI verdicts come later, through the backend.
