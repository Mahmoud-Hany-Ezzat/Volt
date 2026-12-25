---
version: 1
slug: "src-components-advisor-tsx"
primary_target: "src/components/Advisor.tsx"
related_targets: ["src/components/AdvisorAnswer.tsx", "src/data/advisor.ts", "src/layouts/StoreLayout.tsx"]
---

# Advisor panel

Scope: every storefront page, opened from the header or a product page. Visitor mode: Operate. Inherits The Downtown Sign.

Job: answer a question about the product on screen, or turn a need into a few picks, without leaving the page.

Structure: a side panel, never a floating bubble. From 90rem the page makes room for it; below that it covers part of the page; on phones it fills the screen. A yellow board holds the title and the demo label, answers hang as black strips with red price plates, and the question field stays at the bottom. Suggested questions change with the page and the last answer.

Constraints: answers are mocked from the catalogue until the backend exists, and the panel says there is no AI yet. Facts link to the part of the product page they came from. A spec that isn't listed is never answered as yes or no. Questions about delivery, payment, returns and warranty get the help page's text and a link to that section. The conversation lasts until the page is reloaded.
