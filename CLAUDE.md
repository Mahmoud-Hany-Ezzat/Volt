# Volt: working agreement

Volt is an electronics e-commerce store for Egypt, treated as a real client product, not a portfolio project. Product truth lives in `PRODUCT.md`; the visual direction ("The Downtown Sign") lives in `.impeccable/surfaces/` and `src/styles/tokens.css`. Read them before product or design work.

## Git and GitHub

The owner is learning Git through this project.

- **Explain each Git step** in plain words the first time it comes up in a session: what the command does and why. Keep it short.
- **Commit after every 2–3 related changes.** Small, focused commits; don't save everything for one big commit.
- **Conventional commit messages:** `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `style:`, `test:`. Short summary line in the imperative; a body listing what changed when it helps.
- **No AI attribution, ever.** No `Co-Authored-By` trailer, no "Generated with Claude Code" or similar line in commits, PR descriptions or comments. The owner is the only author.
- **Never set or change the Git identity** (`user.name`, `user.email`). The owner sets it.
- **Amend or rewrite only commits that haven't been pushed.** Once a commit is on GitHub, fix it with a new commit. Never force-push.
- **Check before committing:** `npm run typecheck`, `npm run lint` and `npm run build` must pass. Don't pipe their output through `tail` in a way that hides a failing exit code.
- **Branches:** `main` is production and deploys to Vercel. Work happens on branches (currently `frontend`) and reaches `main` only through a pull request. Pushes to a branch update its open PR and its Vercel preview.
- **Push after committing** on the working branch so the open PR stays current. Before saying a push "updates the PR", check the PR is still open: once a PR is merged, new commits on the branch need a new PR.
- **After the owner merges a PR,** update local `main` (`git switch main`, `git pull`), then fast-forward the working branch to it (`git switch frontend`, `git merge --ff-only main`) and push.
- **Pull requests:** the owner opens and merges PRs themself, to practise. Draft the title and description for them to paste. Never merge or close a PR.
- The GitHub CLI (`gh`) is not installed; read PR status through GitHub's public API or ask the owner.

## Commands

The owner is on Windows: give shell commands in PowerShell, one command per code block.

## Writing

- **Run the `unslop` skill on every piece of user-facing text before committing it:** UI strings in both languages (`src/i18n/strings.ts`), page meta text, README, `PRODUCT.md`, commit message bodies, and PR titles and descriptions drafted for the owner. Write the text first, then run unslop as the final review pass.
- Plain words, no hype, no invented claims. Mark a missing fact as a gap instead of filling it in.

## Code conventions

- React 19 + strict TypeScript + Vite + React Router. CSS Modules with tokens from `src/styles/tokens.css`. Icons from `lucide-react`, never emoji as icons.
- **Arabic and English are equal.** Every user-facing string goes in both `ar` and `en` in `src/i18n/strings.ts`. Routes live under `/ar` and `/en`.
- **Right-to-left from the first line:** logical CSS properties only (`margin-inline-start`, `padding-block`, `inset-inline-end`), never `left`/`right`.
- Prices through `formatPrice()` in `src/i18n/locale.ts` (EGP, Western digits).
- **Design rules:** Volt yellow `#FFBC28` for boards and the main action; enamel black for text and bands; sign red only for price plates; square corners, thick black frames, no gradients or glass.
- **Demo data must be labelled** as demo wherever a visitor could take it for real. Never invent reviews, customers, delivery promises or certifications.
- **No API keys in the browser.** AI features are mocked in the frontend phase and go through the backend later.
- Performance first: static output, minimal JavaScript, self-hosted fonts, optimised images.

## Project phases

1. Frontend with dummy data (current). The product data must be AI-ready: structured specs, compatibility fields, reviews, stock.
2. Backend (undecided; leaning Supabase with Postgres + pgvector and a Node API).
3. AI features: hybrid search with natural-language filters, a RAG shopping advisor with tool calling, similar/compatible products, comparison verdicts, review summaries.
