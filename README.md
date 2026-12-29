<p align="center">
  <img src="src/assets/logo.png" alt="Volt" width="220" />
</p>

# Volt

Volt is an electronics store for Egypt that helps people buy the right device, not the most expensive one. Shoppers describe what they need in their own words, in Arabic or English, and Volt answers with a short list of products, the reason each one fits, and the spec, review or policy behind that reason.

> **Status:** in development. The storefront is being rebuilt on the `frontend` branch with demo product data. Product models and their specs are real; prices, stock and reviews are sample data.

## Planned features

Built so far: the bilingual storefront shell, the ask box, home page picks by use, category pages with filters and sorting, product pages, review summaries prepared in advance from the sample reviews, a compare page, a cart and wishlist saved in the browser, a search page that reads plain-language requests in Arabic and English, an advisor panel with mocked answers, a help page with the store's delivery, payment, return and warranty terms, and a trial checkout that sends no order. Accounts, real orders and the backend are not built yet.

Search works from word lists for now, not AI. It picks out the product type, budget, use, brand and specs, shows them as chips you can remove, and lists the words it couldn't use. The backend will replace this matching (`src/data/search.ts`).

The advisor uses the same word lists (`src/data/advisor.ts`). It answers from the catalogue about the product on screen or any product named, links each fact to the product page, answers questions about delivery, payment, returns and warranty with the help page's text, and says when the data has no answer. The panel is labelled as a demo without AI.

The checkout (`src/pages/Checkout.tsx`) has a form, a review step and a final page. It takes no card details, and what the shopper types stays in memory until they leave or reload the page. The form's rules are in `src/data/checkout.ts`; the backend must check them again.

- **Ask in plain words.** "A laptop for university and light editing, under 35,000 EGP" becomes real filters: category, budget, use.
- **Answers with evidence.** Every recommendation links to the spec, review or store policy it came from.
- **Side-by-side comparison.** Specs next to each other with a short verdict: which one to pick, and for whom.
- **Complete the setup.** Accessories shown only when they're confirmed to work with the product.
- **Arabic and English.** Full right-to-left layout for Arabic, prices in EGP.

### AI roadmap

| Phase | Feature | Technique |
| --- | --- | --- |
| Frontend | Search box, advisor panel, compare view, review summaries | UI with mocked answers |
| Backend | Natural-language search | Hybrid keyword + vector search, LLM query parsing |
| Backend | Shopping advisor | Retrieval-augmented generation over the catalogue, tool calling (search, compare, stock, cart) |
| Backend | Similar and compatible products | Vector similarity + compatibility rules |
| Backend | Review summaries, comparison verdicts | LLM summarisation grounded in catalogue data |
| Later | Compatibility checker, personalised ranking, visual search, catalogue tools for staff | To be decided |

## Tech stack

- **Frontend:** React 19, TypeScript (strict), Vite, React Router
- **Styling:** CSS Modules with design tokens, logical properties for RTL
- **Fonts:** Lalezar (signage) and Readex Pro (text), self-hosted
- **Icons:** Lucide
- **Hosting:** Vercel, with a preview deployment for every branch
- **Backend:** not built yet. Planned: Postgres with pgvector and a Node API

## Getting started

Requires Node.js 20.19 or later.

```powershell
npm install
```
```powershell
npm run dev
```

Open http://localhost:5173. You'll be sent to `/ar` or `/en` based on your browser language; switch with the button in the top bar.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without building |
| `npm test` | Check the catalogue data, the functions that read it, the search, the advisor's answers and the checkout rules and the home page picks |

## Project structure

```
src/
├── assets/          Logo and static images
├── components/      Shared UI: top bar, category sign, footer
├── data/            Catalogue data (demo data during the frontend phase)
├── i18n/            Arabic and English strings, locale context, price formatting
├── layouts/         Page frame shared by every storefront route
├── pages/           One file per route
├── styles/          Design tokens and global styles
├── main.tsx         App entry
└── router.tsx       Route table
```

Routes live under a language prefix: `/ar/...` and `/en/...`.

## Design

The visual direction is **The Downtown Sign**, based on the hand-painted shop signs of downtown Cairo's electronics streets: yellow sign boards, black enamel lettering, and red used only for prices.

- [`PRODUCT.md`](PRODUCT.md): who Volt is for, its positioning and product principles
- [`src/styles/tokens.css`](src/styles/tokens.css): colours, type scale, spacing

### Language and direction

- Write layout CSS with logical properties (`margin-inline-start`, `padding-block`), never `left` or `right`, so Arabic mirrors automatically.
- Add every user-facing string to both `ar` and `en` in [`src/i18n/strings.ts`](src/i18n/strings.ts). TypeScript fails the build if one language is missing a key.
- Format prices with `formatPrice()` from [`src/i18n/locale.ts`](src/i18n/locale.ts).

## Workflow

- `main` is production and deploys to Vercel.
- Work happens on branches and reaches `main` through a pull request. Each push to a branch gets a Vercel preview URL.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`.
