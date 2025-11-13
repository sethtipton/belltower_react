# Bell Tower Brewing Co. Website

Modern marketing site for [Bell Tower Brewing Co.](https://belltowerbrewing.com) built with the Next.js App Router. Content is authored in Markdown, validated with Velite (Zod schemas), and edited through Decap CMS with Netlify Identity. Storybook documents shared UI, while Vitest/Playwright cover unit and e2e flows.

## Key Features

- **Next.js 15 App Router** with static generation for blog posts, events, and landing pages.
- **Velite + Zod** content pipeline reading from `src/content/**` and emitting typed data in `.velite/`.
- **Decap CMS** served from `public/admin` for editors, wired to Netlify Identity + git-gateway.
- **Shared Navigation & Theming** defined in `src/app/layout.tsx`, `src/components/MainNav.tsx`, and `src/app/globals.css`.
- **Storybook** for component development plus Storybook Test Runner for interaction tests.

## Getting Started

```bash
npm install

# generate velite data from markdown
npm run content:build

# start dev server (optionally run `npm run content` in another tab to watch content changes)
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) for the site and [http://localhost:3000/admin](http://localhost:3000/admin) for Decap CMS (requires Netlify Identity to be enabled on your deployment).

## Content & CMS Workflow

- Markdown lives in `src/content/pages`, `src/content/posts`, `src/content/events`, and `src/content/authors`.
- Schemas + collection config are defined in `velite.config.ts`. Run `npm run content:build` whenever Markdown changes or before committing.
- Decap UI uses `public/admin/index.html` + `public/admin/config.yml`. Enable Netlify Identity + Git Gateway, then invite editors. The identity widget is injected globally (see `src/app/layout.tsx`) to redirect users back to `/admin` after login.
- Uploaded media is stored in `public/uploads`.

## Scripts

| Command                                                                    | Description                                       |
| -------------------------------------------------------------------------- | ------------------------------------------------- |
| `npm run dev`                                                              | Next.js dev server                                |
| `npm run build` / `npm run start`                                          | Production build & run                            |
| `npm run content` / `npm run content:build`                                | Velite watcher or single build                    |
| `npm run lint` / `npm run lint:fix`                                        | ESLint checks (Next.js flat config)               |
| `npm run format` / `npm run format:check`                                  | Prettier                                          |
| `npm run typecheck` / `npm run typecheck:watch`                            | TypeScript no-emit checks                         |
| `npm run test` / `npm run test:watch` / `npm run coverage`                 | Vitest suites                                     |
| `npm run test:e2e*`                                                        | Playwright smoke tests (`headed`, `ui`, `report`) |
| `npm run storybook` / `npm run build-storybook` / `npm run test-storybook` | Storybook dev, build, and test runner             |
| `npm run verify`                                                           | Format check + lint + typecheck + Vitest          |
| `npm run ci`                                                               | Verify plus Playwright                            |
| `npm run clean` / `npm run build:clean`                                    | Remove build artifacts                            |
| `npm run analyze`                                                          | `next build` with bundle analyzer                 |
| `npm run generate:images`                                                  | Generate responsive derivatives from uploads      |
| `npm run lh:serve`, `npm run lh`, `npm run lhci`                           | Lighthouse + LHCI helpers                         |

## Project Structure

```
src/
  app/          # Next.js App Router routes
    blog/, events/, beer/, etc.
    author/[slug]/, events/[slug]/, saison-fest/
  components/   # Reusable UI (e.g., MainNav)
  lib/content.ts# Helpers wrapping Velite outputs
  content/      # Markdown for pages/posts/events/authors
public/admin/   # Decap CMS assets
.github/workflows/   # CI (image derivatives, LHCI, etc.)
.velite/        # Generated Velite JSON + types (do not edit)
```

## Image Derivative Pipeline

- Masters live in `public/uploads/` (uploaded via Decap). Keep them under ~4–8 MB and add helpful alt text.
- `npm run generate:images` creates responsive AVIF/WebP/JPEG derivatives plus a manifest in `public/images/derivatives/`, so you can lean on long cache TTLs without keeping source masters in git.
- Local smoke test:
    ```bash
    npm run content:build
    npm run generate:images
    ls public/images/derivatives
    ```
- `.github/workflows/image-derivatives.yml` runs the same script before the site build; derivatives ship with the deploy artifact but are ignored by git to avoid commit loops.

## Storybook

```bash
npm run storybook          # dev server on :6006
npm run build-storybook    # static build
npm run test-storybook     # @storybook/test runner
```

Stories live alongside components (e.g., `src/components/ContentCard.stories.tsx`). Keep them in sync with the design system.

## Testing & QA

- **Unit/UI:** `npm run test` (Vitest)
- **Coverage:** `npm run coverage`
- **E2E:** `npm run test:e2e` (Playwright headless) or `npm run test:e2e:headed`
- **Content validation:** `npm run content:build` (fails on schema issues)
- **Combined verification:** `npm run verify` or `npm run ci`

## Deployment

1. Run `npm run build`.
2. Ensure `npm run content:build` has been executed (Velite output committed).
3. Deploy via your preferred platform (Vercel, Netlify, etc.). When using Netlify:
    - Enable Identity + Git Gateway.
    - Set `NEXT_PUBLIC_SITE_URL`, `NODE_ENV`, and any analytics keys if needed.
    - For Lighthouse CI scripts, ensure `.lighthouse/` is writable.

Questions? See `AGENTS.md` for contributor expectations or ping the maintainer. Cheers! 🍻

## Local LQIP Workflow (cheat sheet)

Generate derivatives & manifest locally:

```bash
npm ci
npm run generate:images
ls public/images/derivatives
```

Start dev server:

```bash
npm run dev
# open http://localhost:3000
```

Run unit tests (Vitest):

```bash
npm test
```

Run Playwright smoke tests:

```bash
npx playwright install
npm run test:e2e
```
