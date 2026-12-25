# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React (Vite) frontend hosted on Vercel. TypeScript recommended, not yet confirmed. Backend undecided; leaning Supabase (Postgres + pgvector) with a Node API. Dummy product data until the backend phase.

## Users

Shoppers in Egypt buying consumer electronics: phones, laptops, TVs, audio, gaming and accessories. Two kinds share one store:

- **Everyday shoppers** who don't read spec sheets and need help picking the right device for their needs and budget.
- **Tech enthusiasts** who compare specs in detail and build setups (accessories, compatibility).

The store serves both: simple by default, full detail one step away, and the AI advisor turns specs into plain answers for shoppers who need them.

## Product Purpose

An electronics store whose job is to help people buy the right thing, not the most expensive thing. Success means shoppers leave confident in their choice and make fewer returns: fewer wrong purchases, fewer "will this work with my…" doubts.

## Positioning

An AI advisor grounded in Volt's own catalogue, specs, reviews and policies answers questions, compares products side by side, checks compatibility and recommends within budget. It never invents specs or prices; every answer traces back to catalogue data.

## Operating Context

- Market: Egypt. Prices in EGP.
- Bilingual: Arabic and English, so every layout must work right-to-left and left-to-right.
- Shoppers compare across tabs and stores, often on phones; decisions on expensive items take several visits.

## Capabilities and Constraints

Planned AI features: hybrid semantic search with natural-language filters, RAG shopping assistant with tool calling (search, compare, stock, cart, order status), similar and compatible products, AI comparison summaries, review summaries. Later: compatibility checker, personalised ranking, behaviour-based recommendations, visual search, admin catalogue tools.

Constraints:
- No API keys in the browser; all AI calls go through the backend.
- Frontend phase uses dummy data structured for AI (specs, compatibility fields, reviews, stock).

Decided on 2026-12-25, for when ordering opens:
- Delivery to every governorate, with a fee by area shown before payment.
- Payment by cash on delivery, bank card online, mobile wallet or InstaPay.
- Returns within 14 days of receiving the product. Check this against Egypt's consumer protection law before launch.
- Warranty from the brand's official agent in Egypt, with a length that depends on the product.

Undecided: delivery times and fee amounts, instalments, return conditions and steps, warranty length per product, and the default language (the code currently opens in Arabic unless the browser is set to English).

## Brand Commitments

- Name: Volt.
- Logo: yellow lightning-bolt wordmark, `src/assets/logo.png` (approx. #FFBC28 with a darker amber shade on the bolt). This is the only asset kept from the previous version.
- Voice: an honest expert friend. Plain words, no hype.

## Evidence on Hand

No real customers, reviews, sales figures, partnerships or press yet. Product data, reviews and ratings in the frontend phase are synthetic and must be labelled as demo data wherever a visitor could mistake them for real. Do not invent delivery times, warranty promises or certifications.

## Product Principles

1. Right over expensive: recommendations follow the shopper's needs and budget, never margin.
2. Show the evidence: every AI claim links to the spec, review or policy it came from.
3. Simple first, deep on demand: plain-language summaries up front, full specs one step away.
4. Equal in both languages: Arabic gets its own copy, layout and typography, written in Egyptian Arabic from the start.
5. Confidence before checkout: compatibility, total cost and delivery are clear before payment.

## Accessibility & Inclusion

Full RTL support for Arabic. WCAG 2.2 AA as the baseline. Usable on mid-range Android phones and slow mobile connections.
