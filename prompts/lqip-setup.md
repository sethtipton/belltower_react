package.json:
{
"name": "belltower_react",
"version": "0.1.0",
"type": "module",
"packageManager": "npm@10",
"engines": {
"node": ">=20.10.0"
},
"private": true,
"scripts": {
"dev": "next dev",
"build": "next build",
"start": "next start",
"lint": "eslint",
"lint:fix": "eslint . --ext .ts,.tsx,.js,.jsx --fix",
"content": "velite --watch",
"content:build": "velite",
"storybook": "storybook dev -p 6006",
"build-storybook": "storybook build",
"test-storybook": "storybook test",
"format": "prettier --write .",
"format:check": "prettier --check .",
"typecheck": "tsc --noEmit -p tsconfig.json",
"typecheck:watch": "tsc --noEmit -w -p tsconfig.json",
"test": "vitest run",
"test:watch": "vitest",
"coverage": "vitest run --coverage",
"test:e2e": "playwright test",
"test:e2e:headed": "playwright test --headed --project=chromium",
"test:e2e:ui": "playwright test --ui",
"test:e2e:report": "playwright show-report",
"verify": "npm run format:check && npm run lint && npm run typecheck && npm run test",
"ci": "npm run format:check && npm run lint && npm run typecheck && npm run test && npm run test:e2e",
"clean": "rm -rf .next .turbo coverage playwright-report .eslintcache .storybook-static .lighthouse",
"build:clean": "npm run clean && npm run build",
"analyze": "ANALYZE=true next build",
"lh:serve": "next start -p 3000",
"lh": "lighthouse http://localhost:3000 --output=json --output-path=.lighthouse/report.json",
"lhci": "lhci autorun",
"generate:images": "node scripts/generate-image-derivatives.js"
},
"dependencies": {
"next": "15.5.6",
"next-cloudinary": "^6.17.4",
"next-seo": "^7.0.1",
"react": "18.2.0",
"react-dom": "18.2.0",
"zod": "^4.1.12"
},
"devDependencies": {
"@lhci/cli": "^0.15.1",
"@next/bundle-analyzer": "^15.5.6",
"@playwright/test": "^1.56.1",
"@storybook/addon-essentials": "^8.6.14",
"@storybook/addon-interactions": "^8.6.14",
"@storybook/cli": "^8.6.14",
"@storybook/nextjs": "^8.6.14",
"@storybook/test": "^8.6.14",
"@testing-library/jest-dom": "^6.9.1",
"@testing-library/react": "^16.3.0",
"@testing-library/user-event": "^14.6.1",
"@types/node": "^20",
"@types/react": "^18",
"@types/react-dom": "^18",
"ajv": "^8.17.1",
"eslint": "^9",
"eslint-config-next": "15.5.6",
"eslint-config-prettier": "^10.1.8",
"jsdom": "^27.1.0",
"lighthouse": "^13.0.1",
"playwright": "^1.56.1",
"prettier": "^3.6.2",
"sharp": "^0.34.5",
"storybook": "^8.6.14",
"typescript": "^5",
"velite": "^0.3.0",
"vitest": "^4.0.8"
}
}

Example ContentCard component (use as style reference — keep the same "inline JS style objects" approach if you add any small helpers):
[the full ContentCard example component the user pasted above — treat as style reference]

--- HIGH-LEVEL TASKS ---

1. Create a production-ready LQIP + responsive picture image component written in TypeScript React compatible with this Next.js repo:
    - Path: `src/components/LqipImage.tsx`
    - Must be generic, work with any image (opt-in via `slug` prop or by adding `class="lqip"` + data attributes in static HTML).
    - Prefer `manifest.json` at `/images/derivatives/manifest.json`. If manifest missing, fallback to convention files:
        - `{slug}-lqip.txt` (data URL or base64), `{slug}-color.txt` (#hex), `{slug}-640.avif`, `{slug}-1280.webp`, `{slug}-1600.jpg`
    - Behavior:
        - For LCP images `isLCP={true}`: `loading="eager"` and `decoding="sync"`. For others default to `loading="lazy"` and `decoding="async"`. Allow global override via `window.LQIP_DEFAULTS`.
        - Use dominant color as container `background-color`.
        - Use LQIP data URL as blurred `background-image`.
        - Render a `<picture>` with AVIF → WebP → fallback JPEG and sensible `srcSet`/`sizes`.
        - Manage loaded state and run a smooth opacity fade (0 → 1) and reduce blur when the real image loads.
        - Output well-typed props and a small exported type `LqipMeta` describing manifest shape.
    - Keep this component framework- and code-review-friendly (clear comments, small helper functions).

2. Create a single global CSS file (plain CSS, no CSS modules, not Tailwind):
    - Path: `src/styles/lqip-image.css`
    - Generic classes: `.lqip`, `.lqip__bg` (or pseudo-element), `.lqip__picture`, `.lqip__img`, `.lqip--loaded`, `.lqip__overlay`.
    - Styles must be global and importable from `_app.tsx` or `app/layout.tsx`. The prompt should detect which file exists and add `import '../styles/lqip-image.css'` to that file. If neither exists, create `src/pages/_app.tsx` that imports the CSS and re-exports the existing App component (detect and patch safely).

3. Add unit test(s) using Vitest + Testing Library:
    - Path: `src/components/__tests__/LqipImage.test.tsx`
    - The test must mock `fetch()` to return a simple manifest entry for slug `test-hero` (with lqip data URL and sources), render `<LqipImage slug="test-hero" alt="Test hero" />`, assert initial blurred background present, then simulate image `load` and assert `.lqip__img--loaded` is applied and `.lqip--loaded` toggles.
    - Ensure test is compatible with `vitest` (use `vi` to mock fetch).

4. Add a Playwright visual smoke test:
    - Path: `tests/playwright/hero.spec.ts`
    - Visit `http://localhost:3000/` and check the first `.lqip` container has `background-image` containing `data:image` (the LQIP) and that `.lqip__img--loaded` eventually appears.
    - Keep test small and robust (timeouts adaptable).

5. Add small admin docs:
    - Path: `admin/README.md` — short guidance on uploading masters, limits (<= 8 MB, ≤ 4000px), and that CI will auto-generate derivatives to `/images/derivatives`. Mention `slug` convention and `manifest.json`.
    - Add `README.md` snippet at repo root (append) with commands to generate images locally, run dev, run unit tests, run e2e.

6. If `scripts/generate-image-derivatives.js` exists:
    - Ensure it writes `public/images/derivatives/manifest.json` with entries shaped like:
      {
      "<slug>": {
      "lqip": "data:image/webp;base64,...",
      "color": "#rrggbb",
      "sources": [
      { "type": "image/avif", "srcSet": "/images/derivatives/<slug>-640.avif 640w, /images/derivatives/<slug>-1280.avif 1280w", "sizes": "100vw" },
      { "type": "image/webp", "srcSet": "/images/derivatives/<slug>-640.webp 640w, /images/derivatives/<slug>-1280.webp 1280w" }
      ],
      "fallback": "/images/derivatives/<slug>-1600.jpg",
      "width": <number>,
      "height": <number>
      }
      }
    - If the script is missing or doesn't write manifest.json, create/update `scripts/generate-image-derivatives.js` to:
        - detect `media_folder` (default `public/uploads`),
        - read masters, generate derivatives with `sharp` (AVIF/WebP/JPEG sizes: 640, 1280, 1600), generate a tiny LQIP (16-24px WebP), compute dominat color or average color, and write `manifest.json`. Keep config via ENV (SIZES, QUALITY).
        - The script should NOT commit generated derivatives. It should exit non-zero on fatal errors and print a summary.

7. Add small SETUP_NOTES.md if any required devDeps missing (but package.json already includes `sharp`, `vitest`, `playwright`).

8. Detect and update `src/pages/index.tsx` or `src/app/page.tsx` (whichever exists) to include a live example hero usage:
    - `<LqipImage slug="home-hero" alt="Belltower taproom interior" isLCP />`
    - Add preloading comment: add a snippet (commented) showing how to add `<link rel="preload" as="image" href="/images/derivatives/home-hero-1600.jpg">` for true LCP optimization.

--- EXACT FILE CONTENTS TO CREATE (write these files verbatim) ---

1. src/components/LqipImage.tsx

````tsx
import React, { useEffect, useRef, useState } from 'react';

export type LqipSource = { type: string; srcSet: string; sizes?: string };
export type LqipMeta = {
  lqip?: string;
  color?: string;
  sources?: LqipSource[];
  fallback: string;
  width?: number;
  height?: number;
};

export type LqipImageProps = {
  slug: string;
  alt?: string;
  isLCP?: boolean;
  sizes?: string;
  style?: React.CSSProperties;
  className?: string;
};

async function fetchManifest(): Promise<Record<string, LqipMeta> | null> {
  try {
    const res = await fetch('/images/derivatives/manifest.json', { cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export default function LqipImage({
  slug,
  alt = '',
  isLCP = false,
  sizes = '100vw',
  style,
  className = '',
}: LqipImageProps) {
  const [meta, setMeta] = useState<LqipMeta | null>(null);
  const [lqip, setLqip] = useState<string | undefined>(undefined);
  const [loaded, setLoaded] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    (async () => {
      if (!slug) return;
      const manifest = await fetchManifest();
      if (manifest && manifest[slug]) {
        if (!mountedRef.current) return;
        setMeta(manifest[slug]);
        if (manifest[slug].lqip) setLqip(manifest[slug].lqip);
        return;
      }

      // fallback heuristics
      const base = `/images/derivatives/${slug}`;
      const guess: LqipMeta = {
        fallback: `${base}-1600.jpg`,
        sources: [
          { type: 'image/avif', srcSet: `${base}-640.avif 640w, ${base}-1280.avif 1280w` },
          { type: 'image/webp', srcSet: `${base}-640.webp 640w, ${base}-1280.webp 1280w` },
        ],
      };

      // try lqip file
      try {
        const r = await fetch(`${base}-lqip.txt`);
        if (r.ok) {
          const txt = (await r.text()).trim();
          const dataUrl = txt.startsWith('data:') ? txt : `data:image/webp;base64,${txt}`;
          guess.lqip = dataUrl;
          setLqip(dataUrl);
        }
      } catch (e) {
        // ignore
      }

      // try color file
      try {
        const rc = await fetch(`${base}-color.txt`);
        if (rc.ok) {
          guess.color = (await rc.text()).trim();
        }
      } catch (e) {}

      if (mountedRef.current) setMeta(guess);
    })();
    return () => { mountedRef.current = false; };
  }, [slug]);

  useEffect(() => {
    // global override support: window.LQIP_DEFAULTS = { lazy: false }
    return () => {};
  }, []);

  const isEager = (() => {
    if (typeof isLCP === 'boolean') return isLCP;
    if (typeof window !== 'undefined' && (window as any).LQIP_DEFAULTS && (window as any).LQIP_DEFAULTS.lazy === false) return true;
    return false;
  })();

  if (!meta) {
    return (
      <section
        className={`lqip ${className} lqip--loading`}
        style={{
          minHeight: 320,
          backgroundColor: '#f2f2f2',
          backgroundImage: lqip ? `url("${lqip}")` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          ...style,
        }}
        aria-label={alt || 'image placeholder'}
      />
    );
  }

  return (
    <section
      className={`lqip ${className} ${loaded ? 'lqip--loaded' : ''}`}
      style={{
        backgroundColor: meta.color || '#f2f2f2',
        backgroundImage: lqip ? `url("${lqip}")` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        ...style,
      }}
      aria-hidden={false}
    >
      <picture className="lqip__picture">
        {meta.sources?.map((s, i) => (
          <source key={i} type={s.type} srcSet={s.srcSet} sizes={s.sizes || sizes} />
        ))}

        <img
          className={`lqip__img ${loaded ? 'lqip__img--loaded' : ''}`}
          src={meta.fallback}
          alt={alt}
          loading={isEager ? 'eager' : 'lazy'}
          decoding={isEager ? 'sync' : 'async'}
          width={meta.width || 1600}
          height={meta.height || 900}
          onLoad={() => setLoaded(true)}
        />
      </picture>

      <div className={`lqip__overlay ${loaded ? 'lqip__overlay--visible' : ''}`} aria-hidden>
        {/* optional overlay slot: headlines/CTAs can be absolutely positioned here */}
      </div>
    </section>
  );
}
src/styles/lqip-image.css

css
Copy code
/* Global LQIP styles — plain non-module CSS */
.lqip {
  position: relative;
  overflow: hidden;
  display: block;
  width: 100%;
  min-height: 320px;
  transition: background-color .35s ease;
}

/* pseudo-element uses the container's background-image and blurs it */
.lqip::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image: inherit;
  background-size: cover;
  background-position: center;
  filter: blur(12px);
  transform: scale(1.04);
  transition: opacity .6s ease, filter .6s ease, transform .6s ease;
  z-index: 0;
  opacity: 1;
}

/* picture/img sits above the pseudo blurred background */
.lqip__picture,
.lqip__picture img {
  position: relative;
  z-index: 1;
  width: 100%;
  height: auto;
  display: block;
}

/* start hidden; fade in */
.lqip__img {
  width: 100%;
  height: auto;
  display: block;
  opacity: 0;
  transform: translateY(6px);
  transition: opacity .6s ease, transform .5s ease;
}

/* visible once loaded */
.lqip__img--loaded {
  opacity: 1;
  transform: translateY(0);
}

/* reduce blurred layer when loaded */
.lqip.lqip--loaded::before {
  opacity: 0;
  filter: blur(0);
  transform: scale(1);
}

/* optional overlay */
.lqip__overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  color: white;
  opacity: 0;
  transition: opacity .4s ease;
}
.lqip__overlay--visible { opacity: 1; }
Add or patch CSS import into global app entry:

If src/app/layout.tsx exists: add import '../styles/lqip-image.css'; at top.

Else if src/pages/_app.tsx exists: add import '../styles/lqip-image.css'; at top.

Else create src/pages/_app.tsx with the minimal wrapper that imports the css and forwards Component:

tsx
Copy code
// src/pages/_app.tsx (create only if missing)
import type { AppProps } from 'next/app';
import '../styles/lqip-image.css';
export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
Unit test: src/components/tests/LqipImage.test.tsx

ts
Copy code
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import LqipImage from '../LqipImage';

beforeEach(() => {
  global.fetch = vi.fn((url: string) => {
    if (url.endsWith('/images/derivatives/manifest.json')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          'test-hero': {
            lqip: 'data:image/webp;base64,FAKEBASE64',
            color: '#112233',
            sources: [
              { type: 'image/webp', srcSet: '/images/derivatives/test-hero-640.webp 640w' }
            ],
            fallback: '/images/derivatives/test-hero-1280.jpg'
          }
        })
      } as any);
    }
    return Promise.resolve({ ok: false } as any);
  }) as any;
});

afterEach(() => {
  vi.resetAllMocks();
});

test('renders lqip and transitions to loaded', async () => {
  render(<LqipImage slug="test-hero" alt="Test hero" />);

  // Expect placeholder element (aria-label present)
  expect(screen.getByLabelText(/Test hero/i)).toBeInTheDocument();

  // The img should appear and then simulate load
  const img = await screen.findByRole('img', { name: /Test hero/i });
  // Simulate load
  img.dispatchEvent(new Event('load', { bubbles: true }));

  await waitFor(() => {
    expect(img.className).toMatch(/lqip__img--loaded/);
  });
});
Playwright test: tests/playwright/hero.spec.ts

ts
Copy code
import { test, expect } from '@playwright/test';

test('home hero LQIP then loads full image', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  const container = page.locator('.lqip').first();
  await expect(container).toHaveCount(1);

  // ensure inline background-image contains data URL (lqip)
  const bg = await container.evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(bg).toContain('data:image');

  // wait for loaded image class
  await page.waitForSelector('.lqip__img--loaded', { timeout: 5000 });
});
admin/README.md

md
Copy code
# Image upload guidelines (Editors)

- Upload high-resolution master images to the Media folder (default: `public/uploads`).
- Recommended max master size: 8 MB; recommended max dimension: ~4000px.
- Use descriptive alt text for accessibility.
- On deploy/CI, the site runs `npm run generate:images` which produces responsive AVIF/WebP/JPEG derivatives in `/images/derivatives`, plus a small LQIP (base64) and a dominant-color file. Do not edit files in `/images/derivatives` — they are auto-generated.
- Use the `slug` (base filename) when referencing images in components/pages (e.g., slug `home-hero` → derivatives like `home-hero-1280.webp`).
README.md appendix (append to repo root README or create one if missing):

md
Copy code
## LQIP / image derivatives — local quick run

Generate derivatives locally:
```bash
npm ci
npm run generate:images
ls public/images/derivatives
Start dev:

bash
Copy code
npm run dev
# open http://localhost:3000
Run unit tests:

bash
Copy code
npm test
Run Playwright e2e:

bash
Copy code
npx playwright install
npm run test:e2e
vbnet
Copy code

8) If `scripts/generate-image-derivatives.js` is missing or does not emit a manifest, create/patch it to ensure `public/images/derivatives/manifest.json` is written. The script must:
   - Use Node 18+ ESM/CJS as repository prefers `type: module`. If `type: module`, use an ES module; otherwise CJS.
   - Use `sharp` to produce AVIF/WebP/JPEG at sizes [640,1280,1600] (configurable via `process.env.SIZES`).
   - Produce a tiny LQIP (width 20 px WebP) and compute average color (sharp stats / resize + pixel averaging).
   - Write derivatives to `public/images/derivatives/` and write `manifest.json` with the exact shape used by the component.

If you add/patch this file, include comments and a safe CLI behavior:
- `node scripts/generate-image-derivatives.js --dry-run` prints what would be created.
- Use ENV overrides: `SIZES="640,1280,1600" QUALITY=80 OUT_DIR="public/images/derivatives"`

--- FINALIZATION STEPS (print these when done) ---
After creating/updating files, print a short manifest like:

CREATED:
 - src/components/LqipImage.tsx
 - src/styles/lqip-image.css
 - src/components/__tests__/LqipImage.test.tsx
 - tests/playwright/hero.spec.ts
 - admin/README.md
 - (maybe) scripts/generate-image-derivatives.js (created/updated)
MODIFIED:
 - src/pages/_app.tsx or src/app/layout.tsx (whichever imported CSS)
 - src/pages/index.tsx or src/app/page.tsx (example usage added)

And print exact commands for verification:

1. Install deps:
   npm ci
2. Generate images (produces manifest and derivatives):
   npm run generate:images
3. Start dev:
   npm run dev
4. Run unit tests:
   npm test
5. Run Playwright (optional):
   npx playwright install
   npm run test:e2e

--- IMPORTANT ---
- Do not change other unrelated files.
- Keep code style consistent with the repository (TypeScript, inline style objects are fine, use default exports where appropriate).
- Add clear comments in every new file explaining purpose.
- If any file can't be written due to repo layout differences, try to adapt logically (e.g., if `src/pages` doesn't exist but `app` exists, place the example in `src/app/page.tsx`).

Execute these changes now and then print the created/modified file list and verification commands at the end.
````
