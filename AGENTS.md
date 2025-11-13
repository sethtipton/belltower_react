# Repository Guidelines

## Project Structure & Module Organization

- **Routes:** App Router pages live in `src/app`. Key surfaces include `blog/`, `events/`, `beer/`, `food/`, `menu/`, `jobs/`, `about/`, `author/[slug]/`, and the event detail routes (`events/[slug]/`, `saison-fest/`).
- **Content:** Markdown sits under `src/content/pages`, `posts`, `events`, and `authors`. Velite + Zod schemas are defined in `velite.config.ts`, with generated JSON/types in `.velite/`. Never edit `.velite/` manually.
- **UI:** Shared components belong in `src/components` (e.g., `MainNav`). Layout-level theming and the Netlify Identity widget live in `src/app/layout.tsx` + `src/app/globals.css`.
- **CMS:** The Decap admin shell resides in `public/admin/index.html` + `public/admin/config.yml`; static uploads land in `public/uploads/`.

## Build, Test, and Development Commands

- `npm run dev`: Next.js dev server (run `npm run content` in another tab for live Velite rebuilds).
- `npm run content` / `npm run content:build`: Watch vs. one-off Velite generation; required before commits/deploys.
- `npm run lint` / `npm run lint:fix`: ESLint (flat config via `eslint.config.mjs`).
- `npm run format` / `npm run format:check`: Prettier.
- `npm run typecheck` / `npm run typecheck:watch`: TypeScript no-emit validation.
- `npm run test`, `npm run test:watch`, `npm run coverage`: Vitest suites.
- `npm run test:e2e*`: Playwright (`test:e2e`, `test:e2e:headed`, `test:e2e:ui`, `test:e2e:report`).
- `npm run storybook`, `npm run build-storybook`, `npm run test-storybook`: Component previews + Storybook test runner.
- `npm run verify`: Format check + lint + typecheck + vitest.
- `npm run ci`: Comprehensive CI run (verify + Playwright).
- See `package.json` for supporting scripts (`clean`, `build:clean`, `analyze`, `lh*`, `lhci`).

## Coding Style & Naming Conventions

- TypeScript everywhere; prefer server components unless interactivity is required.
- Routes use kebab-case directories; components/utilities use PascalCase / camelCase.
- Keep layout-wide styles in `globals.css` and scoped styles via CSS Modules or inline styles (consistent with current hero-card approach).
- Use `@/lib/content` helpers instead of importing `.velite` directly.
- All new content schemas must be defined in `velite.config.ts` using `z`/`s` helpers; update Decap config when adding collections or fields.

## Testing Guidelines

- Unit/UI: write Vitest tests beside the component (`Component.test.tsx`).
- Integration/E2E: add Playwright specs under `tests/`, mirroring route structure.
- Storybook interactions: rely on `npm run test-storybook` for smoke tests of composed stories.
- Content validation: failures in `npm run content:build` (Zod errors, duplicate slugs) block merges; do not ignore warnings.
- Target: PRs should include `npm run verify` at minimum; CI also runs Playwright.

## Commit & Pull Request Guidelines

- Conventional commits (`feat(events): add seasonal landing page`).
- Provide screenshots for notable UI shifts.
- Always mention which scripts were run (`lint`, `typecheck`, `content:build`, `test`, etc.).
- When touching CMS schema or Markdown structure, call it out so reviewers can reseed content.
- Avoid bundling unrelated feature + content + config changes in one commit unless tightly coupled.

## Content Workflow Tips

- `/admin` is powered by Decap + Netlify Identity. Ensure Identity and git-gateway are enabled on Netlify before inviting editors.
- The Netlify Identity widget is injected globally; successful logins redirect back to `/admin`.
- Uploaded media lands in `public/uploads` and is served as `/uploads/...`; keep large binaries out of Git whenever possible.
- When editing Markdown manually, run `npm run content:build` to refresh `.velite/`. Commit both the Markdown and generated `.velite/*.json` files to keep deployments deterministic.
- Keep hero copy and CTA data in front matter (`description`, `heroImage`, `ctaLabel`, `ctaHref`) so it’s fully CMS-editable.
- Image masters remain in `public/uploads/`; CI + `npm run generate:images` outputs responsive derivatives into `public/images/derivatives/` (manifest + formats). These derivatives are ignored by git—never hand-edit them manually.
- If you need to inspect derivatives locally, run `npm run generate:images` and open the files under `public/images/derivatives/`.
