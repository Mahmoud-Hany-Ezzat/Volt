---
version: 1
slug: "src-pages-search-tsx"
primary_target: "src/pages/Search.tsx"
related_targets: ["src/components/AskBox.tsx", "src/components/ProductBand.tsx", "src/data/search.ts"]
---

# Search page

Scope: `/:lang/search?q=…`. Visitor mode: Operate. Inherits The Downtown Sign.

Job: turn a need typed in plain words into a short ranked list, and let the shopper correct what Volt understood.

Structure: a yellow board holds the ask field and the understood needs as black chips; pressing one removes it. Words that had no effect are named under the chips. Below, matches are ranked product bands with a number and the reason each one fits. With fewer than three matches, a second list shows products that miss one need, each saying which.

Constraints: matching uses word lists until the backend exists, so the page never calls itself AI. Reasons come only from catalogue facts. "Not listed in the specs" is kept apart from "doesn't match". The page states the ranking order. The query and removed needs live in the URL.
