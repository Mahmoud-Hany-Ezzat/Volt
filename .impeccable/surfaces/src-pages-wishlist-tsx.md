---
version: 1
slug: "src-pages-wishlist-tsx"
primary_target: "src/pages/Wishlist.tsx"
related_targets: ["src/components/SaveButton.tsx"]
---

# Wishlist page

Scope: `/:lang/wishlist`. Visitor mode: Operate. Inherits The Downtown Sign.

Job: find the products saved earlier, and see whether they are still in stock and at what price.

Structure: the same product bands as a category page, newest first. Removing one offers it back with Undo.

Constraints: saved in this browser only, and the page says so. Saved is shown by a filled heart and a word, never by colour alone; red stays for price plates.
